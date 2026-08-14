import React, { useState } from 'react';
import { 
  Calendar, Clock, Video, Link, CheckCircle2, User, Globe, Plus, ExternalLink, Sparkles, X
} from 'lucide-react';
import axios from 'axios';

export default function MeetingScheduler({ storeData, onRefreshStore, bookingLeadModal, onCloseBookingModal }) {
  const meetings = storeData?.meetings || [];
  const [showDirectBookModal, setShowDirectBookModal] = useState(Boolean(bookingLeadModal));
  
  const [leadName, setLeadName] = useState(bookingLeadModal?.name || '');
  const [company, setCompany] = useState(bookingLeadModal?.company || '');
  const [email, setEmail] = useState(bookingLeadModal?.email || '');
  const [date, setDate] = useState('2026-08-18');
  const [time, setTime] = useState('14:00');
  const [type, setType] = useState('Executive Product Demo & Custom Setup');
  const [bookingSuccess, setBookingSuccess] = useState(false);

  React.useEffect(() => {
    if (bookingLeadModal) {
      setLeadName(bookingLeadModal.name || '');
      setCompany(bookingLeadModal.company || '');
      setEmail(bookingLeadModal.email || '');
      setShowDirectBookModal(true);
    }
  }, [bookingLeadModal]);

  const handleBookMeeting = async () => {
    try {
      await axios.post('/api/meetings/book', {
        leadId: bookingLeadModal?.id,
        leadName,
        company,
        email,
        date,
        time,
        type
      });

      setBookingSuccess(true);
      if (onRefreshStore) onRefreshStore();
      setTimeout(() => {
        setBookingSuccess(false);
        setShowDirectBookModal(false);
        if (onCloseBookingModal) onCloseBookingModal();
      }, 1500);

    } catch (err) {
      console.error("Booking error:", err);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Integrated Meeting Scheduler</h1>
          <p className="page-subtitle">Auto-schedule sales demos, generate Google Meet/Zoom links, and manage calendar bookings</p>
        </div>

        <button className="btn-primary" onClick={() => setShowDirectBookModal(true)}>
          <Plus size={16} /> Book New Meeting
        </button>
      </div>

      {/* Booking Link Banner */}
      <div className="glass-card glow-hover" style={{ marginBottom: '1.75rem', background: 'linear-gradient(90deg, rgba(0, 242, 254, 0.08) 0%, rgba(139, 92, 246, 0.08) 100%)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ fontSize: '0.8rem', color: '#00f2fe', fontWeight: 700, textTransform: 'uppercase' }}>Your Public Prospect Booking Link</div>
            <div style={{ fontSize: '1.1rem', fontWeight: 800, marginTop: '4px', color: 'var(--text-main)' }}>
              https://leadpulse.app/book/alex-vance
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
              Prospects pick times on this page and automatically transition to 'Meeting Scheduled' in your CRM.
            </div>
          </div>
          
          <button 
            className="btn-secondary" 
            onClick={() => {
              navigator.clipboard.writeText("https://leadpulse.app/book/alex-vance");
              alert("Public booking link copied to clipboard!");
            }}
          >
            <Link size={16} /> Copy Booking Link
          </button>
        </div>
      </div>

      {/* Booked Meetings List */}
      <div className="glass-card">
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem' }}>Upcoming Scheduled Meetings ({meetings.length})</h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {meetings.map((m) => (
            <div 
              key={m.id} 
              style={{ 
                background: 'rgba(255,255,255,0.02)', 
                border: '1px solid var(--border-color)', 
                borderRadius: '14px', 
                padding: '1.25rem',
                display: 'flex',
                justify: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '1rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ width: 46, height: 46, borderRadius: '12px', background: 'rgba(0,242,254,0.12)', color: '#00f2fe', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Calendar size={22} />
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text-main)' }}>
                    {m.leadName} <span style={{ color: 'var(--text-subtle)', fontWeight: 400 }}>({m.company})</span>
                  </div>
                  <div style={{ fontSize: '0.82rem', color: '#00f2fe', marginTop: '2px' }}>
                    {m.type}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span><Clock size={13} style={{ display: 'inline', verticalAlign: 'middle' }} /> {m.date} at {m.time} ({m.duration})</span>
                    <span>• {m.email}</span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <a 
                  href={m.meetLink} 
                  target="_blank" 
                  rel="noreferrer" 
                  className="btn-secondary"
                  style={{ fontSize: '0.82rem', padding: '0.45rem 0.9rem', color: '#38bdf8', borderColor: 'rgba(56,189,248,0.3)' }}
                >
                  <Video size={15} /> Join Google Meet
                </a>

                <span className="status-badge" style={{ background: 'rgba(34, 197, 94, 0.15)', color: '#4ade80' }}>
                  <CheckCircle2 size={13} /> {m.status}
                </span>
              </div>
            </div>
          ))}

          {meetings.length === 0 && (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-subtle)' }}>
              No meetings scheduled yet. Click "Book New Meeting" or send your booking link to prospects!
            </div>
          )}
        </div>
      </div>

      {/* BOOK MEETING MODAL */}
      {(showDirectBookModal || bookingLeadModal) && (
        <div className="modal-overlay" onClick={() => {
          setShowDirectBookModal(false);
          if (onCloseBookingModal) onCloseBookingModal();
        }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Calendar size={20} style={{ color: '#00f2fe' }} /> Schedule Meeting with Prospect
              </h2>
              <button className="close-btn" onClick={() => {
                setShowDirectBookModal(false);
                if (onCloseBookingModal) onCloseBookingModal();
              }}>
                <X size={20} />
              </button>
            </div>

            {bookingSuccess ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: '#34d399' }}>
                <CheckCircle2 size={48} style={{ margin: '0 auto 1rem' }} />
                <h3>Meeting Successfully Confirmed & Synced to CRM!</h3>
              </div>
            ) : (
              <div>
                <div className="input-group" style={{ marginBottom: '1rem' }}>
                  <label className="input-label">Lead Full Name</label>
                  <input type="text" className="input-field" value={leadName} onChange={(e) => setLeadName(e.target.value)} placeholder="e.g. Sarah Jenkins" />
                </div>

                <div className="input-group" style={{ marginBottom: '1rem' }}>
                  <label className="input-label">Company Name</label>
                  <input type="text" className="input-field" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="e.g. Nexus Growth Tech" />
                </div>

                <div className="input-group" style={{ marginBottom: '1rem' }}>
                  <label className="input-label">Prospect Email Address</label>
                  <input type="email" className="input-field" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="e.g. sarah.j@nexusgrowth.io" />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                  <div className="input-group">
                    <label className="input-label">Meeting Date</label>
                    <input type="date" className="input-field" value={date} onChange={(e) => setDate(e.target.value)} />
                  </div>

                  <div className="input-group">
                    <label className="input-label">Meeting Time (24h)</label>
                    <input type="text" className="input-field" value={time} onChange={(e) => setTime(e.target.value)} placeholder="14:00" />
                  </div>
                </div>

                <div className="input-group" style={{ marginBottom: '1.5rem' }}>
                  <label className="input-label">Meeting Topic / Type</label>
                  <select className="select-field" value={type} onChange={(e) => setType(e.target.value)}>
                    <option value="Executive Product Demo & Custom Setup">Executive Product Demo & Custom Setup</option>
                    <option value="Discovery Call & Sales Strategy">Discovery Call & Sales Strategy</option>
                    <option value="Technical Integration Review">Technical Integration Review</option>
                  </select>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                  <button className="btn-secondary" onClick={() => {
                    setShowDirectBookModal(false);
                    if (onCloseBookingModal) onCloseBookingModal();
                  }}>Cancel</button>
                  <button className="btn-primary" onClick={handleBookMeeting}>
                    Confirm & Send Calendar Invite
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
