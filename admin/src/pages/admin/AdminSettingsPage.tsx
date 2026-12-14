import React, { useState, useEffect } from 'react';
import { useData } from '../../context/DataContext';
import { WebsiteSettings } from '../../models/types';
import { SupabaseStatusCard } from '../../components/admin/SupabaseStatusCard';
import { generateDirectWhatsAppInquiryLink } from '../../services/whatsappService';
import {
  Building2,
  Phone,
  MessageSquare,
  Mail,
  MapPin,
  Clock,
  Globe,
  Share2,
  Sparkles,
  Save,
  CheckCircle2,
  ExternalLink
} from 'lucide-react';

export const AdminSettingsPage: React.FC = () => {
  const { settings, saveSettings, addToast } = useData();

  const [activeTab, setActiveTab] = useState<'business' | 'seo' | 'supabase'>('business');
  const [form, setForm] = useState<WebsiteSettings>({ ...settings });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      ...settings,
      phonePrimary: settings.phonePrimary || settings.phone || prev.phonePrimary,
      phoneSecondary: settings.phoneSecondary !== undefined ? settings.phoneSecondary : prev.phoneSecondary,
      whatsappNumber: settings.whatsappNumber || settings.whatsapp || prev.whatsappNumber,
      googleMapsUrl: settings.googleMapsUrl || settings.mapsUrl || prev.googleMapsUrl,
      workingHours: typeof settings.businessHours === 'string' ? settings.businessHours : settings.workingHours || prev.workingHours
    }));
  }, [settings]);

  const handleChange = (field: keyof WebsiteSettings, value: any) => {
    setForm((prev) => {
      const updated = { ...prev, [field]: value };
      if (field === 'phonePrimary') updated.phone = value;
      if (field === 'phone') updated.phonePrimary = value;
      if (field === 'whatsappNumber') updated.whatsapp = value;
      if (field === 'whatsapp') updated.whatsappNumber = value;
      if (field === 'googleMapsUrl') updated.mapsUrl = value;
      if (field === 'mapsUrl') updated.googleMapsUrl = value;
      if (field === 'workingHours') updated.businessHours = value;
      if (field === 'businessHours') updated.workingHours = value;
      return updated;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await saveSettings(form);
    } catch (err) {
      addToast('error', 'Failed to save business settings.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', color: 'var(--secondary)', margin: 0 }}>
            Website Settings & Business Profile
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.2rem' }}>
            Configure real contact numbers, WhatsApp dispatch, official address, and database credentials.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSaving}
          className="btn btn-primary btn-sm"
          style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
        >
          <Save size={14} /> {isSaving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      {/* Navigation Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
        <button
          type="button"
          onClick={() => setActiveTab('business')}
          style={{
            padding: '0.5rem 1.25rem',
            border: 'none',
            background: 'none',
            fontWeight: 700,
            fontSize: '0.95rem',
            cursor: 'pointer',
            color: activeTab === 'business' ? 'var(--primary)' : 'var(--text-muted)',
            borderBottom: activeTab === 'business' ? '2px solid var(--primary)' : '2px solid transparent',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem'
          }}
        >
          <Building2 size={16} /> Business Information
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('seo')}
          style={{
            padding: '0.5rem 1.25rem',
            border: 'none',
            background: 'none',
            fontWeight: 700,
            fontSize: '0.95rem',
            cursor: 'pointer',
            color: activeTab === 'seo' ? 'var(--primary)' : 'var(--text-muted)',
            borderBottom: activeTab === 'seo' ? '2px solid var(--primary)' : '2px solid transparent',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem'
          }}
        >
          <Sparkles size={16} /> SEO & Brand Copy
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('supabase')}
          style={{
            padding: '0.5rem 1.25rem',
            border: 'none',
            background: 'none',
            fontWeight: 700,
            fontSize: '0.95rem',
            cursor: 'pointer',
            color: activeTab === 'supabase' ? 'var(--primary)' : 'var(--text-muted)',
            borderBottom: activeTab === 'supabase' ? '2px solid var(--primary)' : '2px solid transparent',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem'
          }}
        >
          <Globe size={16} /> Supabase PostgreSQL Connection
        </button>
      </div>

      {activeTab === 'supabase' && (
        <div style={{ marginBottom: '2rem' }}>
          <SupabaseStatusCard />
        </div>
      )}

      {activeTab === 'business' && (
        <form onSubmit={handleSubmit}>
          {/* Business Contact & Dispatch */}
          <div className="admin-card" style={{ padding: '1.75rem', marginBottom: '1.75rem' }}>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--secondary)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Phone size={18} color="var(--primary)" /> 1. Telephone Numbers & WhatsApp Dispatch Desk
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  Primary Phone Number (Click-to-Call) <span className="required">*</span>
                </label>
                <input
                  type="text"
                  className="form-control"
                  value={form.phonePrimary}
                  onChange={(e) => handleChange('phonePrimary', e.target.value)}
                  placeholder="+91 98250 88990"
                  required
                />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Used across Header, Footer, Call Now buttons, and Emergency Helpline.
                </span>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Secondary / Alternate Helpline</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.phoneSecondary}
                  onChange={(e) => handleChange('phoneSecondary', e.target.value)}
                  placeholder="+91 94280 77660"
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  WhatsApp Number (with country code) <span className="required">*</span>
                </label>
                <input
                  type="text"
                  className="form-control"
                  value={form.whatsappNumber}
                  onChange={(e) => handleChange('whatsappNumber', e.target.value.replace(/\D/g, ''))}
                  placeholder="919825088990"
                  required
                />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Digits only without + or spaces (e.g. 919825088990)
                </span>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  Official Email Address <span className="required">*</span>
                </label>
                <input
                  type="email"
                  className="form-control"
                  value={form.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="ramdevtravels.official@gmail.com"
                  required
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">WhatsApp Default Message</label>
              <textarea
                rows={2}
                className="form-control"
                value={form.whatsappDefaultMessage}
                onChange={(e) => handleChange('whatsappDefaultMessage', e.target.value)}
                placeholder="Hello RAMDEV Tours & Travels, I would like to inquire about booking a cab for an upcoming trip."
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.35rem' }}>
                <a
                  href={generateDirectWhatsAppInquiryLink(form.whatsappNumber, form.whatsappDefaultMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontSize: '0.8rem', color: 'var(--whatsapp)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                >
                  <MessageSquare size={13} /> Test WhatsApp Trigger Link <ExternalLink size={12} />
                </a>
              </div>
            </div>
          </div>

          {/* Business Address & Operating Hours */}
          <div className="admin-card" style={{ padding: '1.75rem', marginBottom: '1.75rem' }}>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--secondary)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <MapPin size={18} color="var(--primary)" /> 2. Physical Head Office Address & Operating Hours
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.7fr', gap: '1rem', marginBottom: '1rem' }} className="admin-grid-split">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  Full Business Address <span className="required">*</span>
                </label>
                <input
                  type="text"
                  className="form-control"
                  value={form.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                  placeholder="Shop No. 12, Ground Floor, Shivalik Plaza, Near IIM Road, Panjrapole, Ahmedabad, Gujarat 380015"
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Business / Booking Hours</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.workingHours}
                  onChange={(e) => handleChange('workingHours', e.target.value)}
                  placeholder="24 Hours / 7 Days a Week (Round the Clock Support)"
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Google Maps Location URL</label>
              <input
                type="url"
                className="form-control"
                value={form.googleMapsUrl}
                onChange={(e) => handleChange('googleMapsUrl', e.target.value)}
                placeholder="https://maps.google.com/?q=Ahmedabad+Gujarat"
              />
            </div>
          </div>

          {/* Social Media Links */}
          <div className="admin-card" style={{ padding: '1.75rem', marginBottom: '1.75rem' }}>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--secondary)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Share2 size={18} color="var(--primary)" /> 3. Social Media & Online Channels
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }} className="admin-grid-split">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Facebook Page URL</label>
                <input
                  type="url"
                  className="form-control"
                  value={form.socialFacebook || ''}
                  onChange={(e) => handleChange('socialFacebook', e.target.value)}
                  placeholder="https://facebook.com/ramdevtours"
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Instagram Profile URL</label>
                <input
                  type="url"
                  className="form-control"
                  value={form.socialInstagram || ''}
                  onChange={(e) => handleChange('socialInstagram', e.target.value)}
                  placeholder="https://instagram.com/ramdevtours"
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Twitter / X URL</label>
                <input
                  type="url"
                  className="form-control"
                  value={form.socialTwitter || ''}
                  onChange={(e) => handleChange('socialTwitter', e.target.value)}
                  placeholder="https://twitter.com/ramdevtours"
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">YouTube Channel URL</label>
                <input
                  type="url"
                  className="form-control"
                  value={form.socialYoutube || ''}
                  onChange={(e) => handleChange('socialYoutube', e.target.value)}
                  placeholder="https://youtube.com/@ramdevtours"
                />
              </div>
            </div>
          </div>

          {/* Save Bar */}
          <div
            style={{
              padding: '1.25rem 1.75rem',
              backgroundColor: '#1E293B',
              borderRadius: 'var(--radius-lg)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              color: '#FFFFFF'
            }}
          >
            <span style={{ fontSize: '0.9rem', color: '#94A3B8' }}>
              * Saving will immediately update Header, Footer, Contact, and WhatsApp actions across the customer site.
            </span>
            <button type="submit" disabled={isSaving} className="btn btn-primary">
              <Save size={16} /> {isSaving ? 'Saving to Supabase...' : 'Save Business Information'}
            </button>
          </div>
        </form>
      )}

      {activeTab === 'seo' && (
        <form onSubmit={handleSubmit}>
          <div className="admin-card" style={{ padding: '1.75rem', marginBottom: '1.75rem' }}>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--secondary)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Globe size={18} color="var(--primary)" /> Brand Titles & Hero Headlines
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }} className="admin-grid-split">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Business Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.businessName}
                  onChange={(e) => handleChange('businessName', e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Business Tagline</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.tagline}
                  onChange={(e) => handleChange('tagline', e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Hero Headline</label>
              <input
                type="text"
                className="form-control"
                value={form.heroHeadline}
                onChange={(e) => handleChange('heroHeadline', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Hero Subheadline</label>
              <textarea
                className="form-control"
                rows={2}
                value={form.heroSubheadline}
                onChange={(e) => handleChange('heroSubheadline', e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">About Story (About Us Page)</label>
              <textarea
                className="form-control"
                rows={4}
                value={form.aboutStory}
                onChange={(e) => handleChange('aboutStory', e.target.value)}
              />
            </div>
          </div>

          <div className="admin-card" style={{ padding: '1.75rem', marginBottom: '1.75rem' }}>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--secondary)', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Sparkles size={18} color="var(--primary)" /> Search Engine Meta Tags (SEO)
            </h3>

            <div className="form-group">
              <label className="form-label">Meta Title Tag</label>
              <input
                type="text"
                className="form-control"
                value={form.metaTitle}
                onChange={(e) => handleChange('metaTitle', e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Meta Description Tag</label>
              <textarea
                className="form-control"
                rows={2}
                value={form.metaDescription}
                onChange={(e) => handleChange('metaDescription', e.target.value)}
              />
            </div>
          </div>

          <div
            style={{
              padding: '1.25rem 1.75rem',
              backgroundColor: '#1E293B',
              borderRadius: 'var(--radius-lg)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              color: '#FFFFFF'
            }}
          >
            <span style={{ fontSize: '0.9rem', color: '#94A3B8' }}>
              SEO changes will reflect on all public metadata.
            </span>
            <button type="submit" disabled={isSaving} className="btn btn-primary">
              <Save size={16} /> {isSaving ? 'Saving...' : 'Save SEO Settings'}
            </button>
          </div>
        </form>
      )}

      <style>{`
        @media (max-width: 768px) {
          .admin-grid-split {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};
