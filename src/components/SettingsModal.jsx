import React, { useState } from 'react';
import { 
  Settings, Mail, Shield, Globe, Clock, Save, CheckCircle2, X
} from 'lucide-react';
import axios from 'axios';

export default function SettingsModal({ storeData, onRefreshStore, onClose }) {
  const currentSettings = storeData?.settings || {};

  const [smtpHost, setSmtpHost] = useState(currentSettings.smtpHost || 'smtp.sendgrid.net');
  const [smtpPort, setSmtpPort] = useState(currentSettings.smtpPort || 587);
  const [fromName, setFromName] = useState(currentSettings.fromName || 'Alex Vance (LeadPulse AI)');
  const [fromEmail, setFromEmail] = useState(currentSettings.fromEmail || 'alex@leadpulse.ai');
  const [dailySendingCap, setDailySendingCap] = useState(currentSettings.dailySendingCap || 250);
  const [scrapingIntensity, setScrapingIntensity] = useState(currentSettings.scrapingIntensity || 'High Quality (MX + Deep Crawl)');
  const [bookingLink, setBookingLink] = useState(currentSettings.bookingLink || 'https://leadpulse.app/book/alex-vance');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSaveSettings = async () => {
    try {
      await axios.post('/api/settings', {
        smtpHost,
        smtpPort,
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
            <Settings size={20} style={{ color: '#00f2fe' }} /> System & Outreach Settings
          </h2>
          <button className="close-btn" onClick={onClose}><X size={20} /></button>
        </div>

        {savedSuccess && (
          <div style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#34d399', padding: '0.65rem 1rem', borderRadius: '10px', fontSize: '0.85rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckCircle2 size={16} /> Configuration saved successfully!
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          {/* SMTP Delivery */}
          <div>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.75rem', color: '#00f2fe', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Mail size={15} /> SMTP Email Sender Credentials
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="input-group">
                <label className="input-label">SMTP Host</label>
                <input type="text" className="input-field" value={smtpHost} onChange={(e) => setSmtpHost(e.target.value)} />
              </div>
              <div className="input-group">
                <label className="input-label">SMTP Port</label>
                <input type="number" className="input-field" value={smtpPort} onChange={(e) => setSmtpPort(e.target.value)} />
              </div>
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

          {/* Outbound & Scraping Limits */}
          <div>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.75rem', color: '#8b5cf6', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Shield size={15} /> Scraping Intensity & Daily Caps
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="input-group">
                <label className="input-label">Daily Sending Cap</label>
                <input type="number" className="input-field" value={dailySendingCap} onChange={(e) => setDailySendingCap(e.target.value)} />
              </div>
              <div className="input-group">
                <label className="input-label">Scraper Engine Mode</label>
                <select className="select-field" value={scrapingIntensity} onChange={(e) => setScrapingIntensity(e.target.value)}>
                  <option value="High Quality (MX + Deep Crawl)">High Quality (MX + Deep Crawl)</option>
                  <option value="Fast Bulk Scrape">Fast Bulk Scrape</option>
                  <option value="Stealth Proxy Mode">Stealth Proxy Mode</option>
                </select>
              </div>
            </div>
          </div>

          {/* Booking Link Config */}
          <div className="input-group">
            <label className="input-label">Public Booking Page URL</label>
            <input type="text" className="input-field" value={bookingLink} onChange={(e) => setBookingLink(e.target.value)} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button className="btn-secondary" onClick={onClose}>Close</button>
            <button className="btn-primary" onClick={handleSaveSettings}>
              <Save size={16} /> Save Settings
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
