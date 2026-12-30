const { dbHelpers } = require('./database');

class SmartRateLimiter {
  constructor() {
    // Configurable limits
    this.limits = {
      maxPerHour: 80,        // Conservative hourly limit (Gmail limit is ~100)
      maxPerDay: 400,        // Conservative daily limit (Gmail limit is 500)
      minDelaySeconds: 3,    // Minimum delay between emails
      maxDelaySeconds: 8,    // Maximum delay between emails
      burstLimit: 10,        // Max emails in a burst before longer pause
      burstPauseMinutes: 5,  // Pause after burst
      hourlyPauseMinutes: 15 // Pause when approaching hourly limit
    };
    
    this.state = {
      lastEmailTime: null,
      burstCount: 0,
      isPaused: false,
      pauseUntil: null,
      pauseReason: null
    };
  }
  
  // Calculate dynamic delay based on recent activity
  calculateDelay(emailsSentThisHour, emailsSentToday) {
    let delay = this.limits.minDelaySeconds;
    
    // Increase delay as we approach limits
    const hourlyRatio = emailsSentThisHour / this.limits.maxPerHour;
    const dailyRatio = emailsSentToday / this.limits.maxPerDay;
    
    if (hourlyRatio > 0.7) {
      delay = this.limits.maxDelaySeconds; // Slow down significantly
    } else if (hourlyRatio > 0.5) {
      delay = this.limits.minDelaySeconds + 2; // Moderate slowdown
    }
    
    // Add randomization to avoid patterns (Gmail detection)
    const randomFactor = 0.5 + Math.random(); // 0.5 to 1.5x
    delay = Math.floor(delay * randomFactor);
    
    return Math.max(delay, this.limits.minDelaySeconds);
  }
  
  // Check if we should pause sending
  async shouldPause(sessionId) {
    try {
      const hourlyCount = await dbHelpers.getHourlyCount();
      const dailyCount = await dbHelpers.getTodayCount();
      
      // Check daily limit
      if (dailyCount >= this.limits.maxPerDay) {
        await this.setPause(sessionId, 'daily_limit', 24 * 60); // Pause until tomorrow
        return {
          shouldPause: true,
          reason: 'daily_limit',
          message: `Daily limit reached (${dailyCount}/${this.limits.maxPerDay}). Pausing until tomorrow.`,
          pauseMinutes: 24 * 60
        };
      }
      
      // Check hourly limit
      if (hourlyCount >= this.limits.maxPerHour) {
        await this.setPause(sessionId, 'hourly_limit', this.limits.hourlyPauseMinutes);
        return {
          shouldPause: true,
          reason: 'hourly_limit', 
          message: `Hourly limit reached (${hourlyCount}/${this.limits.maxPerHour}). Pausing for ${this.limits.hourlyPauseMinutes} minutes.`,
          pauseMinutes: this.limits.hourlyPauseMinutes
        };
      }
      
      // Check burst limit
      if (this.state.burstCount >= this.limits.burstLimit) {
        await this.setPause(sessionId, 'burst_limit', this.limits.burstPauseMinutes);
        this.state.burstCount = 0; // Reset burst counter
        return {
          shouldPause: true,
          reason: 'burst_limit',
          message: `Burst limit reached (${this.limits.burstLimit} emails). Pausing for ${this.limits.burstPauseMinutes} minutes.`,
          pauseMinutes: this.limits.burstPauseMinutes
        };
      }
      
      // Check if currently in pause period
      if (this.state.isPaused && this.state.pauseUntil) {
        const now = new Date();
        if (now < this.state.pauseUntil) {
          const remainingMinutes = Math.ceil((this.state.pauseUntil - now) / (1000 * 60));
          return {
            shouldPause: true,
            reason: this.state.pauseReason,
            message: `Still paused (${this.state.pauseReason}). ${remainingMinutes} minutes remaining.`,
            pauseMinutes: remainingMinutes
          };
        } else {
          // Pause period ended
          await this.clearPause(sessionId);
        }
      }
      
      return { shouldPause: false };
      
    } catch (error) {
      console.error('Error checking pause status:', error);
      return { shouldPause: false };
    }
  }
  
