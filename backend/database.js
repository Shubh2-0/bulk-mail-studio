const fs = require('fs').promises;
const path = require('path');

// Data directory
const DATA_DIR = path.join(__dirname, 'data');

// File paths
const FILES = {
  users: path.join(DATA_DIR, 'users.json'),
  emails: path.join(DATA_DIR, 'emails.json'),
  tracking: path.join(DATA_DIR, 'tracking.json'),
  smtp: path.join(DATA_DIR, 'smtp.json'),
  unsubscribes: path.join(DATA_DIR, 'unsubscribes.json')
};

// Ensure data directory and files exist
const initializeDatabase = async () => {
  try {
    // Create data directory
    await fs.mkdir(DATA_DIR, { recursive: true });

    // Initialize empty files if they don't exist
    for (const [key, filePath] of Object.entries(FILES)) {
      try {
        await fs.access(filePath);
      } catch {
        const initialData = ['users', 'emails', 'tracking', 'unsubscribes'].includes(key) ? [] : {};
        await fs.writeFile(filePath, JSON.stringify(initialData, null, 2));
      }
    }

    console.log('✅ Database initialized (JSON file storage)');
    return true;
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    throw error;
  }
};

// Read JSON file
const readFile = async (filePath) => {
  try {
    const data = await fs.readFile(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return filePath.includes('users') || filePath.includes('emails') || filePath.includes('tracking') || filePath.includes('unsubscribes') ? [] : {};
    }
    throw error;
  }
};

// Write JSON file
const writeFile = async (filePath, data) => {
  await fs.writeFile(filePath, JSON.stringify(data, null, 2));
};

