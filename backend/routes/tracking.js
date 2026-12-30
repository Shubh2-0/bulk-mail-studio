const express = require('express');
const router = express.Router();
const { dbHelpers } = require('../database');

// Get WhatsApp URL from environment (configurable)
const getWhatsAppUrl = () => {
  return process.env.WHATSAPP_GROUP_URL || 'https://wa.me/';
};

// Track email opens (1x1 pixel) - persisted to database
router.get('/open', async (req, res) => {
  const { campaign, recipient, timestamp = Date.now() } = req.query;

  console.log('Email opened:', { campaign, recipient, timestamp: new Date() });

  // Store tracking data in database
  if (campaign) {
    try {
      await dbHelpers.recordTrackingEvent(
        campaign,
        'open',
        null, // recipient email not stored for privacy
        recipient,
        req.get('User-Agent'),
        req.ip
      );
    } catch (error) {
      console.error('Error recording open event:', error);
    }
  }

  // Return 1x1 transparent pixel
  const pixel = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');

  res.set({
    'Content-Type': 'image/png',
    'Content-Length': pixel.length,
    'Cache-Control': 'no-cache, no-store, must-revalidate',
    'Pragma': 'no-cache',
    'Expires': '0'
  });

  res.send(pixel);
});

// Track WhatsApp clicks and redirect - persisted to database
router.get('/whatsapp', async (req, res) => {
  const { utm_campaign, recipient, utm_content } = req.query;

  console.log('WhatsApp clicked:', { utm_campaign, recipient, timestamp: new Date() });

  // Store tracking data in database
  if (utm_campaign) {
    try {
      await dbHelpers.recordTrackingEvent(
        utm_campaign,
        'click_whatsapp',
        null,
        recipient,
        req.get('User-Agent'),
        req.ip
      );
    } catch (error) {
      console.error('Error recording WhatsApp click:', error);
    }
  }

  // Redirect to WhatsApp (configurable via environment)
  const whatsappUrl = getWhatsAppUrl();
  res.redirect(whatsappUrl);
});

// Track Instagram clicks - persisted to database
router.post('/instagram-click', async (req, res) => {
  const { campaign, recipient } = req.body;

  console.log('Instagram clicked:', { campaign, recipient, timestamp: new Date() });

  // Store tracking data in database
  if (campaign) {
    try {
      await dbHelpers.recordTrackingEvent(
        campaign,
        'click_instagram',
        null,
        recipient,
        req.get('User-Agent'),
        req.ip
      );
    } catch (error) {
      console.error('Error recording Instagram click:', error);
    }
  }

  res.json({ success: true });
});

// Get campaign analytics - from database
router.get('/analytics/:campaignId', async (req, res) => {
  const { campaignId } = req.params;

  try {
    const campaignData = await dbHelpers.getCampaignStats(campaignId);

    if (!campaignData) {
      return res.json({
        campaign: campaignId,
        stats: {
          sent: 0,
          opened: 0,
          whatsappClicks: 0,
          instagramClicks: 0,
          openRate: '0%',
          whatsappClickRate: '0%',
          instagramClickRate: '0%'
        },
        recentActivity: { opens: [], clicks: [] }
      });
    }

    // Calculate rates
    const openRate = campaignData.emails_sent > 0
      ? (campaignData.emails_opened / campaignData.emails_sent * 100).toFixed(1)
      : 0;
    const whatsappClickRate = campaignData.emails_opened > 0
      ? (campaignData.whatsapp_clicks / campaignData.emails_opened * 100).toFixed(1)
      : 0;
    const instagramClickRate = campaignData.emails_opened > 0
      ? (campaignData.instagram_clicks / campaignData.emails_opened * 100).toFixed(1)
      : 0;

    // Get recent activity
    const recentOpens = await dbHelpers.getRecentTrackingEvents(campaignId, 'open', 10);
    const recentClicks = await dbHelpers.getRecentTrackingEvents(campaignId, null, 10);

    res.json({
      campaign: campaignId,
      stats: {
        sent: campaignData.emails_sent,
        opened: campaignData.emails_opened,
        whatsappClicks: campaignData.whatsapp_clicks,
        instagramClicks: campaignData.instagram_clicks,
        openRate: `${openRate}%`,
        whatsappClickRate: `${whatsappClickRate}%`,
        instagramClickRate: `${instagramClickRate}%`
      },
      recentActivity: {
        opens: recentOpens.filter(e => e.event_type === 'open'),
        clicks: recentClicks.filter(e => e.event_type.startsWith('click_'))
      }
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

// Get all campaigns summary - from database
router.get('/summary', async (req, res) => {
  try {
    const campaigns = await dbHelpers.getAllCampaignStats();

    const summary = campaigns.map(camp => ({
      campaignId: camp.campaign_id,
      sent: camp.emails_sent,
      opened: camp.emails_opened,
      whatsappClicks: camp.whatsapp_clicks,
      instagramClicks: camp.instagram_clicks,
      openRate: camp.emails_sent > 0
        ? (camp.emails_opened / camp.emails_sent * 100).toFixed(1)
        : 0,
      clickRate: camp.emails_opened > 0
        ? ((camp.whatsapp_clicks + camp.instagram_clicks) / camp.emails_opened * 100).toFixed(1)
        : 0
    }));

    const totalStats = {
      totalSent: campaigns.reduce((sum, camp) => sum + camp.emails_sent, 0),
      totalOpened: campaigns.reduce((sum, camp) => sum + camp.emails_opened, 0),
      totalWhatsappClicks: campaigns.reduce((sum, camp) => sum + camp.whatsapp_clicks, 0),
      totalInstagramClicks: campaigns.reduce((sum, camp) => sum + camp.instagram_clicks, 0)
    };

    res.json({
      campaigns: summary,
      totalStats
    });
  } catch (error) {
    console.error('Error fetching summary:', error);
    res.status(500).json({ error: 'Failed to fetch summary' });
  }
});

// Record email sent - persisted to database
router.post('/email-sent', async (req, res) => {
  const { campaign, recipients } = req.body;

  if (!campaign) {
    return res.status(400).json({ error: 'Campaign ID required' });
  }

  try {
    // Record each email sent
    const count = recipients || 1;
    for (let i = 0; i < count; i++) {
      await dbHelpers.recordTrackingEvent(campaign, 'email_sent', null, null, null, null);
    }

    console.log(`Email sent recorded - Campaign: ${campaign}, Recipients: ${count}`);

    res.json({ success: true, campaign, recipients: count });
  } catch (error) {
    console.error('Error recording email sent:', error);
    res.status(500).json({ error: 'Failed to record email sent' });
  }
});

module.exports = router;
