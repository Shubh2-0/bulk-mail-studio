import React, { useState, useEffect } from 'react';
import { Save, Eye, Image, Type, Tag, X, Upload, Link } from 'lucide-react';
import { toast } from 'react-hot-toast';

const TemplateEditor = ({ template, onSave, onClose }) => {
  const [editedTemplate, setEditedTemplate] = useState({
    subject: '',
    bannerText: 'EXCLUSIVE FESTIVE COLLECTION',
    heroTitle: 'Premium Ethnic Wear',
    heroSubtitle: 'Wedding & Festive Season',
    discountText: 'Upto 15% Off',
    startingPrice: '499',
    personalMessage: 'Celebrate this festive season in style with our handpicked collection of designer ethnic wear. Each piece is crafted with care for the modern Indian woman.',
    discountCodes: 'WELCOME10 Upto 15% off | PREPAID Upto 10% off',
    products: [
      {
        image: 'https://placehold.co/140x140?text=Logo-or-Image',
        name: 'Featured Product 1',
        originalPrice: '2,499',
        salePrice: '1,899',
        link: 'https://example.com/shop'
      },
      {
        image: 'https://placehold.co/140x140?text=Logo-or-Image',
        name: 'Featured Product 2',
        originalPrice: '2,499',
        salePrice: '1,899',
        link: 'https://example.com/shop'
      },
      {
        image: 'https://placehold.co/140x140?text=Logo-or-Image',
        name: 'Featured Product 3',
        originalPrice: '3,999',
        salePrice: '2,999',
        link: 'https://example.com/shop'
      }
    ],
    categories: [
      { name: 'CATEGORY 1', link: 'https://example.com/shop/category-1' },
      { name: 'CATEGORY 2', link: 'https://example.com/shop/category-2' },
      { name: 'CATEGORY 3', link: 'https://example.com/shop/category-3' }
    ]
  });

  const [activeSection, setActiveSection] = useState('content');
  const [previewHtml, setPreviewHtml] = useState('');

  useEffect(() => {
    if (template) {
      // Parse existing template data if available
      setEditedTemplate(prev => ({
        ...prev,
        subject: template.subject || prev.subject
      }));
    }
  }, [template]);

  useEffect(() => {
    // Generate preview HTML whenever template changes
    generatePreviewHtml();
  }, [editedTemplate]);

  const handleProductChange = (index, field, value) => {
    setEditedTemplate(prev => {
      const newProducts = [...prev.products];
      newProducts[index] = { ...newProducts[index], [field]: value };
      return { ...prev, products: newProducts };
    });
  };

  const handleCategoryChange = (index, field, value) => {
    setEditedTemplate(prev => {
      const newCategories = [...prev.categories];
      newCategories[index] = { ...newCategories[index], [field]: value };
      return { ...prev, categories: newCategories };
    });
  };

  const handleImageUpload = async (index, file) => {
    if (!file) return;

    // For now, create a local preview URL
    // In production, you'd upload to Cloudinary here
    const localUrl = URL.createObjectURL(file);
    handleProductChange(index, 'image', localUrl);
    toast.success('Image loaded! For email delivery, upload to Cloudinary and paste the URL.');
  };

  const generatePreviewHtml = () => {
    const logoUrl = 'https://placehold.co/140x140?text=Logo-or-Image';
    const t = editedTemplate;

    const html = `<!DOCTYPE html>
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
              <img src="${logoUrl}" alt="Your Brand" width="140" style="max-width: 140px; height: auto; display: block;">
            </td>
          </tr>
          <tr>
            <td style="padding: 0;"><table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="#C9A050" style="height: 2px;"></td></tr></table></td>
          </tr>
          <tr>
            <td align="center" bgcolor="#1a1a2e" style="padding: 10px 10px; background-color: #1a1a2e;">
              <p style="color: #C9A050; margin: 0; font-size: 10px; font-family: Verdana, sans-serif; letter-spacing: 2px;">${t.bannerText}</p>
            </td>
          </tr>
          <tr>
            <td align="center" bgcolor="#FAFAFA" style="padding: 15px 15px; background-color: #FAFAFA;">
              <p style="color: #1a1a2e; margin: 0; font-size: 9px; text-transform: uppercase; letter-spacing: 2px; font-family: Verdana, sans-serif;">${t.heroSubtitle}</p>
              <p style="color: #1a1a2e; margin: 8px 0 0 0; font-size: 18px; font-weight: normal; font-family: Georgia, serif;">${t.heroTitle}</p>
              <table cellpadding="0" cellspacing="0" border="0" style="margin: 10px 0;">
                <tr>
                  <td style="padding: 8px 16px; background-color: #1a1a2e; border-radius: 4px;">
                    <p style="color: #C9A050; margin: 0; font-size: 14px; font-weight: bold; font-family: Georgia, serif;">${t.discountText}</p>
                  </td>
                </tr>
              </table>
              <p style="color: #666; margin: 0; font-size: 11px; font-family: Verdana, sans-serif;">Curated collection starting ₹${t.startingPrice}</p>
            </td>
          </tr>
          <tr>
            <td style="padding: 12px 15px; background-color: #ffffff;">
              <p style="color: #333; margin: 0 0 6px 0; font-size: 13px; font-family: Georgia, serif;">Dear Customer,</p>
              <p style="color: #666; margin: 0; font-size: 11px; line-height: 1.6; font-family: Verdana, sans-serif;">${t.personalMessage}</p>
            </td>
          </tr>
          <tr>
            <td style="padding: 5px 12px 12px 12px; background-color: #ffffff;">
              <p style="color: #1a1a2e; margin: 0 0 10px 0; font-size: 11px; font-weight: bold; font-family: Verdana, sans-serif; text-align: center; letter-spacing: 1px;">FEATURED COLLECTION</p>
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  ${t.products.map(p => `
                  <td width="33%" align="center" style="padding: 3px; vertical-align: top;">
                    <a href="${p.link}" style="text-decoration: none;">
                      <table cellpadding="0" cellspacing="0" border="0" style="background-color: #F9F9F9; border-radius: 6px; width: 100%; overflow: hidden;">
                        <tr>
                          <td style="padding: 0;">
                            <img src="${p.image}" alt="${p.name}" width="100%" style="width: 100%; height: 90px; object-fit: cover; border-radius: 6px 6px 0 0; display: block;">
                          </td>
                        </tr>
                        <tr>
                          <td style="padding: 6px 4px; text-align: center;">
                            <p style="color: #333; margin: 0; font-size: 8px; font-family: Verdana, sans-serif; line-height: 1.2;">${p.name}</p>
                            <p style="margin: 4px 0 0 0;">
                              <span style="color: #999; font-size: 8px; text-decoration: line-through; font-family: Verdana, sans-serif;">₹${p.originalPrice}</span>
                              <span style="color: #D4380D; font-size: 10px; font-weight: bold; font-family: Verdana, sans-serif;"> ₹${p.salePrice}</span>
                            </p>
                          </td>
                        </tr>
                      </table>
                    </a>
                  </td>
                  `).join('')}
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 12px; background-color: #ffffff;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  ${t.categories.map(cat => `
                  <td width="33%" align="center" style="padding: 3px;">
                    <a href="${cat.link}" style="text-decoration: none;">
                      <table cellpadding="0" cellspacing="0" border="0" style="background-color: #1a1a2e; border-radius: 4px; width: 100%;">
                        <tr><td align="center" style="padding: 10px 5px;">
                          <p style="color: #C9A050; margin: 0; font-size: 9px; font-weight: bold; font-family: Verdana, sans-serif; letter-spacing: 1px;">${cat.name}</p>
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
              <p style="color: #666; margin: 8px 0 0 0; font-size: 9px; font-family: Verdana, sans-serif;">Use code <strong style="color: #1a1a2e;">${t.discountCodes}</strong></p>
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
                Your City, Country | hello@example.com
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

    setPreviewHtml(html);
  };

  const handleSave = () => {
    const savedTemplate = {
      ...template,
      subject: editedTemplate.subject,
      html: previewHtml,
      customData: editedTemplate
    };
    onSave(savedTemplate);
    toast.success('Template saved successfully!');
  };

  const openPreview = () => {
    const previewWindow = window.open('', '_blank', 'width=450,height=700,scrollbars=yes');
    previewWindow.document.write(previewHtml);
    previewWindow.document.close();
  };

  return (
    <div className="template-editor-overlay">
      <div className="template-editor-modal">
        <div className="editor-header">
          <h2>Edit Template</h2>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="editor-tabs">
          <button
            className={`editor-tab ${activeSection === 'content' ? 'active' : ''}`}
            onClick={() => setActiveSection('content')}
          >
            <Type size={16} /> Content
          </button>
          <button
            className={`editor-tab ${activeSection === 'products' ? 'active' : ''}`}
            onClick={() => setActiveSection('products')}
          >
            <Image size={16} /> Products
          </button>
          <button
            className={`editor-tab ${activeSection === 'categories' ? 'active' : ''}`}
            onClick={() => setActiveSection('categories')}
          >
            <Tag size={16} /> Categories
          </button>
        </div>

        <div className="editor-content">
          {activeSection === 'content' && (
            <div className="content-section">
              <div className="form-group">
                <label>Email Subject</label>
                <input
                  type="text"
                  value={editedTemplate.subject}
                  onChange={(e) => setEditedTemplate(prev => ({ ...prev, subject: e.target.value }))}
                  placeholder="Email subject line..."
                />
              </div>

              <div className="form-group">
                <label>Banner Text</label>
                <input
                  type="text"
                  value={editedTemplate.bannerText}
                  onChange={(e) => setEditedTemplate(prev => ({ ...prev, bannerText: e.target.value }))}
                  placeholder="e.g., EXCLUSIVE FESTIVE COLLECTION"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Hero Title</label>
                  <input
                    type="text"
                    value={editedTemplate.heroTitle}
                    onChange={(e) => setEditedTemplate(prev => ({ ...prev, heroTitle: e.target.value }))}
                    placeholder="e.g., Premium Ethnic Wear"
                  />
                </div>
                <div className="form-group">
                  <label>Hero Subtitle</label>
                  <input
                    type="text"
                    value={editedTemplate.heroSubtitle}
                    onChange={(e) => setEditedTemplate(prev => ({ ...prev, heroSubtitle: e.target.value }))}
                    placeholder="e.g., Wedding & Festive Season"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Discount Text</label>
                  <input
                    type="text"
                    value={editedTemplate.discountText}
                    onChange={(e) => setEditedTemplate(prev => ({ ...prev, discountText: e.target.value }))}
                    placeholder="e.g., Upto 15% Off"
                  />
                </div>
                <div className="form-group">
                  <label>Starting Price</label>
                  <input
                    type="text"
                    value={editedTemplate.startingPrice}
                    onChange={(e) => setEditedTemplate(prev => ({ ...prev, startingPrice: e.target.value }))}
                    placeholder="e.g., 499"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Personal Message</label>
                <textarea
                  value={editedTemplate.personalMessage}
                  onChange={(e) => setEditedTemplate(prev => ({ ...prev, personalMessage: e.target.value }))}
                  rows={3}
                  placeholder="Your personalized message to customers..."
                />
              </div>

              <div className="form-group">
                <label>Discount Codes</label>
                <input
                  type="text"
                  value={editedTemplate.discountCodes}
                  onChange={(e) => setEditedTemplate(prev => ({ ...prev, discountCodes: e.target.value }))}
                  placeholder="e.g., WELCOME10 Upto 15% off | PREPAID Upto 10% off"
                />
              </div>
            </div>
          )}

          {activeSection === 'products' && (
            <div className="products-section">
              <p className="section-info">Edit the 3 featured products shown in the email.</p>

              {editedTemplate.products.map((product, index) => (
                <div key={index} className="product-editor">
                  <h4>Product {index + 1}</h4>

                  <div className="product-image-section">
                    <div className="image-preview">
                      <img src={product.image} alt={product.name} />
                    </div>
                    <div className="image-controls">
                      <div className="form-group">
                        <label>Image URL</label>
                        <input
                          type="text"
                          value={product.image}
                          onChange={(e) => handleProductChange(index, 'image', e.target.value)}
                          placeholder="Cloudinary URL..."
                        />
                      </div>
                      <label className="upload-btn-small">
                        <Upload size={14} /> Upload
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleImageUpload(index, e.target.files[0])}
                          style={{ display: 'none' }}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Product Name</label>
                      <input
                        type="text"
                        value={product.name}
                        onChange={(e) => handleProductChange(index, 'name', e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label>Link URL</label>
                      <input
                        type="text"
                        value={product.link}
                        onChange={(e) => handleProductChange(index, 'link', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Original Price (₹)</label>
                      <input
                        type="text"
                        value={product.originalPrice}
                        onChange={(e) => handleProductChange(index, 'originalPrice', e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label>Sale Price (₹)</label>
                      <input
                        type="text"
                        value={product.salePrice}
                        onChange={(e) => handleProductChange(index, 'salePrice', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeSection === 'categories' && (
            <div className="categories-section">
              <p className="section-info">Edit the category buttons shown in the email.</p>

              {editedTemplate.categories.map((category, index) => (
                <div key={index} className="category-editor">
                  <div className="form-row">
                    <div className="form-group">
                      <label>Category Name</label>
                      <input
                        type="text"
                        value={category.name}
                        onChange={(e) => handleCategoryChange(index, 'name', e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label>Category Link</label>
                      <input
                        type="text"
                        value={category.link}
                        onChange={(e) => handleCategoryChange(index, 'link', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="editor-footer">
          <button className="btn-preview" onClick={openPreview}>
            <Eye size={16} /> Preview
          </button>
          <button className="btn-save" onClick={handleSave}>
            <Save size={16} /> Save & Apply
          </button>
        </div>
      </div>
    </div>
  );
};

export default TemplateEditor;
