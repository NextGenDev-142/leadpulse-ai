import React, { useState } from 'react';
import { 
  Settings, Mail, Shield, Globe, Clock, Save, CheckCircle2, X, Key
} from 'lucide-react';
import axios from 'axios';

export default function SettingsModal({ storeData, onRefreshStore, onClose }) {
  const currentSettings = storeData?.settings || {};

  const [apifyApiToken, setApifyApiToken] = useState(currentSettings.apifyApiToken || '');
  const [smtpHost, setSmtpHost] = useState(currentSettings.smtpHost || 'smtp.sendgrid.net');
  const [smtpPort, setSmtpPort] = useState(currentSettings.smtpPort || 587);
  const [smtpUser, setSmtpUser] = useState(currentSettings.smtpUser || '');
  const [smtpPass, setSmtpPass] = useState(currentSettings.smtpPass || '');
  const [fromName, setFromName] = useState(currentSettings.fromName || 'Alex Vance (LeadPulse AI)');
  const [fromEmail, setFromEmail] = useState(currentSettings.fromEmail || 'alex@leadpulse.ai');
  const [dailySendingCap, setDailySendingCap] = useState(currentSettings.dailySendingCap || 250);
  const [scrapingIntensity, setScrapingIntensity] = useState(currentSettings.scrapingIntensity || 'Apify B2B Actor + Live Web Crawler');
  const [bookingLink, setBookingLink] = useState(currentSettings.bookingLink || 'https://leadpulse.app/book/alex-vance');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSaveSettings = async () => {
    try {
      await axios.post('/api/settings', {
        apifyApiToken,
        smtpHost,
        smtpPort,
        smtpUser,
        smtpPass,
        fromName,
        fromEmail,
        dailySendingCap,
        scrapingIntensity,
        bookingLink
      });

      setSavedSuccess(true);
      if (onRefreshStore) onRefreshStore();
      setTimeout(() => setSavedSuccess(false), 2000);
    } catch (err) {
      console.error("Save settings error:", err);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '650px' }}>
        <div className="modal-header">
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Settings size={20} style={{ color: '#00f2fe' }} /> System & API Settings
          </h2>
          <button className="close-btn" onClick={onClose}><X size={20} /></button>
        </div>

        {savedSuccess && (
          <div style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#34d399', padding: '0.65rem 1rem', borderRadius: '10px', fontSize: '0.85rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckCircle2 size={16} /> Configuration saved and API keys updated!
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          {/* Apify API Key Field */}
          <div style={{ background: 'rgba(0, 242, 254, 0.05)', border: '1px solid rgba(0, 242, 254, 0.2)', borderRadius: '12px', padding: '1rem' }}>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.5rem', color: '#00f2fe', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Key size={16} /> Apify Scraper API Integration
            </h4>
            <div className="input-group">
              <label className="input-label">Apify API Token (Saved in .env)</label>
              <input 
                type="password" 
                className="input-field" 
                placeholder="apify_api_..." 
                value={apifyApiToken} 
                onChange={(e) => setApifyApiToken(e.target.value)} 
              />
              <span style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', marginTop: '4px' }}>
                Used to run Apify Google Maps & B2B Lead Scraping Actors in real time. Get yours from apify.com.
              </span>
            </div>
          </div>

          {/* SMTP Credentials */}
          <div>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.75rem', color: '#8b5cf6', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Mail size={15} /> SMTP Email Delivery Server
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '0.75rem' }}>
              <div className="input-group">
                <label className="input-label">SMTP Host</label>
                <input type="text" className="input-field" value={smtpHost} onChange={(e) => setSmtpHost(e.target.value)} />
              </div>
              <div className="input-group">
                <label className="input-label">SMTP Port</label>
                <input type="number" className="input-field" value={smtpPort} onChange={(e) => setSmtpPort(e.target.value)} />
              </div>
              <div className="input-group">
                <label className="input-label">SMTP Username</label>
                <input type="text" className="input-field" value={smtpUser} onChange={(e) => setSmtpUser(e.target.value)} placeholder="apikey or user" />
              </div>
              <div className="input-group">
                <label className="input-label">SMTP Password</label>
                <input type="password" className="input-field" value={smtpPass} onChange={(e) => setSmtpPass(e.target.value)} placeholder="••••••••" />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="input-group">
                <label className="input-label">Sender Name</label>
                <input type="text" className="input-field" value={fromName} onChange={(e) => setFromName(e.target.value)} />
              </div>
              <div className="input-group">
                <label className="input-label">Sender Email</label>
                <input type="email" className="input-field" value={fromEmail} onChange={(e) => setFromEmail(e.target.value)} />
              </div>
            </div>
          </div>

          {/* Booking Link */}
          <div className="input-group">
            <label className="input-label">Public Booking Page URL</label>
            <input type="text" className="input-field" value={bookingLink} onChange={(e) => setBookingLink(e.target.value)} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button className="btn-secondary" onClick={onClose}>Close</button>
            <button className="btn-primary" onClick={handleSaveSettings}>
              <Save size={16} /> Save Settings & Sync .env
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
