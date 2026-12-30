import React, { useState, useEffect } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import { Send, Eye, Settings, Mail, Users, Type, Shield, User, Upload, FileText, LogIn, LogOut, UserPlus } from 'lucide-react';
import axios from 'axios';
import * as XLSX from 'xlsx';
import EmailTemplates from './components/EmailTemplates';
import './App.css';

// API base URL from environment or default
const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000';

// Create axios instance with auth interceptor
const api = axios.create({
  baseURL: API_BASE,
  timeout: 60000
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      sessionStorage.removeItem('authToken');
      sessionStorage.removeItem('user');
      window.location.reload();
    }
    return Promise.reject(error);
  }
);

function App() {
  // Auth state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'register'
  const [authForm, setAuthForm] = useState({ email: '', password: '', name: '' });
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState('compose');
  const [emailData, setEmailData] = useState({
    from: 'you@example.com',
    senderName: 'Your Brand',
    to: 'recipient@example.com',
    subject: '',
    html: '',
    trackingEnabled: true,
    campaignId: '',
    preventDuplicates: true
  });
  const [customization, setCustomization] = useState({
    font: 'Georgia, serif',
    logoUrl: 'https://drive.google.com/uc?id=1TIVS1eyGtPxq9yMGLxjnn5vP7KQqMhjr',
    logoSize: 'small',
    customLogoSize: ''
  });
  const [bulkEmails, setBulkEmails] = useState({
    emails: [],
    selectedColumn: 'A',
    fileName: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');
  const [trackingData, setTrackingData] = useState({
    emailsSent: 0,
    emailsOpened: 0,
    whatsappClicks: 0,
    instagramClicks: 0,
    conversionRate: 0
  });
  const [emailHistory, setEmailHistory] = useState({
    history: [],
    totalSent: 0,
    uniqueRecipients: 0,
    lastUpdated: null
  });

  // Email accounts from .env (server-side)
  const [emailAccounts, setEmailAccounts] = useState([]);
  const [selectedAccountId, setSelectedAccountId] = useState(null);
  const [accountsLoading, setAccountsLoading] = useState(false);

  // Check for existing auth on mount
  useEffect(() => {
    const token = sessionStorage.getItem('authToken');
    const savedUser = sessionStorage.getItem('user');
    if (token && savedUser) {
      setIsAuthenticated(true);
      setUser(JSON.parse(savedUser));
    }
  }, []);

  // Fetch email accounts when authenticated
  const fetchEmailAccounts = async () => {
    setAccountsLoading(true);
    try {
      const response = await api.get('/api/email-accounts');
      if (response.data.success && response.data.accounts) {
        setEmailAccounts(response.data.accounts);
        // Auto-select first account if available
        if (response.data.accounts.length > 0 && !selectedAccountId) {
          const savedAccountId = localStorage.getItem('selectedAccountId');
          if (savedAccountId && response.data.accounts.find(a => a.id === parseInt(savedAccountId))) {
            setSelectedAccountId(parseInt(savedAccountId));
          } else {
            setSelectedAccountId(response.data.accounts[0].id);
          }
        }
      }
    } catch (error) {
      console.error('Failed to fetch email accounts:', error);
    } finally {
      setAccountsLoading(false);
    }
  };

  // Load saved data (excluding passwords)
  useEffect(() => {
    if (isAuthenticated) {
      const savedEmail = localStorage.getItem('emailData');
      const savedCustomization = localStorage.getItem('customization');

      if (savedEmail) {
        setEmailData(JSON.parse(savedEmail));
      }
      if (savedCustomization) {
        setCustomization(JSON.parse(savedCustomization));
      }

      // Fetch email accounts
      fetchEmailAccounts();
    }
  }, [isAuthenticated]);

  // Save selected account to localStorage
  useEffect(() => {
    if (selectedAccountId) {
      localStorage.setItem('selectedAccountId', selectedAccountId.toString());
    }
  }, [selectedAccountId]);

  // Save to localStorage (excluding password)
  useEffect(() => {
    if (isAuthenticated) {
      localStorage.setItem('emailData', JSON.stringify(emailData));
    }
  }, [emailData, isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      localStorage.setItem('customization', JSON.stringify(customization));
    }
  }, [customization, isAuthenticated]);

  // Auth handlers
  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    try {
      const response = await axios.post(`${API_BASE}/api/auth/login`, {
        email: authForm.email,
        password: authForm.password
      });

      sessionStorage.setItem('authToken', response.data.token);
      sessionStorage.setItem('user', JSON.stringify(response.data.user));
      setIsAuthenticated(true);
      setUser(response.data.user);
      setAuthForm({ email: '', password: '', name: '' });
      toast.success('Login successful!');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Login failed');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    try {
      const response = await axios.post(`${API_BASE}/api/auth/register`, {
        email: authForm.email,
        password: authForm.password,
        name: authForm.name
      });

      sessionStorage.setItem('authToken', response.data.token);
      sessionStorage.setItem('user', JSON.stringify(response.data.user));
      setIsAuthenticated(true);
      setUser(response.data.user);
      setAuthForm({ email: '', password: '', name: '' });
      toast.success('Registration successful!');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Registration failed');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('user');
    setIsAuthenticated(false);
    setUser(null);
    // Clear sensitive data
    setSelectedAccountId(null);
    setEmailAccounts([]);
    toast.success('Logged out successfully');
  };

  const handleInputChange = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setEmailData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setEmailData(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleCustomizationChange = (field, value) => {
    if (field === 'logoUrl' && value) {
      value = convertGoogleDriveUrl(value);
    }
    setCustomization(prev => ({ ...prev, [field]: value }));
  };

  const convertGoogleDriveUrl = (url) => {
    if (url.includes('drive.google.com/file/d/')) {
      const fileIdMatch = url.match(/\/d\/([a-zA-Z0-9-_]+)/);
      if (fileIdMatch) {
        const fileId = fileIdMatch[1];
        toast.success('Google Drive URL automatically converted!');
        return `https://drive.google.com/uc?id=${fileId}`;
      }
    }
    if (url && !url.includes('http') && url.length > 20 && /^[a-zA-Z0-9-_]+$/.test(url)) {
      toast.success('Google Drive file ID converted to direct URL!');
      return `https://drive.google.com/uc?id=${url}`;
    }
    return url;
  };

  const handleLogoUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file');
      return;
    }

    if (file.size > 500 * 1024) {
      toast.error('Logo size must be less than 500KB');
      return;
    }

    const tempUrl = URL.createObjectURL(file);
    setCustomization(prev => ({
      ...prev,
      logoUrl: tempUrl,
      logoFile: file
    }));
    toast.success('Logo loaded!');

    setTimeout(() => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          const maxSize = 100;
          const ratio = Math.min(maxSize / img.width, maxSize / img.height);
          canvas.width = Math.max(1, img.width * ratio);
          canvas.height = Math.max(1, img.height * ratio);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const emailOptimizedUrl = canvas.toDataURL('image/jpeg', 0.5);
          setCustomization(prev => ({ ...prev, emailLogoUrl: emailOptimizedUrl }));
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    }, 100);
  };

  const clearLogo = () => {
    setCustomization(prev => ({ ...prev, logoUrl: '' }));
    const fileInput = document.getElementById('logoUpload');
    if (fileInput) fileInput.value = '';
    toast.success('Logo removed');
  };

  const generateTrackingUrl = (baseUrl, type, recipientEmail) => {
    if (!emailData.trackingEnabled) return baseUrl;

    const campaignId = emailData.campaignId || Date.now().toString();
    const recipientId = btoa(recipientEmail).replace(/[^a-zA-Z0-9]/g, '').substring(0, 10);

    const params = new URLSearchParams({
      utm_source: 'email',
      utm_medium: 'community_invite',
      utm_campaign: campaignId,
      utm_content: type,
      recipient: recipientId,
      track: `${type}_${recipientId}_${Date.now()}`
    });

    if (type === 'whatsapp') {
      return `${API_BASE}/api/track/whatsapp?${params.toString()}`;
    }
    return `${baseUrl}?${params.toString()}`;
  };

  const generateCampaignId = () => {
    const campaignId = `campaign_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    setEmailData(prev => ({ ...prev, campaignId }));
    toast.success('New campaign ID generated!');
    return campaignId;
  };

  const fetchAnalyticsData = async () => {
    if (!emailData.campaignId) {
      toast.error('No campaign ID found');
      return;
    }

    try {
      const response = await api.get(`/api/track/analytics/${emailData.campaignId}`);
      const data = response.data;

      setTrackingData({
        emailsSent: data.stats.sent || 0,
        emailsOpened: data.stats.opened || 0,
        whatsappClicks: data.stats.whatsappClicks || 0,
        instagramClicks: data.stats.instagramClicks || 0,
        conversionRate: data.stats.openRate || '0%'
      });

      toast.success('Analytics data refreshed!');
    } catch (error) {
      toast.error('Failed to fetch analytics data');
    }
  };

  const fetchSummaryAnalytics = async () => {
    try {
      const response = await api.get('/api/track/summary');
      const data = response.data;

      if (data.totalStats) {
        setTrackingData({
          emailsSent: data.totalStats.totalSent || 0,
          emailsOpened: data.totalStats.totalOpened || 0,
          whatsappClicks: data.totalStats.totalWhatsappClicks || 0,
          instagramClicks: data.totalStats.totalInstagramClicks || 0,
          conversionRate: data.totalStats.totalSent > 0 ?
            `${((data.totalStats.totalOpened / data.totalStats.totalSent) * 100).toFixed(1)}%` : '0%'
        });
      }

      toast.success('Summary analytics loaded!');
    } catch (error) {
      toast.error('Failed to fetch summary analytics');
    }
  };

  const fetchEmailHistory = async () => {
    try {
      const response = await api.get('/api/sent-history');
      const data = response.data;

      setEmailHistory({
        history: data.history || [],
        totalSent: data.totalSent || 0,
        uniqueRecipients: data.uniqueRecipients || 0,
        lastUpdated: data.lastUpdated
      });

      toast.success('Email history loaded!');
    } catch (error) {
      toast.error('Failed to fetch email history');
    }
  };

  const clearEmailHistory = async () => {
    if (!confirm('Are you sure you want to clear all email history?')) {
      return;
    }

    try {
      await api.delete('/api/sent-history');
      setEmailHistory({ history: [], totalSent: 0, uniqueRecipients: 0, lastUpdated: null });
      toast.success('Email history cleared!');
    } catch (error) {
      toast.error('Failed to clear email history');
    }
  };

  const handleBulkEmailUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const fileExtension = file.name.split('.').pop().toLowerCase();
    setBulkEmails(prev => ({ ...prev, fileName: file.name }));

    if (fileExtension === 'xlsx' || fileExtension === 'xls') {
      handleExcelFile(file);
    } else if (fileExtension === 'txt') {
      handleTextFile(file);
    } else {
      toast.error('Unsupported file format. Please use Excel or Text files.');
    }
  };

  const handleExcelFile = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        const columnIndex = bulkEmails.selectedColumn.charCodeAt(0) - 65;
        const emails = [];

        for (let i = 1; i < jsonData.length; i++) {
          const cellValue = jsonData[i][columnIndex];
          if (cellValue && typeof cellValue === 'string' && cellValue.includes('@')) {
            emails.push(cellValue.trim());
          }
        }

        setBulkEmails(prev => ({ ...prev, emails }));
        toast.success(`Found ${emails.length} email addresses!`);
      } catch (error) {
        toast.error('Error reading Excel file');
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleTextFile = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target.result;
        const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
        const emails = text.match(emailRegex) || [];
        const uniqueEmails = [...new Set(emails)];

        setBulkEmails(prev => ({ ...prev, emails: uniqueEmails }));
        toast.success(`Found ${uniqueEmails.length} email addresses!`);
      } catch (error) {
        toast.error('Error reading text file');
      }
    };
    reader.readAsText(file);
  };

  const loadBulkEmails = () => {
    if (bulkEmails.emails.length === 0) {
      toast.error('No emails found. Please upload a file first.');
      return;
    }

    setEmailData(prev => ({ ...prev, to: bulkEmails.emails.join(', ') }));
    setActiveTab('compose');
    toast.success(`Loaded ${bulkEmails.emails.length} email addresses!`);
  };

  const parseEmailList = (emailString) => {
    if (!emailString) return [];
    return emailString
      .split(/[,;\n\r]+/)
      .map(email => email.trim())
      .filter(email => email.length > 0);
  };

  const testAccountConnection = async () => {
    if (!selectedAccountId) {
      toast.error('Please select an email account');
      return;
    }

    setIsLoading(true);
    try {
      const response = await api.post('/api/test-account', { accountId: selectedAccountId });
      toast.success(response.data.message || 'Connection successful!');
    } catch (error) {
      toast.error(error.response?.data?.details || 'Connection failed');
    } finally {
      setIsLoading(false);
    }
  };

  const previewEmail = async () => {
    if (!emailData.html || !emailData.subject) {
      toast.error('Please fill in subject and HTML content');
      return;
    }

    try {
      const response = await api.post('/api/preview-email', {
        html: emailData.html,
        subject: emailData.subject,
        from: emailData.from,
        to: parseEmailList(emailData.to)
      }, { responseType: 'blob', timeout: 30000 });

      const blob = new Blob([response.data], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      setPreviewUrl(url);
      setActiveTab('preview');
      toast.success('Preview generated!');
    } catch (error) {
      toast.error('Failed to generate preview');
    }
  };

  const sendEmail = async () => {
    if (!emailData.subject || !emailData.html) {
      toast.error('Please fill in subject and email content');
      return;
    }

    if (!selectedAccountId) {
      toast.error('Please select an email account in Settings');
      setActiveTab('settings');
      return;
    }

    const validRecipients = parseEmailList(emailData.to);
    if (validRecipients.length === 0) {
      toast.error('Please add at least one recipient');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const invalidEmails = validRecipients.filter(email => !emailRegex.test(email));
    if (invalidEmails.length > 0) {
      toast.error(`Invalid email addresses: ${invalidEmails.join(', ')}`);
      return;
    }

    // Get selected account info
    const selectedAccount = emailAccounts.find(a => a.id === selectedAccountId);

    setIsLoading(true);
    try {
      const response = await api.post('/api/send-email', {
        accountId: selectedAccountId,
        senderName: emailData.senderName,
        to: validRecipients,
        subject: emailData.subject,
        html: emailData.html,
        campaignId: emailData.campaignId || 'campaign-' + Date.now(),
        trackingEnabled: emailData.trackingEnabled,
        preventDuplicates: emailData.preventDuplicates
      });

      toast.success(`Email sent to ${response.data.recipients} recipient(s) from ${selectedAccount?.email}!`);
    } catch (error) {
      toast.error(error.response?.data?.details || error.response?.data?.error || 'Failed to send email');
    } finally {
      setIsLoading(false);
    }
  };

  const applyTemplate = (template) => {
    try {
      let customizedHtml = template.html;

      if (emailData.trackingEnabled) {
        const trackingPixel = `<img src="${API_BASE}/api/track/open?campaign=${emailData.campaignId}&recipient={{RECIPIENT_ID}}" width="1" height="1" style="display:none;" alt="" />`;
        customizedHtml = customizedHtml.replace('</body>', trackingPixel + '</body>');
      }

      customizedHtml = customizedHtml.replace(
        /font-family: Arial, sans-serif/g,
        `font-family: ${customization.font}`
      );

      const logoToUse = customization.emailLogoUrl || customization.logoUrl || 'https://drive.google.com/uc?id=1TIVS1eyGtPxq9yMGLxjnn5vP7KQqMhjr';
      if (logoToUse) {
        let logoWidth;
        if (customization.logoSize === 'custom') {
          logoWidth = customization.customLogoSize || '160';
        } else {
          const sizeMap = { 'tiny': '60', 'xsmall': '80', 'small': '100', 'medium': '120', 'large': '150' };
          logoWidth = sizeMap[customization.logoSize] || '100';
        }

        customizedHtml = customizedHtml.replace(
          /<!-- <img src="YOUR_LOGO_URL_HERE"[^>]*> -->/g,
          `<img src="${logoToUse}" alt="Logo" style="max-width: ${logoWidth}px; height: auto; border-radius: 4px; display: block; margin: 0 auto;"/>`
        );

        customizedHtml = customizedHtml.replace(
          /<div style="margin-bottom: 20px;">\s*<!-- Logo placeholder -->\s*<\/div>/g,
          `<div style="margin-bottom: 20px;"><img src="${logoToUse}" alt="Logo" style="max-width: ${logoWidth}px; height: auto; border-radius: 4px; display: block; margin: 0 auto;"/></div>`
        );
      }

      setEmailData(prev => ({
        ...prev,
        subject: template.subject,
        html: customizedHtml
      }));
      setActiveTab('compose');
      toast.success('Template applied!');
    } catch (error) {
      toast.error('Error applying template');
    }
  };

  // Auth screen
  if (!isAuthenticated) {
    return (
      <div className="app">
        <Toaster position="top-right" />
        <div className="auth-container">
          <div className="auth-box">
            <div className="auth-header">
              <Mail className="auth-logo" size={48} />
              <h1>Modern Email Sender</h1>
              <p>Secure email marketing platform</p>
            </div>

            <div className="auth-tabs">
              <button
                className={`auth-tab ${authMode === 'login' ? 'active' : ''}`}
                onClick={() => setAuthMode('login')}
              >
                <LogIn size={16} /> Login
              </button>
              <button
                className={`auth-tab ${authMode === 'register' ? 'active' : ''}`}
                onClick={() => setAuthMode('register')}
              >
                <UserPlus size={16} /> Register
              </button>
            </div>

            <form onSubmit={authMode === 'login' ? handleLogin : handleRegister} className="auth-form">
              {authMode === 'register' && (
                <div className="form-group">
                  <label>Name</label>
                  <input
                    type="text"
                    placeholder="Your name"
                    value={authForm.name}
                    onChange={(e) => setAuthForm(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>
              )}

              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  placeholder="your@email.com"
                  value={authForm.email}
                  onChange={(e) => setAuthForm(prev => ({ ...prev, email: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label>Password *</label>
                <input
                  type="password"
                  placeholder={authMode === 'register' ? 'Min 8 characters' : 'Your password'}
                  value={authForm.password}
                  onChange={(e) => setAuthForm(prev => ({ ...prev, password: e.target.value }))}
                  required
                  minLength={authMode === 'register' ? 8 : 1}
                />
              </div>

              <button type="submit" className="auth-submit" disabled={authLoading}>
                {authLoading ? 'Please wait...' : (authMode === 'login' ? 'Login' : 'Register')}
              </button>
            </form>

            <div className="auth-note">
              <Shield size={14} />
              <span>Your credentials are securely handled. Passwords are never stored in plain text.</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <Toaster position="top-right" />

      <div className="container">
        <header className="header">
          <div className="logo">
            <Mail className="logo-icon" />
            <h1>Modern Email Sender</h1>
          </div>
          <div className="user-menu">
            <span className="user-email">{user?.email}</span>
            <button className="logout-btn" onClick={handleLogout}>
              <LogOut size={16} /> Logout
            </button>
          </div>
        </header>

        <nav className="tabs">
          <button className={`tab ${activeTab === 'compose' ? 'active' : ''}`} onClick={() => setActiveTab('compose')}>
            <Type size={20} /> Compose
          </button>
          <button className={`tab ${activeTab === 'bulk' ? 'active' : ''}`} onClick={() => setActiveTab('bulk')}>
            <Upload size={20} /> Bulk Import
          </button>
          <button className={`tab ${activeTab === 'templates' ? 'active' : ''}`} onClick={() => setActiveTab('templates')}>
            <Mail size={20} /> Templates
          </button>
          <button className={`tab ${activeTab === 'preview' ? 'active' : ''}`} onClick={() => setActiveTab('preview')}>
            <Eye size={20} /> Preview
          </button>
          <button className={`tab ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => setActiveTab('settings')}>
            <Settings size={20} /> Email Account
          </button>
          <button className={`tab ${activeTab === 'analytics' ? 'active' : ''}`} onClick={() => setActiveTab('analytics')}>
            Campaign Analytics
          </button>
          <button className={`tab ${activeTab === 'history' ? 'active' : ''}`} onClick={() => setActiveTab('history')}>
            Email History
          </button>
        </nav>

        <main className="content">
          {activeTab === 'bulk' && (
            <div className="bulk-tab">
              <div className="form-section">
                <h2>Bulk Email Import</h2>
                <p className="settings-description">
                  Upload Excel files or text files to import multiple recipients at once.
                </p>

                <div className="bulk-upload-section">
                  <div className="upload-method">
                    <h3>Upload Email List File</h3>
                    <div className="file-upload-container">
                      <input
                        type="file"
                        id="bulkEmailUpload"
                        accept=".xlsx,.xls,.txt,.csv"
                        onChange={handleBulkEmailUpload}
                        style={{ display: 'none' }}
                      />
                      <button
                        type="button"
                        onClick={() => document.getElementById('bulkEmailUpload').click()}
                        className="upload-btn"
                      >
                        <FileText size={16} /> Choose File
                      </button>
                      {bulkEmails.fileName && (
                        <span style={{ marginLeft: '15px', color: '#28a745', fontWeight: 'bold' }}>
                          {bulkEmails.fileName}
                        </span>
                      )}
                    </div>
                  </div>

                  {bulkEmails.fileName && bulkEmails.fileName.includes('.xls') && (
                    <div className="column-selection" style={{ marginTop: '20px' }}>
                      <h4>Excel Column Selection</h4>
                      <div className="form-group">
                        <label>Select column containing email addresses:</label>
                        <select
                          value={bulkEmails.selectedColumn}
                          onChange={(e) => setBulkEmails(prev => ({ ...prev, selectedColumn: e.target.value }))}
                          style={{ width: '200px', padding: '8px 12px', border: '2px solid #e9ecef', borderRadius: '6px' }}
                        >
                          {['A', 'B', 'C', 'D', 'E', 'F'].map(col => (
                            <option key={col} value={col}>Column {col}</option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => handleExcelFile(document.getElementById('bulkEmailUpload').files[0])}
                          className="btn-test"
                          style={{ marginLeft: '10px', padding: '8px 16px' }}
                        >
                          Re-extract Emails
                        </button>
                      </div>
                    </div>
                  )}

                  {bulkEmails.emails.length > 0 && (
                    <div className="email-preview-section" style={{ marginTop: '25px' }}>
                      <h4>Found {bulkEmails.emails.length} Email Addresses</h4>
                      <div className="email-list" style={{
                        maxHeight: '200px', overflowY: 'auto', background: '#f8f9fa',
                        padding: '15px', borderRadius: '8px', border: '1px solid #dee2e6'
                      }}>
                        {bulkEmails.emails.slice(0, 10).map((email, index) => (
                          <div key={index} style={{ padding: '2px 0', fontSize: '14px' }}>
                            {index + 1}. {email}
                          </div>
                        ))}
                        {bulkEmails.emails.length > 10 && (
                          <div style={{ fontStyle: 'italic', color: '#6c757d', marginTop: '10px' }}>
                            ... and {bulkEmails.emails.length - 10} more emails
                          </div>
                        )}
                      </div>

                      <div style={{ textAlign: 'center', marginTop: '20px' }}>
                        <button type="button" onClick={loadBulkEmails} className="btn-send" style={{ fontSize: '16px', padding: '15px 30px' }}>
                          <Users size={20} /> Load {bulkEmails.emails.length} Recipients
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'compose' && (
            <div className="compose-tab">
              <div className="form-section">
                <h2>Email Configuration</h2>

                {/* Show selected email account */}
                {selectedAccountId ? (
                  <div style={{ backgroundColor: '#e3f2fd', padding: '12px 15px', borderRadius: '8px', marginBottom: '20px', border: '1px solid #2196f3', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <strong style={{ color: '#1565c0' }}>Sending from:</strong>
                      <span style={{ color: '#1565c0', marginLeft: '10px' }}>
                        {emailAccounts.find(a => a.id === selectedAccountId)?.name} ({emailAccounts.find(a => a.id === selectedAccountId)?.email})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('settings')}
                      style={{ padding: '5px 10px', fontSize: '12px', backgroundColor: '#1565c0', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                    >
                      Change
                    </button>
                  </div>
                ) : (
                  <div style={{ backgroundColor: '#fff3cd', padding: '12px 15px', borderRadius: '8px', marginBottom: '20px', border: '1px solid #ffc107' }}>
                    <strong style={{ color: '#856404' }}>No email account selected.</strong>
                    <button
                      type="button"
                      onClick={() => setActiveTab('settings')}
                      style={{ marginLeft: '10px', padding: '5px 15px', fontSize: '12px', backgroundColor: '#ffc107', color: '#000', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                    >
                      Select Account
                    </button>
                  </div>
                )}

                <div className="form-group">
                  <label><User size={16} /> Sender Name (Optional - shown to recipients)</label>
                  <input
                    type="text"
                    placeholder="e.g., Your Brand"
                    value={emailData.senderName}
                    onChange={(e) => handleInputChange('senderName', e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label><Users size={16} /> Recipients * (comma-separated)</label>
                  <textarea
                    placeholder="Enter email addresses separated by commas, semicolons, or new lines"
                    value={emailData.to}
                    onChange={(e) => handleInputChange('to', e.target.value)}
                    rows="4"
                    style={{ width: '100%', padding: '12px', border: '2px solid #e9ecef', borderRadius: '6px', fontFamily: 'monospace', fontSize: '14px' }}
                    required
                  />
                  <small style={{ color: '#6c757d', fontSize: '12px', marginTop: '5px', display: 'block' }}>
                    {emailData.to && <span style={{ color: '#28a745', fontWeight: 'bold' }}>
                      Found {parseEmailList(emailData.to).length} email address(es)
                    </span>}
                  </small>
                </div>

                <div className="form-group">
                  <label>Subject *</label>
                  <input
                    type="text"
                    placeholder="Email subject"
                    value={emailData.subject}
                    onChange={(e) => handleInputChange('subject', e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>HTML Content *</label>
                  <textarea
                    placeholder="Enter your HTML email content here..."
                    value={emailData.html}
                    onChange={(e) => handleInputChange('html', e.target.value)}
                    rows="15"
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <input
                        type="checkbox"
                        checked={emailData.trackingEnabled}
                        onChange={(e) => handleInputChange('trackingEnabled', e.target.checked)}
                        style={{ transform: 'scale(1.2)' }}
                      />
                      Enable Campaign Tracking
                    </label>
                  </div>
                  <div className="form-group">
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <input
                        type="checkbox"
                        checked={emailData.preventDuplicates}
                        onChange={(e) => handleInputChange('preventDuplicates', e.target.checked)}
                        style={{ transform: 'scale(1.2)' }}
                      />
                      Prevent Duplicate Emails
                    </label>
                  </div>
                  <div className="form-group">
                    <label>Campaign ID</label>
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <input
                        type="text"
                        placeholder="Auto-generated campaign ID"
                        value={emailData.campaignId}
                        onChange={(e) => handleInputChange('campaignId', e.target.value)}
                        style={{ flex: 1 }}
                      />
                      <button type="button" onClick={generateCampaignId} className="btn-test">
                        Generate New
                      </button>
                    </div>
                  </div>
                </div>

                <div className="form-actions">
                  <button type="button" className="btn-preview" onClick={previewEmail}>
                    <Eye size={20} /> Preview Email
                  </button>
                  <button type="button" className="btn-send" onClick={sendEmail} disabled={isLoading}>
                    <Send size={20} /> {isLoading ? 'Sending...' : 'Send Email'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'templates' && (
            <div className="templates-tab">
              <div className="customization-section">
                <h2>Template Customization</h2>

                <div className="form-row">
                  <div className="form-group">
                    <label>Font Family</label>
                    <select
                      value={customization.font}
                      onChange={(e) => handleCustomizationChange('font', e.target.value)}
                      style={{ width: '100%', padding: '12px 16px', border: '2px solid #e9ecef', borderRadius: '8px', fontSize: '16px' }}
                    >
                      <option value="Georgia, serif">Georgia (Classic)</option>
                      <option value="Arial, sans-serif">Arial (Modern)</option>
                      <option value="'Times New Roman', serif">Times New Roman</option>
                      <option value="'Trebuchet MS', sans-serif">Trebuchet MS</option>
                      <option value="'Palatino', serif">Palatino</option>
                      <option value="'Verdana', sans-serif">Verdana</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Logo Size</label>
                    <select
                      value={customization.logoSize}
                      onChange={(e) => handleCustomizationChange('logoSize', e.target.value)}
                      style={{ width: '100%', padding: '12px 16px', border: '2px solid #e9ecef', borderRadius: '8px', fontSize: '16px' }}
                    >
                      <option value="tiny">Tiny (60px)</option>
                      <option value="xsmall">Extra Small (80px)</option>
                      <option value="small">Small (100px)</option>
                      <option value="medium">Medium (120px)</option>
                      <option value="large">Large (150px)</option>
                      <option value="custom">Custom Size</option>
                    </select>

                    {customization.logoSize === 'custom' && (
                      <div style={{ marginTop: '15px' }}>
                        <label>Custom Logo Width (pixels):</label>
                        <input
                          type="number"
                          placeholder="e.g., 100"
                          value={customization.customLogoSize}
                          onChange={(e) => handleCustomizationChange('customLogoSize', e.target.value)}
                          min="40"
                          max="200"
                          style={{ padding: '10px 12px', border: '2px solid #007bff', borderRadius: '6px', fontSize: '16px' }}
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Company Logo</label>
                    <div className="logo-upload-section">
                      <div className="upload-method">
                        <h4>Upload from Computer</h4>
                        <div className="file-upload-container">
                          <label htmlFor="logoUpload" className="upload-btn" style={{ cursor: 'pointer', display: 'inline-block' }}>
                            Choose Image File
                            <input
                              type="file"
                              id="logoUpload"
                              accept="image/*"
                              onChange={handleLogoUpload}
                              style={{ display: 'none' }}
                            />
                          </label>
                          {customization.logoUrl && (
                            <button type="button" onClick={clearLogo} className="clear-btn" style={{ marginLeft: '10px' }}>
                              Remove Logo
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="upload-method" style={{ marginTop: '20px' }}>
                        <h4>Image URL (Recommended for Mobile)</h4>
                        <input
                          type="url"
                          placeholder="https://example.com/logo.png"
                          value={customization.logoUrl.startsWith('data:') ? '' : customization.logoUrl}
                          onChange={(e) => handleCustomizationChange('logoUrl', e.target.value)}
                          disabled={customization.logoUrl.startsWith('data:')}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {customization.logoUrl && (
                  <div className="logo-preview" style={{ textAlign: 'center', margin: '20px 0' }}>
                    <h4>Logo Preview:</h4>
                    <img
                      src={customization.logoUrl}
                      alt="Company Logo"
                      style={{
                        maxWidth: (customization.logoSize === 'custom' ? (customization.customLogoSize || '100') :
                          { 'tiny': '60', 'xsmall': '80', 'small': '100', 'medium': '120', 'large': '150' }[customization.logoSize] || '100') + 'px',
                        height: 'auto',
                        border: '2px solid #ddd',
                        borderRadius: '8px',
                        padding: '10px',
                        backgroundColor: 'white'
                      }}
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  </div>
                )}
              </div>

              <EmailTemplates onApplyTemplate={applyTemplate} />
            </div>
          )}

          {activeTab === 'preview' && (
            <div className="preview-tab">
              {previewUrl ? (
                <iframe src={previewUrl} className="preview-frame" title="Email Preview" />
              ) : (
                <div className="preview-empty">
                  <Eye size={48} />
                  <h3>No Preview Available</h3>
                  <p>Compose an email and click "Preview Email" to see how it will look.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="analytics-tab">
              <div className="form-section">
                <h2>Campaign Analytics</h2>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}>
                  <div style={{ backgroundColor: '#e3f2fd', padding: '20px', borderRadius: '12px', textAlign: 'center', border: '2px solid #2196f3' }}>
                    <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#1976d2' }}>{trackingData.emailsSent}</div>
                    <div style={{ color: '#1976d2', fontSize: '14px', fontWeight: 'bold' }}>Emails Sent</div>
                  </div>
                  <div style={{ backgroundColor: '#e8f5e8', padding: '20px', borderRadius: '12px', textAlign: 'center', border: '2px solid #4caf50' }}>
                    <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#388e3c' }}>{trackingData.emailsOpened}</div>
                    <div style={{ color: '#388e3c', fontSize: '14px', fontWeight: 'bold' }}>Emails Opened</div>
                  </div>
                  <div style={{ backgroundColor: '#e8f8e8', padding: '20px', borderRadius: '12px', textAlign: 'center', border: '2px solid #25d366' }}>
                    <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#25d366' }}>{trackingData.whatsappClicks}</div>
                    <div style={{ color: '#25d366', fontSize: '14px', fontWeight: 'bold' }}>WhatsApp Clicks</div>
                  </div>
                  <div style={{ backgroundColor: '#fce4ec', padding: '20px', borderRadius: '12px', textAlign: 'center', border: '2px solid #e91e63' }}>
                    <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#e91e63' }}>{trackingData.instagramClicks}</div>
                    <div style={{ color: '#e91e63', fontSize: '14px', fontWeight: 'bold' }}>Instagram Clicks</div>
                  </div>
                </div>

                <div style={{ backgroundColor: '#f8f9fa', padding: '25px', borderRadius: '12px' }}>
                  <h3>Campaign Management</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div>
                      <label>Current Campaign ID:</label>
                      <input
                        type="text"
                        value={emailData.campaignId || 'No campaign selected'}
                        readOnly
                        style={{ width: '100%', padding: '10px', backgroundColor: '#fff', border: '1px solid #ddd', borderRadius: '4px' }}
                      />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'end', gap: '10px' }}>
                      <button onClick={fetchAnalyticsData} className="btn-test">Refresh Data</button>
                      <button onClick={fetchSummaryAnalytics} className="btn-test">Load Summary</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="history-tab">
              <div className="form-section">
                <h2>Email History</h2>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <div>
                    <span style={{ fontWeight: 'bold' }}>Total Sent: {emailHistory.totalSent}</span>
                    <span style={{ marginLeft: '20px' }}>Unique Recipients: {emailHistory.uniqueRecipients}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={fetchEmailHistory} className="btn-test">Refresh</button>
                    <button onClick={clearEmailHistory} className="btn-test" style={{ backgroundColor: '#dc3545', color: 'white' }}>Clear History</button>
                  </div>
                </div>

                <div style={{ maxHeight: '400px', overflowY: 'auto', border: '1px solid #dee2e6', borderRadius: '8px' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead style={{ backgroundColor: '#f8f9fa', position: 'sticky', top: 0 }}>
                      <tr>
                        <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #dee2e6' }}>Email</th>
                        <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #dee2e6' }}>Subject</th>
                        <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #dee2e6' }}>Campaign</th>
                        <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #dee2e6' }}>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {emailHistory.history.slice(0, 100).map((item, index) => (
                        <tr key={index} style={{ borderBottom: '1px solid #dee2e6' }}>
                          <td style={{ padding: '10px' }}>{item.email}</td>
                          <td style={{ padding: '10px' }}>{item.subject}</td>
                          <td style={{ padding: '10px' }}>{item.campaignId}</td>
                          <td style={{ padding: '10px' }}>{item.date} {item.time}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {emailHistory.history.length === 0 && (
                    <div style={{ padding: '40px', textAlign: 'center', color: '#6c757d' }}>
                      No email history found. Click "Refresh" to load.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="settings-tab">
              <div className="form-section">
                <h2>Email Account Settings</h2>
                <p className="settings-description">
                  Select which email account to use for sending emails. Accounts are configured in the server's .env file.
                </p>

                <div style={{ backgroundColor: '#d4edda', padding: '15px', borderRadius: '8px', marginBottom: '20px', border: '1px solid #28a745' }}>
                  <strong style={{ color: '#155724' }}>Secure Configuration:</strong>
                  <span style={{ color: '#155724' }}> Email credentials are stored securely on the server. No passwords are exposed to the browser.</span>
                </div>

                <div className="form-group">
                  <label><Mail size={16} /> Select Email Account *</label>
                  {accountsLoading ? (
                    <div style={{ padding: '12px', backgroundColor: '#f8f9fa', borderRadius: '8px', color: '#6c757d' }}>
                      Loading email accounts...
                    </div>
                  ) : emailAccounts.length === 0 ? (
                    <div style={{ padding: '15px', backgroundColor: '#fff3cd', borderRadius: '8px', border: '1px solid #ffc107' }}>
                      <strong>No email accounts configured.</strong>
                      <p style={{ margin: '10px 0 0 0', fontSize: '14px' }}>
                        Add email accounts in the server's <code>.env</code> file:
                      </p>
                      <pre style={{ backgroundColor: '#f8f9fa', padding: '10px', borderRadius: '4px', marginTop: '10px', fontSize: '12px', overflow: 'auto' }}>
{`EMAIL_1_NAME=My Account
EMAIL_1_ADDRESS=email@gmail.com
EMAIL_1_PASSWORD=your-app-password

EMAIL_2_NAME=Second Account
EMAIL_2_ADDRESS=another@gmail.com
EMAIL_2_PASSWORD=another-app-password`}
                      </pre>
                    </div>
                  ) : (
                    <select
                      value={selectedAccountId || ''}
                      onChange={(e) => setSelectedAccountId(parseInt(e.target.value))}
                      style={{
                        width: '100%',
                        padding: '14px 16px',
                        border: '2px solid #e9ecef',
                        borderRadius: '8px',
                        fontSize: '16px',
                        backgroundColor: 'white',
                        cursor: 'pointer'
                      }}
                    >
                      <option value="">-- Select Email Account --</option>
                      {emailAccounts.map(account => (
                        <option key={account.id} value={account.id}>
                          {account.name} ({account.email})
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {selectedAccountId && (
                  <div style={{ backgroundColor: '#e3f2fd', padding: '15px', borderRadius: '8px', marginBottom: '20px', border: '1px solid #2196f3' }}>
                    <strong style={{ color: '#1565c0' }}>Selected Account:</strong>
                    <span style={{ color: '#1565c0', marginLeft: '10px' }}>
                      {emailAccounts.find(a => a.id === selectedAccountId)?.name} - {emailAccounts.find(a => a.id === selectedAccountId)?.email}
                    </span>
                  </div>
                )}

                <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                  <button
                    type="button"
                    className="btn-test"
                    onClick={testAccountConnection}
                    disabled={isLoading || !selectedAccountId}
                  >
                    {isLoading ? 'Testing...' : 'Test Connection'}
                  </button>
                  <button
                    type="button"
                    className="btn-test"
                    onClick={fetchEmailAccounts}
                    disabled={accountsLoading}
                    style={{ backgroundColor: '#6c757d' }}
                  >
                    {accountsLoading ? 'Loading...' : 'Refresh Accounts'}
                  </button>
                </div>

                <div className="smtp-help" style={{ marginTop: '30px' }}>
                  <h3>How to Add Email Accounts:</h3>
                  <ol>
                    <li>Open the server's <code>.env</code> file</li>
                    <li>Add email accounts using this format:
                      <pre style={{ backgroundColor: '#f8f9fa', padding: '10px', borderRadius: '4px', marginTop: '5px', fontSize: '12px' }}>
{`EMAIL_1_NAME=Account Name
EMAIL_1_ADDRESS=email@gmail.com
EMAIL_1_PASSWORD=app-password`}
                      </pre>
                    </li>
                    <li>For Gmail, use an App Password (not your regular password)</li>
                    <li>Restart the server after adding new accounts</li>
                    <li>Click "Refresh Accounts" to load new accounts</li>
                  </ol>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