// Database helper functions
const dbHelpers = {
  // User functions
  createUser: async (email, hashedPassword) => {
    const users = await readFile(FILES.users);
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      throw new Error('User already exists');
    }
    const newUser = {
      id: Date.now().toString(),
      email,
      password: hashedPassword,
      createdAt: new Date().toISOString()
    };
    users.push(newUser);
    await writeFile(FILES.users, users);
    return { id: newUser.id, email: newUser.email };
  },

  getUserByEmail: async (email) => {
    const users = await readFile(FILES.users);
    const user = users.find(u => u.email === email);
    if (user) {
      // Return in format compatible with auth middleware
      return {
        id: user.id,
        email: user.email,
        password_hash: user.password
      };
    }
    return null;
  },

  getUserById: async (id) => {
    const users = await readFile(FILES.users);
    return users.find(u => u.id === id) || null;
  },

  // SMTP credentials (stored per user)
  saveSmtpCredentials: async (userId, host, port, secure, username, encryptedPassword) => {
    const smtp = await readFile(FILES.smtp);
    smtp[userId] = {
      host,
      port,
      secure,
      username,
      password_encrypted: encryptedPassword,
      updatedAt: new Date().toISOString()
    };
    await writeFile(FILES.smtp, smtp);
    return true;
  },

  getSmtpCredentials: async (userId) => {
    const smtp = await readFile(FILES.smtp);
    return smtp[userId] || null;
  },

  // Email logging
  logEmail: async (sessionId, emailData, userId = null) => {
    const emails = await readFile(FILES.emails);
    const emailLog = {
      id: Date.now().toString(),
      sessionId,
      userId,
      recipient: emailData.recipient,
      sender: emailData.sender,
      subject: emailData.subject,
      status: emailData.status,
      error: emailData.error || null,
      sentAt: new Date().toISOString()
    };
    emails.push(emailLog);

    // Keep only last 5000 emails
    if (emails.length > 5000) {
      emails.splice(0, emails.length - 5000);
    }

    await writeFile(FILES.emails, emails);
    return emailLog;
  },

  // Tracking events
  recordTrackingEvent: async (campaignId, eventType, recipientEmail = null, recipientId = null, userAgent = null, ipAddress = null) => {
    const tracking = await readFile(FILES.tracking);
    const event = {
      id: Date.now().toString(),
      campaignId,
      eventType,
      recipientEmail,
      recipientId,
      userAgent,
      ipAddress,
      timestamp: new Date().toISOString()
    };
    tracking.push(event);

    // Keep only last 10000 events
    if (tracking.length > 10000) {
      tracking.splice(0, tracking.length - 10000);
    }

    await writeFile(FILES.tracking, tracking);
    return event;
  },

  // Stats
  getTodayCount: async () => {
    const emails = await readFile(FILES.emails);
    const today = new Date().toISOString().split('T')[0];
    return emails.filter(e => e.sentAt && e.sentAt.startsWith(today) && e.status === 'success').length;
  },

  getHourlyCount: async () => {
    const emails = await readFile(FILES.emails);
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    return emails.filter(e => e.sentAt && e.sentAt > oneHourAgo && e.status === 'success').length;
  },

  getStats: async () => {
    const emails = await readFile(FILES.emails);
    const tracking = await readFile(FILES.tracking);

    const today = new Date().toISOString().split('T')[0];
    const todayEmails = emails.filter(e => e.sentAt && e.sentAt.startsWith(today));

    return {
      emails: {
        total_sent: emails.filter(e => e.status === 'success').length,
        total_failed: emails.filter(e => e.status === 'failed').length,
        today_sent: todayEmails.filter(e => e.status === 'success').length,
        hour_sent: emails.filter(e => {
          const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
          return e.sentAt > oneHourAgo && e.status === 'success';
        }).length
      },
      tracking: {
        total_opens: tracking.filter(t => t.eventType === 'open').length,
        total_clicks: tracking.filter(t => t.eventType.startsWith('click')).length
      }
    };
  },

  getCampaignStats: async (campaignId) => {
    const tracking = await readFile(FILES.tracking);
    const campaignEvents = tracking.filter(t => t.campaignId === campaignId);

    return {
      emails_sent: campaignEvents.filter(t => t.eventType === 'email_sent').length,
      emails_opened: campaignEvents.filter(t => t.eventType === 'open').length,
      whatsapp_clicks: campaignEvents.filter(t => t.eventType === 'click_whatsapp').length,
      instagram_clicks: campaignEvents.filter(t => t.eventType === 'click_instagram').length
    };
  },

  getAllCampaignStats: async () => {
    const tracking = await readFile(FILES.tracking);
    const campaigns = {};

    tracking.forEach(t => {
      if (!campaigns[t.campaignId]) {
        campaigns[t.campaignId] = {
          campaign_id: t.campaignId,
          emails_sent: 0,
          emails_opened: 0,
          whatsapp_clicks: 0,
          instagram_clicks: 0
        };
      }

      if (t.eventType === 'email_sent') campaigns[t.campaignId].emails_sent++;
      if (t.eventType === 'open') campaigns[t.campaignId].emails_opened++;
      if (t.eventType === 'click_whatsapp') campaigns[t.campaignId].whatsapp_clicks++;
      if (t.eventType === 'click_instagram') campaigns[t.campaignId].instagram_clicks++;
    });

    return Object.values(campaigns);
  },

  // Activity logging (simple console log)
  logActivity: async (sessionId, type, message, details = null) => {
    console.log(`[${new Date().toISOString()}] ${type}: ${message}`);
  },

  // Unsubscribe Management
  addUnsubscribe: async (email) => {
    const unsubscribes = await readFile(FILES.unsubscribes);
    const normalizedEmail = email.toLowerCase().trim();

    if (!unsubscribes.includes(normalizedEmail)) {
      unsubscribes.push(normalizedEmail);
      await writeFile(FILES.unsubscribes, unsubscribes);
    }
    return true;
  },

  isUnsubscribed: async (email) => {
    const unsubscribes = await readFile(FILES.unsubscribes);
    return unsubscribes.includes(email.toLowerCase().trim());
  }
};

// No connection pool needed for file-based storage
const closePool = async () => {
  console.log('Database closed (file-based storage)');
};

module.exports = {
  initializeDatabase,
  dbHelpers,
  closePool
};