  // Set pause state
  async setPause(sessionId, reason, minutes) {
    this.state.isPaused = true;
    this.state.pauseReason = reason;
    this.state.pauseUntil = new Date(Date.now() + minutes * 60 * 1000);
    
    await dbHelpers.logActivity(sessionId, 'AUTO_PAUSE', 
      `Auto-paused: ${reason} for ${minutes} minutes`, 
      { reason, minutes, resumeAt: this.state.pauseUntil }
    );
    
    console.log(`⏸️ AUTO-PAUSE: ${reason} - Resuming at ${this.state.pauseUntil.toLocaleTimeString()}`);
  }
  
  // Clear pause state
  async clearPause(sessionId) {
    this.state.isPaused = false;
    this.state.pauseReason = null;
    this.state.pauseUntil = null;
    
    await dbHelpers.logActivity(sessionId, 'AUTO_RESUME', 'Auto-pause ended, resuming email sending');
    console.log('▶️ AUTO-RESUME: Email sending resumed');
  }
  
  // Get next send time with proper delay
  async getNextSendTime(sessionId) {
    try {
      const hourlyCount = await dbHelpers.getHourlyCount();
      const dailyCount = await dbHelpers.getTodayCount();
      
      const delay = this.calculateDelay(hourlyCount, dailyCount);
      const nextSendTime = new Date(Date.now() + delay * 1000);
      
      this.state.lastEmailTime = new Date();
      this.state.burstCount++;
      
      return {
        delay: delay,
        nextSendTime: nextSendTime,
        delayReason: this.getDelayReason(hourlyCount, dailyCount)
      };
      
    } catch (error) {
      console.error('Error calculating next send time:', error);
      return { delay: this.limits.minDelaySeconds, nextSendTime: new Date(Date.now() + this.limits.minDelaySeconds * 1000) };
    }
  }
  
  // Get human-readable delay reason
  getDelayReason(hourlyCount, dailyCount) {
    const hourlyRatio = hourlyCount / this.limits.maxPerHour;
    const dailyRatio = dailyCount / this.limits.maxPerDay;
    
    if (hourlyRatio > 0.7) {
      return `Approaching hourly limit (${hourlyCount}/${this.limits.maxPerHour})`;
    } else if (dailyRatio > 0.7) {
      return `Approaching daily limit (${dailyCount}/${this.limits.maxPerDay})`;
    } else if (this.state.burstCount > 5) {
      return `Burst control (sent ${this.state.burstCount} recently)`;
    } else {
      return 'Normal throttling';
    }
  }
  
  // Get current status summary
  async getStatus(sessionId) {
    try {
      const hourlyCount = await dbHelpers.getHourlyCount();
      const dailyCount = await dbHelpers.getTodayCount();
      
      const pauseCheck = await this.shouldPause(sessionId);
      
      return {
        limits: this.limits,
        current: {
          hourlyCount: hourlyCount,
          dailyCount: dailyCount,
          burstCount: this.state.burstCount,
          hourlyRemaining: Math.max(0, this.limits.maxPerHour - hourlyCount),
          dailyRemaining: Math.max(0, this.limits.maxPerDay - dailyCount)
        },
        pause: {
          isPaused: this.state.isPaused,
          reason: this.state.pauseReason,
          until: this.state.pauseUntil
        },
        nextDelay: this.calculateDelay(hourlyCount, dailyCount),
        warning: pauseCheck.shouldPause ? pauseCheck.message : null
      };
      
    } catch (error) {
      console.error('Error getting rate limiter status:', error);
      return null;
    }
  }
}

// Export singleton instance
module.exports = new SmartRateLimiter();