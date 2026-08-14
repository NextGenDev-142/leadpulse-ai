import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, Search, Users, Send, MailCheck, Calendar, Settings, 
  Sparkles, Globe, ShieldCheck, Play, Plus, RefreshCw, Bell
} from 'lucide-react';
import axios from 'axios';

import Dashboard from './components/Dashboard';
import LeadScraper from './components/LeadScraper';
import CRMBoard from './components/CRMBoard';
import OutreachCampaigns from './components/OutreachCampaigns';
import FollowUpInbox from './components/FollowUpInbox';
import MeetingScheduler from './components/MeetingScheduler';
import SettingsModal from './components/SettingsModal';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard', 'scraper', 'crm', 'campaigns', 'inbox', 'meetings'
  const [storeData, setStoreData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [bookingLeadModal, setBookingLeadModal] = useState(null);

  const fetchStoreData = async () => {
    try {
      const res = await axios.get('/api/store');
      setStoreData(res.data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching store data:", err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStoreData();
  }, []);

  const handleOpenBookingModal = (leadObj) => {
    setBookingLeadModal(leadObj);
    setActiveTab('meetings');
  };

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="brand-logo">
          <div className="brand-icon">⚡</div>
          <div>
            <div className="brand-name">LeadPulse</div>
            <span className="brand-badge">AI Global CRM</span>
          </div>
        </div>

        <div className="nav-section-title">Growth Modules</div>

        <nav>
          <div 
            className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <LayoutDashboard size={18} />
            <span>Command Center</span>
          </div>

          <div 
            className={`nav-item ${activeTab === 'scraper' ? 'active' : ''}`}
            onClick={() => setActiveTab('scraper')}
          >
            <Globe size={18} />
            <span>Global Lead Scraper</span>
          </div>

          <div 
            className={`nav-item ${activeTab === 'crm' ? 'active' : ''}`}
            onClick={() => setActiveTab('crm')}
          >
            <Users size={18} />
            <span>Embedded CRM Board</span>
          </div>

          <div className="nav-section-title">Automation & Sales</div>

          <div 
            className={`nav-item ${activeTab === 'campaigns' ? 'active' : ''}`}
            onClick={() => setActiveTab('campaigns')}
          >
            <Send size={18} />
            <span>Outreach Sequences</span>
          </div>

          <div 
            className={`nav-item ${activeTab === 'inbox' ? 'active' : ''}`}
            onClick={() => setActiveTab('inbox')}
          >
            <MailCheck size={18} />
            <span>AI Reply Assistant</span>
          </div>

          <div 
            className={`nav-item ${activeTab === 'meetings' ? 'active' : ''}`}
            onClick={() => setActiveTab('meetings')}
          >
            <Calendar size={18} />
            <span>Meeting Scheduler</span>
          </div>
        </nav>

        <div className="sidebar-footer">
          <div className="system-status-card">
            <div className="status-indicator">
              <span className="dot-pulse"></span>
              <span>Scraper Engine Active</span>
            </div>
            <button className="icon-btn" style={{ width: 32, height: 32 }} onClick={() => setShowSettings(true)} title="Settings">
              <Settings size={15} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main App Content View Area */}
      <main className="main-content">
        {/* Header Bar */}
        <header className="top-header">
          <div className="header-search">
            <Search />
            <input type="text" placeholder="Search global leads, companies, or campaigns..." />
          </div>

          <div className="header-actions">
            <button className="quick-action-btn" onClick={() => setActiveTab('scraper')}>
              <Sparkles size={16} /> Scrape New Leads
            </button>
            <button className="icon-btn" onClick={() => setShowSettings(true)} title="Settings">
              <Settings size={18} />
            </button>
          </div>
        </header>

        {/* Dynamic Page Component View */}
        <div className="page-body">
          {loading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', gap: '0.75rem', color: '#00f2fe', fontWeight: 600 }}>
              <RefreshCw size={24} className="spin" style={{ animation: 'spin 1s linear infinite' }} /> Loading LeadPulse AI Engine...
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <Dashboard storeData={storeData} onNavigate={(tab) => setActiveTab(tab)} />
              )}

              {activeTab === 'scraper' && (
                <LeadScraper onLeadsImported={fetchStoreData} />
              )}

              {activeTab === 'crm' && (
                <CRMBoard 
                  storeData={storeData} 
                  onRefreshStore={fetchStoreData} 
                  onOpenBookingModal={handleOpenBookingModal} 
                />
              )}

              {activeTab === 'campaigns' && (
                <OutreachCampaigns storeData={storeData} onRefreshStore={fetchStoreData} />
              )}

              {activeTab === 'inbox' && (
                <FollowUpInbox 
                  storeData={storeData} 
                  onRefreshStore={fetchStoreData} 
                  onOpenBookingModal={handleOpenBookingModal} 
                />
              )}

              {activeTab === 'meetings' && (
                <MeetingScheduler 
                  storeData={storeData} 
                  onRefreshStore={fetchStoreData} 
                  bookingLeadModal={bookingLeadModal}
                  onCloseBookingModal={() => setBookingLeadModal(null)}
                />
              )}
            </>
          )}
        </div>
      </main>

      {/* Settings Modal */}
      {showSettings && (
        <SettingsModal 
          storeData={storeData} 
          onRefreshStore={fetchStoreData} 
          onClose={() => setShowSettings(false)} 
        />
      )}
    </div>
  );
}
