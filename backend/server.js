const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
const fs = require('fs').promises;
const path = require('path');
const trackingRoutes = require('./routes/tracking');
const { initializeDatabase, dbHelpers, closePool } = require('./database');
const smartRateLimiter = require('./smart-rate-limiter');
const { authMiddleware, generateToken, hashPassword, comparePassword } = require('./middleware/auth');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Global session ID for tracking
let currentSessionId = Date.now().toString();

// CORS configuration
app.use(cors({
  origin: '*',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parsing middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Tracking routes (public)
app.use('/api/track', trackingRoutes);

// File paths for tracking
const SENT_EMAILS_FILE = path.join(__dirname, 'data', 'sent-emails-history.txt');

// Ensure data directory exists
const ensureDataDir = async () => {
  const dataDir = path.join(__dirname, 'data');
  try {
    await fs.mkdir(dataDir, { recursive: true });
  } catch (err) {
    // Ignore if already exists
  }
};

// Async file operations for sent emails
const getSentEmails = async () => {
  try {
    await ensureDataDir();
    try {
      await fs.access(SENT_EMAILS_FILE);
    } catch {
      await fs.writeFile(SENT_EMAILS_FILE, '', 'utf8');
      return new Set();
    }
    const content = await fs.readFile(SENT_EMAILS_FILE, 'utf8');
    const emails = content.split('\n').filter(line => line.trim()).map(line => {
      const [email] = line.split(' | ');
      return email?.toLowerCase().trim();
    }).filter(Boolean);
    return new Set(emails);
  } catch (error) {
    console.error('Error reading sent emails file:', error);
    return new Set();
  }
};

const logSentEmail = async (email, subject, campaignId) => {
  try {
    await ensureDataDir();
    const timestamp = new Date().toISOString();
    const logEntry = `${email.toLowerCase()} | ${subject} | ${campaignId || 'N/A'} | ${timestamp}\n`;
    await fs.appendFile(SENT_EMAILS_FILE, logEntry, 'utf8');
  } catch (error) {
    console.error('Error logging sent email:', error);
  }
};

const filterDuplicateEmails = async (recipients, preventDuplicates) => {
  if (!preventDuplicates) {
    return { toSend: recipients, skipped: [] };
  }

  const sentEmails = await getSentEmails();
  const toSend = [];
  const skipped = [];

  recipients.forEach(email => {
    if (sentEmails.has(email.toLowerCase().trim())) {
      skipped.push(email);
    } else {
      toSend.push(email);
    }
  });

  return { toSend, skipped };
};

// Create transporter function
const createTransporter = (smtpConfig) => {
  return nodemailer.createTransport({
    host: smtpConfig.host,
    port: smtpConfig.port,
    secure: smtpConfig.secure,
    auth: {
      user: smtpConfig.auth.user,
      pass: smtpConfig.auth.pass
    },
    connectionTimeout: 30000,
    greetingTimeout: 30000,
    socketTimeout: 60000
  });
};

// Load email accounts from .env
const getEmailAccounts = () => {
  const accounts = [];
  let i = 1;

  while (process.env[`EMAIL_${i}_ADDRESS`]) {
    accounts.push({
      id: i,
      name: process.env[`EMAIL_${i}_NAME`] || `Account ${i}`,
      email: process.env[`EMAIL_${i}_ADDRESS`],
      // Password is kept server-side only, never sent to client
    });
    i++;
  }

  return accounts;
};

// Get email credentials by account ID (server-side only)
const getEmailCredentials = (accountId) => {
  const id = parseInt(accountId);
  const email = process.env[`EMAIL_${id}_ADDRESS`];
  const password = process.env[`EMAIL_${id}_PASSWORD`];
  const name = process.env[`EMAIL_${id}_NAME`] || `Account ${id}`;

  if (!email || !password) {
    return null;
  }

  return { email, password, name };
};

// Block detection
const detectBlock = (error) => {
  const blockKeywords = [
    'rate limit', 'quota exceeded', 'too many', 'temporary failure',
    'blocked', 'suspended', 'daily limit', 'hourly limit'
  ];
  const errorMessage = error.toString().toLowerCase();
  return blockKeywords.some(keyword => errorMessage.includes(keyword));
};

// Routes

// Health check (public)
app.get('/', (req, res) => {
  res.json({
    message: 'Modern Email Sender API',
    version: '2.0.0',
    status: 'healthy'
  });
});

// API info (public)
app.get('/api', (req, res) => {
  res.json({
    message: 'Modern Email Sender API',
    version: '2.0.0',
    endpoints: {
      public: {
        'POST /api/auth/register': 'Register new user',
        'POST /api/auth/login': 'Login user'
      },
      protected: {
        'POST /api/send-email': 'Send email (requires auth)',
        'POST /api/test-connection': 'Test SMTP connection',
        'GET /api/statistics': 'Get email statistics'
      }
    }
  });
});

// Unsubscribe Route (public)
app.get('/unsubscribe', async (req, res) => {
  try {
    const { email } = req.query;

    if (!email) {
      return res.status(400).send('Email is required');
    }

    await dbHelpers.addUnsubscribe(email);

    // Return a nice HTML page
    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Unsubscribe Successful</title>
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; background-color: #fcefe9; color: #333; }
          .container { text-align: center; background: white; padding: 40px; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); max-width: 400px; width: 90%; }
          h1 { color: #5c2026; margin-bottom: 10px; }
          p { margin-bottom: 20px; line-height: 1.5; }
          .icon { font-size: 48px; margin-bottom: 20px; display: block; }
          .btn { background-color: #5c2026; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px; font-weight: bold; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <span class="icon">✅</span>
          <h1>Unsubscribe Successful</h1>
          <p>You have been successfully removed from our mailing list. You will no longer receive emails from Your Brand.</p>
          <p style="font-size: 12px; color: #888;">Made a mistake? <a href="https://example.com/contact" style="color: #c5a059;">Contact us</a> to resubscribe.</p>
        </div>
      </body>
      </html>
    `);
  } catch (error) {
    console.error('Unsubscribe error:', error);
    res.status(500).send('An error occurred. Please try again later.');
  }
});

// ========== AUTH ROUTES ==========

// Register new user
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const passwordHash = await hashPassword(password);
    const user = await dbHelpers.createUser(email, passwordHash);

    const token = generateToken(user.id, email);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: { id: user.id, email }
    });
  } catch (error) {
    if (error.message === 'User already exists') {
      return res.status(409).json({ error: 'Email already registered' });
    }
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Login user
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await dbHelpers.getUserByEmail(email);

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isValidPassword = await comparePassword(password, user.password_hash);

    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = generateToken(user.id, user.email);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: { id: user.id, email: user.email }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Get current user (protected)
app.get('/api/auth/me', authMiddleware, async (req, res) => {
  try {
    res.json({
      user: { id: req.user.userId, email: req.user.email }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get user info' });
  }
});

// ========== EMAIL ACCOUNTS ROUTES ==========

// Get available email accounts (protected) - returns list without passwords
app.get('/api/email-accounts', authMiddleware, (req, res) => {
  try {
    const accounts = getEmailAccounts();

    if (accounts.length === 0) {
      return res.json({
        success: true,
        accounts: [],
        message: 'No email accounts configured. Add EMAIL_1_ADDRESS, EMAIL_1_PASSWORD, EMAIL_1_NAME in .env file.'
      });
    }

    res.json({
      success: true,
      accounts
    });
  } catch (error) {
    console.error('Error fetching email accounts:', error);
    res.status(500).json({ error: 'Failed to fetch email accounts' });
  }
});

// Test email account connection (protected)
app.post('/api/test-account', authMiddleware, async (req, res) => {
  try {
    const { accountId } = req.body;

    if (!accountId) {
      return res.status(400).json({ error: 'Account ID is required' });
    }

    const credentials = getEmailCredentials(accountId);

    if (!credentials) {
      return res.status(404).json({ error: 'Email account not found' });
    }

    const smtpConfig = {
      host: 'smtp.gmail.com',
      port: 587,
      secure: false,
      auth: {
        user: credentials.email,
        pass: credentials.password
      }
    };

    const transporter = createTransporter(smtpConfig);
    await transporter.verify();

    res.json({
      success: true,
      message: `Connection successful for ${credentials.name} (${credentials.email})`
    });
  } catch (error) {
    console.error('Account connection error:', error);
    res.status(400).json({
      success: false,
      error: 'Connection failed',
      details: error.message
    });
  }
});

// ========== SMTP ROUTES ==========

// Test SMTP connection (protected)
app.post('/api/test-connection', authMiddleware, async (req, res) => {
  try {
    const { smtpConfig } = req.body;

    if (!smtpConfig) {
      return res.status(400).json({ error: 'SMTP configuration is required' });
    }

    const transporter = createTransporter(smtpConfig);
    await transporter.verify();

    res.json({ success: true, message: 'SMTP connection successful' });
  } catch (error) {
    console.error('SMTP connection error:', error);
    res.status(400).json({
      success: false,
      error: 'SMTP connection failed',
      details: error.message
    });
  }
});

// Preview email (protected)
app.post('/api/preview-email', authMiddleware, (req, res) => {
  try {
    const { html, subject, from, to } = req.body;

    if (!html) {
      return res.status(400).json({ error: 'HTML content is required' });
    }

    const previewHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Email Preview</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
          .preview-container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
          .email-header { background: #333; color: white; padding: 15px 20px; font-size: 14px; }
          .email-content { padding: 0; }
          .header-row { margin-bottom: 8px; }
          .label { font-weight: bold; display: inline-block; width: 60px; }
        </style>
      </head>
      <body>
        <div class="preview-container">
          <div class="email-header">
            <div class="header-row"><span class="label">From:</span> ${from || 'Not specified'}</div>
            <div class="header-row"><span class="label">To:</span> ${Array.isArray(to) ? to.join(', ') : to || 'Not specified'}</div>
            <div class="header-row"><span class="label">Subject:</span> ${subject || 'No subject'}</div>
          </div>
          <div class="email-content">
            ${html}
          </div>
        </div>
      </body>
      </html>
    `;

    res.set('Content-Type', 'text/html');
    res.send(previewHtml);
  } catch (error) {
    console.error('Preview error:', error);
    res.status(500).json({ error: 'Failed to generate preview' });
  }
});

// Get sent email history (protected)
app.get('/api/sent-history', authMiddleware, async (req, res) => {
  try {
    await ensureDataDir();
    try {
      await fs.access(SENT_EMAILS_FILE);
    } catch {
      return res.json({ history: [], totalSent: 0, uniqueRecipients: 0 });
    }

    const content = await fs.readFile(SENT_EMAILS_FILE, 'utf8');
    const lines = content.split('\n').filter(line => line.trim());

    const history = lines.map(line => {
      const [email, subject, campaignId, timestamp] = line.split(' | ');
      return {
        email: email?.trim() || '',
        subject: subject || 'N/A',
        campaignId: campaignId || 'N/A',
        timestamp: timestamp || 'N/A'
      };
    });

    const uniqueEmails = new Set(history.map(h => h.email.toLowerCase()));

    res.json({
      history: history.reverse().slice(0, 100),
      totalSent: history.length,
      uniqueRecipients: uniqueEmails.size
    });
  } catch (error) {
    console.error('Error reading sent history:', error);
    res.status(500).json({ error: 'Failed to read email history' });
  }
});

// Clear sent email history (protected)
app.delete('/api/sent-history', authMiddleware, async (req, res) => {
  try {
    await ensureDataDir();
    await fs.writeFile(SENT_EMAILS_FILE, '', 'utf8');
    res.json({ success: true, message: 'Email history cleared successfully' });
  } catch (error) {
    console.error('Error clearing history:', error);
    res.status(500).json({ error: 'Failed to clear email history' });
  }
});

// Send email (protected)
app.post('/api/send-email', authMiddleware, async (req, res) => {
  try {
    const { from, to, subject, html, senderName, smtpConfig, accountId, campaignId, preventDuplicates } = req.body;

    // Determine SMTP config - either from accountId or direct smtpConfig
    let finalSmtpConfig = smtpConfig;
    let senderEmail = from;

    if (accountId) {
      // Use pre-configured email account
      const credentials = getEmailCredentials(accountId);
      if (!credentials) {
        return res.status(404).json({ error: 'Email account not found' });
      }

      finalSmtpConfig = {
        host: 'smtp.gmail.com',
        port: 587,
        secure: false,
        auth: {
          user: credentials.email,
          pass: credentials.password
        }
      };
      senderEmail = credentials.email;
    }

    // Basic validation
    if (!to || !subject || !html || !finalSmtpConfig) {
      return res.status(400).json({ error: 'Missing required fields: to, subject, html, and either accountId or smtpConfig' });
    }

    // Parse recipients
    let recipients = [];
    if (Array.isArray(to)) {
      recipients = to;
    } else if (typeof to === 'string') {
      recipients = to.split(/[,;\n\r]+/).map(email => email.trim()).filter(email => email.length > 0);
    }

    // Validate email addresses
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const invalidEmails = recipients.filter(email => !emailRegex.test(email));

    if (invalidEmails.length > 0) {
      return res.status(400).json({
        error: 'Invalid email addresses found',
        details: `Invalid emails: ${invalidEmails.slice(0, 5).join(', ')}`
      });
    }

    if (recipients.length === 0) {
      return res.status(400).json({ error: 'No valid recipients found' });
    }

    // Filter duplicates
    let { toSend, skipped } = await filterDuplicateEmails(recipients, preventDuplicates);

    // Filter unsubscribed
    const unsubscribed = [];
    const activeRecipients = [];

    for (const email of toSend) {
      if (await dbHelpers.isUnsubscribed(email)) {
        unsubscribed.push(email);
      } else {
        activeRecipients.push(email);
      }
    }

    // Update list to only active recipients
    toSend = activeRecipients;

    // Check rate limits
    const todaysCount = await dbHelpers.getTodayCount();
    const hourlyCount = await dbHelpers.getHourlyCount();
    const dailyLimit = 500;
    const hourlyLimit = 100;

    if (todaysCount >= dailyLimit) {
      return res.status(429).json({
        error: 'Daily sending limit reached',
        details: `You've reached your daily limit of ${dailyLimit} emails.`
      });
    }

    if (hourlyCount >= hourlyLimit) {
      return res.status(429).json({
        error: 'Hourly sending limit reached',
        details: `You've sent ${hourlyCount} emails this hour. Limit is ${hourlyLimit}.`
      });
    }

    if (toSend.length === 0) {
      return res.json({
        success: true,
        message: 'No eligible recipients found',
        recipients: 0,
        skippedDuplicates: skipped.length,
        skippedUnsubscribed: unsubscribed.length
      });
    }

    // Create transporter
    const transporter = createTransporter(finalSmtpConfig);

    // Send emails
    const sendResults = [];
    const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

    console.log(`Starting to send ${toSend.length} emails...`);

    for (let i = 0; i < toSend.length; i++) {
      const recipient = toSend[i];

      // Check rate limiter
      const pauseCheck = await smartRateLimiter.shouldPause(currentSessionId);
      if (pauseCheck.shouldPause) {
        console.log(`Paused: ${pauseCheck.message}`);
        sendResults.push({
          email: recipient,
          success: false,
          error: 'Auto-paused: ' + pauseCheck.reason
        });
        break;
      }

      // Get delay
      const timing = await smartRateLimiter.getNextSendTime(currentSessionId);

      if (i > 0) {
        console.log(`Waiting ${timing.delay}s before next email (${i + 1}/${toSend.length})`);
        await delay(timing.delay * 1000);
      }

      // Personalize content
      const baseUrl = process.env.API_URL || `http://localhost:${PORT}`;
      const unsubscribeUrl = `${baseUrl}/unsubscribe?email=${encodeURIComponent(recipient)}`;

      const personalizedHtml = html
        .replace(/{{unsubscribe_url}}/g, unsubscribeUrl)
        .replace(/{{email}}/g, recipient);

      const mailOptions = {
        from: senderName ? `${senderName} <${senderEmail}>` : senderEmail,
        to: recipient,
        subject,
        html: personalizedHtml
      };

      try {
        const info = await transporter.sendMail(mailOptions);

        sendResults.push({
          email: recipient,
          success: true,
          messageId: info.messageId
        });

        // Log to database
        await dbHelpers.logEmail(currentSessionId, {
          recipient,
          sender: senderEmail,
          subject,
          status: 'success'
        }, req.user.userId);

        console.log(`✓ Sent to: ${recipient}`);

      } catch (error) {
        if (detectBlock(error)) {
          sendResults.push({
            email: recipient,
            success: false,
            error: 'Account blocked - stopping',
            blockDetected: true
          });
          console.log(`✗ Block detected at: ${recipient}`);
          break;
        } else {
          sendResults.push({
            email: recipient,
            success: false,
            error: error.message
          });

          await dbHelpers.logEmail(currentSessionId, {
            recipient,
            sender: senderEmail,
            subject,
            status: 'failed',
            error: error.message
          }, req.user.userId);

          console.log(`✗ Failed: ${recipient} - ${error.message}`);
        }
      }
    }

    // Process results
    const successfulSends = sendResults.filter(r => r.success);
    const failedSends = sendResults.filter(r => !r.success);

    // Log successful sends to history file
    for (const result of successfulSends) {
      await logSentEmail(result.email, subject, campaignId);
    }

    res.json({
      success: true,
      message: `Email sent to ${successfulSends.length} recipient(s)`,
      recipients: successfulSends.length,
      failed: failedSends.length,
      failedEmails: failedSends.map(r => ({ email: r.email, error: r.error })),
      skippedDuplicates: skipped.length,
      skippedUnsubscribed: unsubscribed.length,
      totalRequested: recipients.length
    });

  } catch (error) {
    console.error('Send email error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to send email',
      details: error.message
    });
  }
});

// Get statistics (protected)
app.get('/api/statistics', authMiddleware, async (req, res) => {
  try {
    const stats = await dbHelpers.getStats();
    const todaysCount = await dbHelpers.getTodayCount();
    const hourlyCount = await dbHelpers.getHourlyCount();

    res.json({
      emailStats: {
        totalSent: stats.emails.total_sent || 0,
        totalFailed: stats.emails.total_failed || 0,
        todaysCount,
        hourlyCount
      },
      limits: {
        dailyLimit: 500,
        hourlyLimit: 100,
        dailyRemaining: Math.max(0, 500 - todaysCount),
        hourlyRemaining: Math.max(0, 100 - hourlyCount)
      }
    });
  } catch (error) {
    console.error('Error fetching statistics:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

// Get rate limiter status (protected)
app.get('/api/rate-limiter', authMiddleware, async (req, res) => {
  try {
    const status = await smartRateLimiter.getStatus(currentSessionId);
    res.json(status);
  } catch (error) {
    console.error('Error fetching rate limiter status:', error);
    res.status(500).json({ error: 'Failed to fetch rate limiter status' });
  }
});

// AI Template Generation (protected)
app.post('/api/generate-template', authMiddleware, async (req, res) => {
  try {
    const { brandInfo } = req.body;

    if (!brandInfo || !brandInfo.brandName) {
      return res.status(400).json({ error: 'Brand information is required' });
    }

    const b = brandInfo;

    // Generate subject line based on campaign type
    const subjectLines = {
      promotional: `${b.offer} | ${b.brandName}`,
      newArrivals: `New Arrivals Just Dropped | ${b.brandName}`,
      festive: `${b.occasion} Special | ${b.offer} | ${b.brandName}`,
      welcome: `Welcome to ${b.brandName} - ${b.offer}`,
      abandoned: `You left something behind | ${b.brandName}`,
      reEngagement: `We miss you! ${b.offer} | ${b.brandName}`
    };

    // Generate greeting based on tone
    const greetings = {
      elegant: 'Dear Valued Customer,',
      friendly: 'Hi there!',
      urgent: 'Quick heads up!',
      professional: 'Dear Customer,',
      playful: 'Hey gorgeous!'
    };

    // Generate message based on campaign type and tone
    const messages = {
      promotional: `Discover our exclusive ${b.products} collection. ${b.offer} for a limited time. Each piece is crafted with care and attention to detail, perfect for ${b.occasion.toLowerCase()}.`,
      newArrivals: `Exciting news! Our latest ${b.products} collection has just arrived. Be among the first to explore these stunning new designs, perfect for ${b.occasion.toLowerCase()}.`,
      festive: `Celebrate this ${b.occasion} in style with our handpicked ${b.products}. Enjoy ${b.offer} on our premium collection curated especially for you.`,
      welcome: `Welcome to the ${b.brandName} family! We're thrilled to have you. Explore our ${b.products} and enjoy ${b.offer} on your first order.`,
      abandoned: `We noticed you left some beautiful ${b.products} in your cart. They're still waiting for you! Complete your order now and enjoy ${b.offer}.`,
      reEngagement: `It's been a while! We've got amazing new ${b.products} waiting for you. Come back and enjoy ${b.offer} just for you.`
    };

    const subject = subjectLines[b.campaignType] || subjectLines.promotional;
    const greeting = greetings[b.tone] || greetings.elegant;
    const message = messages[b.campaignType] || messages.promotional;

    // Build the HTML template
    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light only">
</head>
<body style="margin: 0; padding: 0; background-color: ${b.primaryColor};">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${b.primaryColor}" style="background-color: ${b.primaryColor};">
    <tr>
      <td align="center" style="padding: 10px 15px 5px 15px;">
        <p style="color: #888; margin: 0; font-size: 10px; font-family: Verdana, sans-serif;">
          Email not displaying correctly? <a href="${b.websiteUrl}" style="color: ${b.accentColor}; text-decoration: underline;">View in browser</a>
        </p>
      </td>
    </tr>
    <tr>
      <td align="center" style="padding: 15px 15px 30px 15px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="width: 100%; max-width: 400px; background-color: #ffffff; border-radius: 10px; overflow: hidden;">
          <tr>
            <td align="center" bgcolor="#ffffff" style="padding: 20px 15px; background-color: #ffffff;">
              <p style="margin: 0; font-size: 22px; font-weight: bold; font-family: Georgia, serif; color: ${b.primaryColor};">${b.brandName}</p>
              <p style="margin: 5px 0 0 0; font-size: 11px; color: #666; font-family: Verdana, sans-serif;">${b.tagline}</p>
            </td>
          </tr>
          <tr>
            <td style="padding: 0;"><table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${b.accentColor}" style="height: 2px;"></td></tr></table></td>
          </tr>
          <tr>
            <td align="center" bgcolor="${b.primaryColor}" style="padding: 12px 15px; background-color: ${b.primaryColor};">
              <p style="color: ${b.accentColor}; margin: 0; font-size: 11px; font-family: Verdana, sans-serif; letter-spacing: 2px; text-transform: uppercase;">${b.occasion}</p>
            </td>
          </tr>
          <tr>
            <td align="center" bgcolor="#FAFAFA" style="padding: 20px 15px; background-color: #FAFAFA;">
              <p style="color: ${b.primaryColor}; margin: 0; font-size: 10px; text-transform: uppercase; letter-spacing: 2px; font-family: Verdana, sans-serif;">${b.industry}</p>
              <p style="color: ${b.primaryColor}; margin: 10px 0; font-size: 20px; font-weight: normal; font-family: Georgia, serif;">${b.offer}</p>
              <table cellpadding="0" cellspacing="0" border="0" style="margin: 15px 0;">
                <tr>
                  <td style="padding: 10px 20px; background-color: ${b.primaryColor}; border-radius: 4px;">
                    <p style="color: ${b.accentColor}; margin: 0; font-size: 13px; font-weight: bold; font-family: Verdana, sans-serif;">Code: ${b.discountCode}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding: 20px 20px; background-color: #ffffff;">
              <p style="color: #333; margin: 0 0 10px 0; font-size: 14px; font-family: Georgia, serif;">${greeting}</p>
              <p style="color: #666; margin: 0; font-size: 12px; line-height: 1.7; font-family: Verdana, sans-serif;">${message}</p>
            </td>
          </tr>
          <tr>
            <td style="padding: 15px 15px; background-color: #ffffff;">
              <p style="color: ${b.primaryColor}; margin: 0 0 15px 0; font-size: 12px; font-weight: bold; font-family: Verdana, sans-serif; text-align: center; letter-spacing: 1px;">SHOP BY CATEGORY</p>
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  ${b.products.split(',').slice(0, 3).map(product => `
                  <td width="33%" align="center" style="padding: 5px;">
                    <a href="${b.websiteUrl}/shop" style="text-decoration: none;">
                      <table cellpadding="0" cellspacing="0" border="0" style="background-color: ${b.primaryColor}; border-radius: 4px; width: 100%;">
                        <tr><td align="center" style="padding: 12px 8px;">
                          <p style="color: ${b.accentColor}; margin: 0; font-size: 10px; font-weight: bold; font-family: Verdana, sans-serif; letter-spacing: 1px;">${product.trim().toUpperCase()}</p>
                        </td></tr>
                      </table>
                    </a>
                  </td>
                  `).join('')}
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding: 10px 15px 15px 15px; background-color: #ffffff;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                ${b.uniqueSellingPoints.split(',').reduce((rows, usp, i, arr) => {
      if (i % 2 === 0) {
        rows.push(`
                <tr>
                  <td width="50%" style="padding: 4px;">
                    <table cellpadding="0" cellspacing="0" border="0" style="background-color: #F8F8F8; border-radius: 4px; width: 100%;">
                      <tr><td style="padding: 10px 8px; text-align: center;">
                        <span style="color: ${b.primaryColor}; font-size: 10px; font-family: Verdana, sans-serif;">${usp.trim()}</span>
                      </td></tr>
                    </table>
                  </td>
                  ${arr[i + 1] ? `
                  <td width="50%" style="padding: 4px;">
                    <table cellpadding="0" cellspacing="0" border="0" style="background-color: #F8F8F8; border-radius: 4px; width: 100%;">
                      <tr><td style="padding: 10px 8px; text-align: center;">
                        <span style="color: ${b.primaryColor}; font-size: 10px; font-family: Verdana, sans-serif;">${arr[i + 1].trim()}</span>
                      </td></tr>
                    </table>
                  </td>
                  ` : '<td width="50%"></td>'}
                </tr>
                    `);
      }
      return rows;
    }, []).join('')}
              </table>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding: 10px 15px 25px 15px; background-color: #ffffff;">
              <table cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td bgcolor="${b.primaryColor}" style="background-color: ${b.primaryColor}; border-radius: 4px;">
                    <a href="${b.websiteUrl}/shop" target="_blank" style="display: inline-block; color: ${b.accentColor}; text-decoration: none; padding: 14px 40px; font-size: 12px; font-weight: bold; font-family: Verdana, sans-serif; letter-spacing: 2px;">
                      SHOP NOW
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td bgcolor="${b.primaryColor}" style="padding: 20px 15px; background-color: ${b.primaryColor}; text-align: center;">
              <p style="color: ${b.accentColor}; margin: 0; font-size: 12px; font-weight: bold; font-family: Georgia, serif;">${b.brandName}</p>
              <p style="color: #888; margin: 5px 0 0 0; font-size: 10px; font-family: Verdana, sans-serif;">${b.tagline}</p>
              <p style="color: #666; margin: 10px 0 0 0; font-size: 9px; font-family: Verdana, sans-serif;">
                <a href="${b.websiteUrl}" style="color: ${b.accentColor}; text-decoration: none;">${b.websiteUrl.replace('https://', '')}</a><br/>
                <a href="{{unsubscribe_url}}" style="color: #666; text-decoration: underline; font-size: 8px; display: inline-block; margin-top: 5px;">Unsubscribe</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

    res.json({
      success: true,
      template: {
        subject,
        html,
        name: `AI Generated - ${b.campaignType}`,
        description: `Generated template for ${b.brandName} - ${b.campaignType} campaign`
      }
    });
  } catch (error) {
    console.error('Template generation error:', error);
    res.status(500).json({ error: 'Failed to generate template' });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Graceful shutdown handler
const gracefulShutdown = async (signal) => {
  console.log(`\n${signal} received. Shutting down...`);
  await closePool();
  process.exit(0);
};

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

// Start server
const startServer = async () => {
  try {
    console.log('Starting Email Sender Server...');

    await initializeDatabase();

    app.listen(PORT, () => {
      console.log(`\n✅ Email Sender API running on http://localhost:${PORT}`);
      console.log('\nEndpoints:');
      console.log('  POST /api/auth/register - Register');
      console.log('  POST /api/auth/login - Login');
      console.log('  POST /api/send-email - Send emails');
      console.log('  GET  /api/statistics - View stats');
    });

  } catch (error) {
    console.error('Server startup failed:', error);
    process.exit(1);
  }
};

startServer();

module.exports = app;
