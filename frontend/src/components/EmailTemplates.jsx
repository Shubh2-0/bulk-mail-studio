import React, { useState } from 'react';
import { Eye, Edit, Sparkles, Shirt, Gift, Calendar, Users } from 'lucide-react';
import TemplateEditor from './TemplateEditor';
import AITemplateGenerator from './AITemplateGenerator';

// Polished product-showcase template
const showcaseTemplate = {
  id: 'festive-showcase',
  name: 'Festive Sale (Product Showcase)',
  description: 'Professional promotional template with navy blue & gold theme. Mobile-friendly, dark mode compatible.',
  icon: <Shirt size={24} />,
  subject: 'Exclusive Festive Sale - Up to 15% Off | Your Brand',
  html: `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light only">
  <meta name="supported-color-schemes" content="light only">
</head>
<body style="margin: 0; padding: 0; background-color: #1a1a2e;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#1a1a2e" style="background-color: #1a1a2e;">
    <tr>
      <td align="center" style="padding: 10px 15px 5px 15px;">
        <p style="color: #888; margin: 0; font-size: 10px; font-family: Verdana, sans-serif;">
          Email not displaying correctly? <a href="https://example.com" style="color: #C9A050; text-decoration: underline;">View in browser</a>
        </p>
      </td>
    </tr>
    <tr>
      <td align="center" style="padding: 15px 15px 30px 15px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="width: 100%; max-width: 400px; background-color: #ffffff; border-radius: 10px; overflow: hidden;">
          <tr>
            <td align="center" bgcolor="#ffffff" style="padding: 5px 15px; background-color: #ffffff;">
              <img src="https://placehold.co/140x140?text=Logo-or-Image" alt="Your Brand" width="140" style="max-width: 140px; height: auto; display: block;">
            </td>
          </tr>
          <tr>
            <td style="padding: 0;"><table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="#C9A050" style="height: 2px;"></td></tr></table></td>
          </tr>
          <tr>
            <td align="center" bgcolor="#1a1a2e" style="padding: 10px 10px; background-color: #1a1a2e;">
              <p style="color: #C9A050; margin: 0; font-size: 10px; font-family: Verdana, sans-serif; letter-spacing: 2px;">EXCLUSIVE FESTIVE COLLECTION</p>
            </td>
          </tr>
          <tr>
            <td align="center" bgcolor="#FAFAFA" style="padding: 15px 15px; background-color: #FAFAFA;">
              <p style="color: #1a1a2e; margin: 0; font-size: 9px; text-transform: uppercase; letter-spacing: 2px; font-family: Verdana, sans-serif;">Wedding & Festive Season</p>
              <p style="color: #1a1a2e; margin: 8px 0 0 0; font-size: 18px; font-weight: normal; font-family: Georgia, serif;">Premium Ethnic Wear</p>
              <table cellpadding="0" cellspacing="0" border="0" style="margin: 10px 0;">
                <tr>
                  <td style="padding: 8px 16px; background-color: #1a1a2e; border-radius: 4px;">
                    <p style="color: #C9A050; margin: 0; font-size: 14px; font-weight: bold; font-family: Georgia, serif;">Upto 15% Off</p>
                  </td>
                </tr>
              </table>
              <p style="color: #666; margin: 0; font-size: 11px; font-family: Verdana, sans-serif;">Curated collection starting ₹499</p>
            </td>
          </tr>
          <tr>
            <td style="padding: 12px 15px; background-color: #ffffff;">
              <p style="color: #333; margin: 0 0 6px 0; font-size: 13px; font-family: Georgia, serif;">Dear Customer,</p>
              <p style="color: #666; margin: 0; font-size: 11px; line-height: 1.6; font-family: Verdana, sans-serif;">
                Celebrate this festive season in style with our handpicked collection of designer ethnic wear. Each piece is crafted with care for the modern Indian woman.
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding: 5px 12px 12px 12px; background-color: #ffffff;">
              <p style="color: #1a1a2e; margin: 0 0 10px 0; font-size: 11px; font-weight: bold; font-family: Verdana, sans-serif; text-align: center; letter-spacing: 1px;">FEATURED COLLECTION</p>
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td width="33%" align="center" style="padding: 3px; vertical-align: top;">
                    <a href="https://example.com/shop" style="text-decoration: none;">
                      <table cellpadding="0" cellspacing="0" border="0" style="background-color: #F9F9F9; border-radius: 6px; width: 100%; overflow: hidden;">
                        <tr>
                          <td style="padding: 0;">
                            <img src="https://placehold.co/140x140?text=Logo-or-Image" alt="Featured Product 1" width="100%" style="width: 100%; height: 90px; object-fit: cover; border-radius: 6px 6px 0 0; display: block;">
                          </td>
                        </tr>
                        <tr>
                          <td style="padding: 6px 4px; text-align: center;">
                            <p style="color: #333; margin: 0; font-size: 8px; font-family: Verdana, sans-serif; line-height: 1.2;">Featured Product 1</p>
                            <p style="margin: 4px 0 0 0;">
                              <span style="color: #999; font-size: 8px; text-decoration: line-through; font-family: Verdana, sans-serif;">₹2,499</span>
                              <span style="color: #D4380D; font-size: 10px; font-weight: bold; font-family: Verdana, sans-serif;"> ₹1,899</span>
                            </p>
                          </td>
                        </tr>
                      </table>
                    </a>
                  </td>
                  <td width="33%" align="center" style="padding: 3px; vertical-align: top;">
                    <a href="https://example.com/shop" style="text-decoration: none;">
                      <table cellpadding="0" cellspacing="0" border="0" style="background-color: #F9F9F9; border-radius: 6px; width: 100%; overflow: hidden;">
                        <tr>
                          <td style="padding: 0;">
                            <img src="https://placehold.co/140x140?text=Logo-or-Image" alt="Featured Product 2" width="100%" style="width: 100%; height: 90px; object-fit: cover; border-radius: 6px 6px 0 0; display: block;">
                          </td>
                        </tr>
                        <tr>
                          <td style="padding: 6px 4px; text-align: center;">
                            <p style="color: #333; margin: 0; font-size: 8px; font-family: Verdana, sans-serif; line-height: 1.2;">Featured Product 2</p>
                            <p style="margin: 4px 0 0 0;">
                              <span style="color: #999; font-size: 8px; text-decoration: line-through; font-family: Verdana, sans-serif;">₹2,499</span>
                              <span style="color: #D4380D; font-size: 10px; font-weight: bold; font-family: Verdana, sans-serif;"> ₹1,899</span>
                            </p>
                          </td>
                        </tr>
                      </table>
                    </a>
                  </td>
                  <td width="33%" align="center" style="padding: 3px; vertical-align: top;">
                    <a href="https://example.com/shop" style="text-decoration: none;">
                      <table cellpadding="0" cellspacing="0" border="0" style="background-color: #F9F9F9; border-radius: 6px; width: 100%; overflow: hidden;">
                        <tr>
                          <td style="padding: 0;">
                            <img src="https://placehold.co/140x140?text=Logo-or-Image" alt="Featured Product 3" width="100%" style="width: 100%; height: 90px; object-fit: cover; border-radius: 6px 6px 0 0; display: block;">
                          </td>
                        </tr>
                        <tr>
                          <td style="padding: 6px 4px; text-align: center;">
                            <p style="color: #333; margin: 0; font-size: 8px; font-family: Verdana, sans-serif; line-height: 1.2;">Featured Product 3</p>
                            <p style="margin: 4px 0 0 0;">
                              <span style="color: #999; font-size: 8px; text-decoration: line-through; font-family: Verdana, sans-serif;">₹3,999</span>
                              <span style="color: #D4380D; font-size: 10px; font-weight: bold; font-family: Verdana, sans-serif;"> ₹2,999</span>
                            </p>
                          </td>
                        </tr>
                      </table>
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 12px; background-color: #ffffff;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td width="33%" align="center" style="padding: 3px;">
                    <a href="https://example.com/shop/category-1" style="text-decoration: none;">
                      <table cellpadding="0" cellspacing="0" border="0" style="background-color: #1a1a2e; border-radius: 4px; width: 100%;">
                        <tr><td align="center" style="padding: 10px 5px;">
                          <p style="color: #C9A050; margin: 0; font-size: 9px; font-weight: bold; font-family: Verdana, sans-serif; letter-spacing: 1px;">CATEGORY 1</p>
                        </td></tr>
                      </table>
                    </a>
                  </td>
                  <td width="33%" align="center" style="padding: 3px;">
                    <a href="https://example.com/shop/category-2" style="text-decoration: none;">
                      <table cellpadding="0" cellspacing="0" border="0" style="background-color: #1a1a2e; border-radius: 4px; width: 100%;">
                        <tr><td align="center" style="padding: 10px 5px;">
                          <p style="color: #C9A050; margin: 0; font-size: 9px; font-weight: bold; font-family: Verdana, sans-serif; letter-spacing: 1px;">CATEGORY 2</p>
                        </td></tr>
                      </table>
                    </a>
                  </td>
                  <td width="33%" align="center" style="padding: 3px;">
                    <a href="https://example.com/shop/category-3" style="text-decoration: none;">
                      <table cellpadding="0" cellspacing="0" border="0" style="background-color: #1a1a2e; border-radius: 4px; width: 100%;">
                        <tr><td align="center" style="padding: 10px 5px;">
                          <p style="color: #C9A050; margin: 0; font-size: 9px; font-weight: bold; font-family: Verdana, sans-serif; letter-spacing: 1px;">CATEGORY 3</p>
                        </td></tr>
                      </table>
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 12px 12px 12px; background-color: #ffffff;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td width="50%" style="padding: 3px;">
                    <table cellpadding="0" cellspacing="0" border="0" style="background-color: #F8F8F8; border-radius: 4px; width: 100%;">
                      <tr><td style="padding: 8px 6px; text-align: center;">
                        <img src="https://cdn-icons-png.flaticon.com/16/2489/2489756.png" alt="" width="12" height="12" style="vertical-align: middle; margin-right: 4px;">
                        <span style="color: #2E7D32; font-size: 9px; font-weight: bold; font-family: Verdana, sans-serif; vertical-align: middle;">COD Available</span>
                      </td></tr>
                    </table>
                  </td>
                  <td width="50%" style="padding: 3px;">
                    <table cellpadding="0" cellspacing="0" border="0" style="background-color: #F8F8F8; border-radius: 4px; width: 100%;">
                      <tr><td style="padding: 8px 6px; text-align: center;">
                        <img src="https://cdn-icons-png.flaticon.com/16/709/709790.png" alt="" width="12" height="12" style="vertical-align: middle; margin-right: 4px;">
                        <span style="color: #1a1a2e; font-size: 9px; font-family: Verdana, sans-serif; vertical-align: middle;">Free Shipping</span>
                      </td></tr>
                    </table>
                  </td>
                </tr>
                <tr>
                  <td width="50%" style="padding: 3px;">
                    <table cellpadding="0" cellspacing="0" border="0" style="background-color: #F8F8F8; border-radius: 4px; width: 100%;">
                      <tr><td style="padding: 8px 6px; text-align: center;">
                        <img src="https://cdn-icons-png.flaticon.com/16/1008/1008010.png" alt="" width="12" height="12" style="vertical-align: middle; margin-right: 4px;">
                        <span style="color: #1a1a2e; font-size: 9px; font-family: Verdana, sans-serif; vertical-align: middle;">Easy Exchange</span>
                      </td></tr>
                    </table>
                  </td>
                  <td width="50%" style="padding: 3px;">
                    <table cellpadding="0" cellspacing="0" border="0" style="background-color: #F8F8F8; border-radius: 4px; width: 100%;">
                      <tr><td style="padding: 8px 6px; text-align: center;">
                        <img src="https://cdn-icons-png.flaticon.com/16/1828/1828884.png" alt="" width="12" height="12" style="vertical-align: middle; margin-right: 4px;">
                        <span style="color: #1a1a2e; font-size: 9px; font-family: Verdana, sans-serif; vertical-align: middle;">1000+ Customers</span>
                      </td></tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding: 5px 15px 15px 15px; background-color: #ffffff;">
              <table cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td bgcolor="#1a1a2e" style="background-color: #1a1a2e; border-radius: 4px;">
                    <a href="https://example.com/shop" target="_blank" style="display: inline-block; color: #C9A050; text-decoration: none; padding: 12px 35px; font-size: 11px; font-weight: bold; font-family: Verdana, sans-serif; letter-spacing: 2px;">
                      EXPLORE COLLECTION
                    </a>
                  </td>
                </tr>
              </table>
              <p style="color: #666; margin: 8px 0 0 0; font-size: 9px; font-family: Verdana, sans-serif;">Use code <strong style="color: #1a1a2e;">WELCOME10</strong> Upto 15% off | <strong style="color: #1a1a2e;">PREPAID</strong> Upto 10% off</p>
            </td>
          </tr>
          <tr>
            <td bgcolor="#1a1a2e" style="padding: 18px 15px; background-color: #1a1a2e;">
              <p style="color: #C9A050; margin: 0 0 12px 0; font-size: 9px; font-weight: bold; font-family: Verdana, sans-serif; letter-spacing: 2px; text-align: center;">CONNECT WITH US</p>
              <table cellpadding="0" cellspacing="0" border="0" align="center" style="margin-bottom: 10px;">
                <tr>
                  <td style="background-color: #E1306C; border-radius: 4px;">
                    <a href="https://instagram.com/yourbrand" style="display: inline-block; color: #fff; text-decoration: none; padding: 8px 20px; font-size: 10px; font-family: Verdana, sans-serif;">
                      @yourbrand
                    </a>
                  </td>
                </tr>
              </table>
              <table cellpadding="0" cellspacing="0" border="0" align="center" style="margin-bottom: 12px;">
                <tr>
                  <td style="background-color: #C9A050; border-radius: 4px;">
                    <a href="https://example.com" style="display: inline-block; color: #1a1a2e; text-decoration: none; padding: 8px 20px; font-size: 10px; font-weight: bold; font-family: Verdana, sans-serif;">
                      example.com
                    </a>
                  </td>
                </tr>
              </table>
              <table cellpadding="0" cellspacing="0" border="0" align="center">
                <tr>
                  <td style="background-color: #25D366; border-radius: 4px;">
                    <a href="https://wa.me/918826137550?text=Hi! I'm interested in your collection" style="display: inline-block; color: #fff; text-decoration: none; padding: 8px 20px; font-size: 10px; font-family: Verdana, sans-serif;">
                      WhatsApp: +91 8826137550
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td bgcolor="#111122" style="padding: 12px 15px; background-color: #111122; text-align: center;">
              <p style="color: #C9A050; margin: 0; font-size: 10px; font-weight: bold; font-family: Georgia, serif;">Your Brand</p>
              <p style="color: #888; margin: 3px 0 0 0; font-size: 8px; font-family: Verdana, sans-serif;">Premium Ethnic Wear Since 2024</p>
              <p style="color: #666; margin: 8px 0 0 0; font-size: 8px; font-family: Verdana, sans-serif;">
                Your City, Country | hello@example.com <br/>
                <a href="{{unsubscribe_url}}" style="color: #444; text-decoration: underline; display: inline-block; margin-top: 5px;">Unsubscribe</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
};

const templates = [showcaseTemplate];

const EmailTemplates = ({ onApplyTemplate }) => {
  const [showEditor, setShowEditor] = useState(false);
  const [showAIGenerator, setShowAIGenerator] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);

  const handleEditTemplate = (template) => {
    setSelectedTemplate(template);
    setShowEditor(true);
  };

  const handleSaveEditedTemplate = (editedTemplate) => {
    onApplyTemplate(editedTemplate);
    setShowEditor(false);
    setSelectedTemplate(null);
  };

  const handleAIGenerate = (generatedTemplate) => {
    onApplyTemplate(generatedTemplate);
    setShowAIGenerator(false);
  };

  return (
    <div className="templates-tab">
      <div className="templates-header">
        <h2>Email Templates</h2>
        <p>Choose from our professional templates or generate a custom one with AI.</p>
      </div>

      {/* AI Generator Card */}
      <div className="ai-generator-card" onClick={() => setShowAIGenerator(true)}>
        <div className="ai-card-content">
          <div className="ai-icon">
            <Sparkles size={32} />
          </div>
          <div className="ai-info">
            <h3>AI Template Generator</h3>
            <p>Create a custom marketing email template tailored to your brand using AI. Just provide your brand details and campaign type.</p>
          </div>
          <button className="btn-ai-generate">
            <Sparkles size={16} /> Generate with AI
          </button>
        </div>
      </div>

      <div className="templates-divider">
        <span>or choose from templates</span>
      </div>

      <div className="templates-grid">
        {templates.map((template) => (
          <div key={template.id} className="template-card">
            <div className="template-icon">
              {template.icon}
            </div>
            <div className="template-info">
              <h3>{template.name}</h3>
              <p>{template.description}</p>
            </div>
            <div className="template-actions">
              <button
                className="btn-preview-template"
                onClick={() => {
                  const previewWindow = window.open('', '_blank', 'width=450,height=700,scrollbars=yes');
                  previewWindow.document.write(template.html);
                  previewWindow.document.close();
                }}
              >
                <Eye size={16} />
                Preview
              </button>
              <button
                className="btn-edit-template"
                onClick={() => handleEditTemplate(template)}
              >
                <Edit size={16} />
                Edit
              </button>
              <button
                className="btn-use-template"
                onClick={() => onApplyTemplate(template)}
              >
                Use Template
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Template Editor Modal */}
      {showEditor && selectedTemplate && (
        <TemplateEditor
          template={selectedTemplate}
          onSave={handleSaveEditedTemplate}
          onClose={() => {
            setShowEditor(false);
            setSelectedTemplate(null);
          }}
        />
      )}

      {/* AI Generator Modal */}
      {showAIGenerator && (
        <AITemplateGenerator
          onApplyTemplate={handleAIGenerate}
          onClose={() => setShowAIGenerator(false)}
        />
      )}
    </div>
  );
};

export default EmailTemplates;
