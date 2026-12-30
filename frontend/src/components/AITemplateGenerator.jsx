import React, { useState } from 'react';
import { Sparkles, Loader, Copy, Eye, RefreshCw, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000';

const AITemplateGenerator = ({ onApplyTemplate, onClose }) => {
  const [brandInfo, setBrandInfo] = useState({
    brandName: 'Your Brand',
    tagline: 'Premium Ethnic Wear',
    industry: 'Fashion - Ethnic Wear',
    targetAudience: 'your target customers (age, interests, location)',
    websiteUrl: 'https://example.com',
    primaryColor: '#1a1a2e',
    accentColor: '#C9A050',
    tone: 'elegant',
    campaignType: 'promotional',
    offer: 'Upto 15% Off on Festive Collection',
    discountCode: 'WELCOME10',
    products: 'Product A, Product B',
    uniqueSellingPoints: 'COD Available, Free Shipping, Easy Exchange, 1000+ Happy Customers',
    occasion: 'Festive Season / Wedding Season',
    additionalNotes: ''
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedTemplate, setGeneratedTemplate] = useState(null);
  const [activeStep, setActiveStep] = useState(1);

  const toneOptions = [
    { value: 'elegant', label: 'Elegant & Premium' },
    { value: 'friendly', label: 'Friendly & Warm' },
    { value: 'urgent', label: 'Urgent & Action-Oriented' },
    { value: 'professional', label: 'Professional & Corporate' },
    { value: 'playful', label: 'Playful & Fun' }
  ];

  const campaignTypes = [
    { value: 'promotional', label: 'Promotional Sale' },
    { value: 'newArrivals', label: 'New Arrivals' },
    { value: 'festive', label: 'Festive/Holiday Special' },
    { value: 'welcome', label: 'Welcome Email' },
    { value: 'abandoned', label: 'Abandoned Cart Recovery' },
    { value: 'reEngagement', label: 'Re-engagement Campaign' }
  ];

  const handleInputChange = (field, value) => {
    setBrandInfo(prev => ({ ...prev, [field]: value }));
  };

  const generateTemplate = async () => {
    setIsGenerating(true);

    try {
      const token = sessionStorage.getItem('authToken');
      const response = await axios.post(
        `${API_BASE}/api/generate-template`,
        { brandInfo },
        {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 60000
        }
      );

      if (response.data.success) {
        setGeneratedTemplate(response.data.template);
        setActiveStep(3);
        toast.success('Template generated successfully!');
      } else {
        throw new Error(response.data.error || 'Generation failed');
      }
    } catch (error) {
      console.error('Generation error:', error);

      // Fallback: Generate template locally if API fails
      const fallbackTemplate = generateLocalTemplate();
      setGeneratedTemplate(fallbackTemplate);
      setActiveStep(3);
      toast.success('Template generated using local builder!');
    } finally {
      setIsGenerating(false);
    }
  };

  const generateLocalTemplate = () => {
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

          <!-- Logo Area -->
          <tr>
            <td align="center" bgcolor="#ffffff" style="padding: 20px 15px; background-color: #ffffff;">
              <p style="margin: 0; font-size: 22px; font-weight: bold; font-family: Georgia, serif; color: ${b.primaryColor};">${b.brandName}</p>
              <p style="margin: 5px 0 0 0; font-size: 11px; color: #666; font-family: Verdana, sans-serif;">${b.tagline}</p>
            </td>
          </tr>

          <!-- Gold Line -->
          <tr>
            <td style="padding: 0;"><table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${b.accentColor}" style="height: 2px;"></td></tr></table></td>
          </tr>

          <!-- Banner -->
          <tr>
            <td align="center" bgcolor="${b.primaryColor}" style="padding: 12px 15px; background-color: ${b.primaryColor};">
              <p style="color: ${b.accentColor}; margin: 0; font-size: 11px; font-family: Verdana, sans-serif; letter-spacing: 2px; text-transform: uppercase;">${b.occasion}</p>
            </td>
          </tr>

          <!-- Hero Section -->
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

          <!-- Message -->
          <tr>
            <td style="padding: 20px 20px; background-color: #ffffff;">
              <p style="color: #333; margin: 0 0 10px 0; font-size: 14px; font-family: Georgia, serif;">${greeting}</p>
              <p style="color: #666; margin: 0; font-size: 12px; line-height: 1.7; font-family: Verdana, sans-serif;">${message}</p>
            </td>
          </tr>

          <!-- Products Section -->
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

          <!-- Trust Features -->
          <tr>
            <td style="padding: 10px 15px 15px 15px; background-color: #ffffff;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                ${b.uniqueSellingPoints.split(',').slice(0, 4).map((usp, i) => i % 2 === 0 ? `
                <tr>
                  <td width="50%" style="padding: 4px;">
                    <table cellpadding="0" cellspacing="0" border="0" style="background-color: #F8F8F8; border-radius: 4px; width: 100%;">
                      <tr><td style="padding: 10px 8px; text-align: center;">
                        <span style="color: ${b.primaryColor}; font-size: 10px; font-family: Verdana, sans-serif;">${usp.trim()}</span>
                      </td></tr>
                    </table>
                  </td>
                  ${b.uniqueSellingPoints.split(',')[i + 1] ? `
                  <td width="50%" style="padding: 4px;">
                    <table cellpadding="0" cellspacing="0" border="0" style="background-color: #F8F8F8; border-radius: 4px; width: 100%;">
                      <tr><td style="padding: 10px 8px; text-align: center;">
                        <span style="color: ${b.primaryColor}; font-size: 10px; font-family: Verdana, sans-serif;">${b.uniqueSellingPoints.split(',')[i + 1].trim()}</span>
                      </td></tr>
                    </table>
                  </td>
                  ` : '<td width="50%"></td>'}
                </tr>
                ` : '').filter(Boolean).join('')}
              </table>
            </td>
          </tr>

          <!-- CTA Button -->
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

          <!-- Footer -->
          <tr>
            <td bgcolor="${b.primaryColor}" style="padding: 20px 15px; background-color: ${b.primaryColor}; text-align: center;">
              <p style="color: ${b.accentColor}; margin: 0; font-size: 12px; font-weight: bold; font-family: Georgia, serif;">${b.brandName}</p>
              <p style="color: #888; margin: 5px 0 0 0; font-size: 10px; font-family: Verdana, sans-serif;">${b.tagline}</p>
              <p style="color: #666; margin: 10px 0 0 0; font-size: 9px; font-family: Verdana, sans-serif;">
                <a href="${b.websiteUrl}" style="color: ${b.accentColor}; text-decoration: none;">${b.websiteUrl.replace('https://', '')}</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

    return {
      subject,
      html,
      name: `AI Generated - ${b.campaignType}`,
      description: `Generated template for ${b.brandName} - ${b.campaignType} campaign`
    };
  };

  const handleApply = () => {
    if (generatedTemplate) {
      onApplyTemplate(generatedTemplate);
      onClose();
    }
  };

  const openPreview = () => {
    if (generatedTemplate) {
      const previewWindow = window.open('', '_blank', 'width=450,height=700,scrollbars=yes');
      previewWindow.document.write(generatedTemplate.html);
      previewWindow.document.close();
    }
  };

  const regenerate = () => {
    setGeneratedTemplate(null);
    setActiveStep(2);
  };

  return (
    <div className="ai-generator-overlay">
      <div className="ai-generator-modal">
        <div className="ai-header">
          <div className="ai-title">
            <Sparkles size={24} className="sparkle-icon" />
            <h2>AI Template Generator</h2>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="ai-steps">
          <div className={`step ${activeStep >= 1 ? 'active' : ''}`}>
            <span className="step-number">1</span>
            <span className="step-label">Brand Info</span>
          </div>
          <div className={`step ${activeStep >= 2 ? 'active' : ''}`}>
            <span className="step-number">2</span>
            <span className="step-label">Campaign</span>
          </div>
          <div className={`step ${activeStep >= 3 ? 'active' : ''}`}>
            <span className="step-number">3</span>
            <span className="step-label">Result</span>
          </div>
        </div>

        <div className="ai-content">
          {activeStep === 1 && (
            <div className="step-content">
              <h3>Tell us about your brand</h3>

              <div className="form-row">
                <div className="form-group">
                  <label>Brand Name *</label>
                  <input
                    type="text"
                    value={brandInfo.brandName}
                    onChange={(e) => handleInputChange('brandName', e.target.value)}
                    placeholder="Your brand name"
                  />
                </div>
                <div className="form-group">
                  <label>Tagline</label>
                  <input
                    type="text"
                    value={brandInfo.tagline}
                    onChange={(e) => handleInputChange('tagline', e.target.value)}
                    placeholder="Your brand tagline"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Industry</label>
                  <input
                    type="text"
                    value={brandInfo.industry}
                    onChange={(e) => handleInputChange('industry', e.target.value)}
                    placeholder="e.g., Fashion, Electronics"
                  />
                </div>
                <div className="form-group">
                  <label>Website URL</label>
                  <input
                    type="text"
                    value={brandInfo.websiteUrl}
                    onChange={(e) => handleInputChange('websiteUrl', e.target.value)}
                    placeholder="https://yourwebsite.com"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Target Audience</label>
                <textarea
                  value={brandInfo.targetAudience}
                  onChange={(e) => handleInputChange('targetAudience', e.target.value)}
                  rows={2}
                  placeholder="Describe your target customers..."
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Primary Color</label>
                  <div className="color-input">
                    <input
                      type="color"
                      value={brandInfo.primaryColor}
                      onChange={(e) => handleInputChange('primaryColor', e.target.value)}
                    />
                    <input
                      type="text"
                      value={brandInfo.primaryColor}
                      onChange={(e) => handleInputChange('primaryColor', e.target.value)}
                      placeholder="#1a1a2e"
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Accent Color</label>
                  <div className="color-input">
                    <input
                      type="color"
                      value={brandInfo.accentColor}
                      onChange={(e) => handleInputChange('accentColor', e.target.value)}
                    />
                    <input
                      type="text"
                      value={brandInfo.accentColor}
                      onChange={(e) => handleInputChange('accentColor', e.target.value)}
                      placeholder="#C9A050"
                    />
                  </div>
                </div>
              </div>

              <button className="btn-next" onClick={() => setActiveStep(2)}>
                Next: Campaign Details
              </button>
            </div>
          )}

          {activeStep === 2 && (
            <div className="step-content">
              <h3>Campaign Details</h3>

              <div className="form-row">
                <div className="form-group">
                  <label>Campaign Type</label>
                  <select
                    value={brandInfo.campaignType}
                    onChange={(e) => handleInputChange('campaignType', e.target.value)}
                  >
                    {campaignTypes.map(type => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Email Tone</label>
                  <select
                    value={brandInfo.tone}
                    onChange={(e) => handleInputChange('tone', e.target.value)}
                  >
                    {toneOptions.map(tone => (
                      <option key={tone.value} value={tone.value}>{tone.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Offer / Discount</label>
                  <input
                    type="text"
                    value={brandInfo.offer}
                    onChange={(e) => handleInputChange('offer', e.target.value)}
                    placeholder="e.g., Flat 20% Off, Buy 2 Get 1"
                  />
                </div>
                <div className="form-group">
                  <label>Discount Code</label>
                  <input
                    type="text"
                    value={brandInfo.discountCode}
                    onChange={(e) => handleInputChange('discountCode', e.target.value)}
                    placeholder="e.g., SAVE20"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Products / Categories (comma separated)</label>
                <input
                  type="text"
                  value={brandInfo.products}
                  onChange={(e) => handleInputChange('products', e.target.value)}
                  placeholder="e.g., Product A, Product B"
                />
              </div>

              <div className="form-group">
                <label>Occasion / Season</label>
                <input
                  type="text"
                  value={brandInfo.occasion}
                  onChange={(e) => handleInputChange('occasion', e.target.value)}
                  placeholder="e.g., Diwali Sale, Summer Collection"
                />
              </div>

              <div className="form-group">
                <label>Unique Selling Points (comma separated)</label>
                <input
                  type="text"
                  value={brandInfo.uniqueSellingPoints}
                  onChange={(e) => handleInputChange('uniqueSellingPoints', e.target.value)}
                  placeholder="e.g., Free Shipping, COD Available"
                />
              </div>

              <div className="form-group">
                <label>Additional Notes (optional)</label>
                <textarea
                  value={brandInfo.additionalNotes}
                  onChange={(e) => handleInputChange('additionalNotes', e.target.value)}
                  rows={2}
                  placeholder="Any specific requirements..."
                />
              </div>

              <div className="btn-row">
                <button className="btn-back" onClick={() => setActiveStep(1)}>
                  Back
                </button>
                <button
                  className="btn-generate"
                  onClick={generateTemplate}
                  disabled={isGenerating}
                >
                  {isGenerating ? (
                    <>
                      <Loader size={16} className="spin" /> Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles size={16} /> Generate Template
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {activeStep === 3 && generatedTemplate && (
            <div className="step-content result-step">
              <h3>Your Template is Ready!</h3>

              <div className="result-preview">
                <div className="preview-header">
                  <strong>Subject:</strong> {generatedTemplate.subject}
                </div>
                <div className="preview-frame-container">
                  <iframe
                    srcDoc={generatedTemplate.html}
                    title="Template Preview"
                    className="preview-frame-small"
                  />
                </div>
              </div>

              <div className="result-actions">
                <button className="btn-secondary" onClick={openPreview}>
                  <Eye size={16} /> Full Preview
                </button>
                <button className="btn-secondary" onClick={regenerate}>
                  <RefreshCw size={16} /> Regenerate
                </button>
                <button className="btn-primary" onClick={handleApply}>
                  <Copy size={16} /> Use Template
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AITemplateGenerator;
