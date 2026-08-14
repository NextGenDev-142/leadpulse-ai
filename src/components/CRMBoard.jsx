import React, { useState } from 'react';
import { 
  Kanban, List, Search, Filter, Plus, Mail, Phone, Globe, Calendar, 
  Tag, ShieldCheck, Clock, X, ChevronRight, MessageSquare, Send, CheckCircle2, User, Trash2
} from 'lucide-react';
import axios from 'axios';

const stages = [
  { key: 'Discovered', title: 'Discovered', color: '#3b82f6' },
  { key: 'Outreach Sent', title: 'Outreach Sent', color: '#8b5cf6' },
  { key: 'Followed Up', title: 'Followed Up', color: '#f59e0b' },
  { key: 'Replied / Interested', title: 'Replied / Interested', color: '#10b981' },
  { key: 'Meeting Scheduled', title: 'Meeting Scheduled', color: '#00f2fe' },
  { key: 'Deal Won', title: 'Deal Won', color: '#22c55e' },
  { key: 'Lost', title: 'Lost', color: '#ef4444' }
];

export default function CRMBoard({ storeData, onRefreshStore, onOpenBookingModal }) {
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' or 'table'
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState('All');
  const [activeLeadModal, setActiveLeadModal] = useState(null);
  const [newNote, setNewNote] = useState('');

  const leads = storeData?.leads || [];

  const filteredLeads = leads.filter(l => {
    const matchesSearch = (l.name + l.company + l.email + l.country + l.title).toLowerCase().includes(searchTerm.toLowerCase());
    const matchesIndustry = selectedIndustry === 'All' || l.industry === selectedIndustry;
    return matchesSearch && matchesIndustry;
  });

  const handleUpdateStatus = async (leadId, newStatus) => {
    try {
      await axios.put(`/api/leads/${leadId}`, { status: newStatus });
      if (onRefreshStore) onRefreshStore();
      if (activeLeadModal && activeLeadModal.id === leadId) {
        setActiveLeadModal(prev => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      console.error("Status update error:", err);
    }
  };

  const handleDeleteLead = async (leadId) => {
    if (!window.confirm("Are you sure you want to delete this lead from the CRM?")) return;
    try {
      await axios.delete(`/api/leads/${leadId}`);
      if (activeLeadModal && activeLeadModal.id === leadId) {
        setActiveLeadModal(null);
      }
      if (onRefreshStore) onRefreshStore();
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const handleAddNote = async () => {
    if (!newNote.trim() || !activeLeadModal) return;
    const updatedNotes = [...(activeLeadModal.notes || []), newNote.trim()];
    const updatedActivities = [
      ...(activeLeadModal.activities || []),
      { type: 'note', text: `Note added: "${newNote.trim()}"`, timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16) }
    ];

    try {
      await axios.put(`/api/leads/${activeLeadModal.id}`, { notes: updatedNotes, activities: updatedActivities });
      setActiveLeadModal(prev => ({ ...prev, notes: updatedNotes, activities: updatedActivities }));
      setNewNote('');
      if (onRefreshStore) onRefreshStore();
    } catch (err) {
      console.error("Note error:", err);
    }
  };

  const industriesList = ['All', ...new Set(leads.map(l => l.industry).filter(Boolean))];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Embedded CRM Pipeline</h1>
          <p className="page-subtitle">Track lead progression, activity history, notes, and scheduled meetings</p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          {/* View Mode Switcher */}
          <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '3px', display: 'flex' }}>
            <button 
              className={`icon-btn ${viewMode === 'kanban' ? 'active' : ''}`} 
              style={{ width: 36, height: 32, borderRadius: '7px' }}
              onClick={() => setViewMode('kanban')}
              title="Kanban Board View"
            >
              <Kanban size={16} />
            </button>
            <button 
              className={`icon-btn ${viewMode === 'table' ? 'active' : ''}`} 
              style={{ width: 36, height: 32, borderRadius: '7px' }}
              onClick={() => setViewMode('table')}
              title="Table View"
            >
              <List size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="glass-card" style={{ marginBottom: '1.5rem', padding: '1rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: '1rem', flex: 1, minWidth: 280 }}>
            <div className="header-search" style={{ width: '100%', maxWidth: 350 }}>
              <Search size={16} />
              <input 
                type="text" 
                placeholder="Search leads by name, company, location, title..." 
                value={searchTerm} 
                onChange={(e) => setSearchTerm(e.target.value)} 
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Filter size={16} style={{ color: 'var(--text-subtle)' }} />
              <select className="select-field" value={selectedIndustry} onChange={(e) => setSelectedIndustry(e.target.value)} style={{ padding: '0.45rem 0.75rem' }}>
                {industriesList.map((ind, i) => (
                  <option key={i} value={ind}>{ind === 'All' ? 'All Industries' : ind}</option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Showing <strong>{filteredLeads.length}</strong> of <strong>{leads.length}</strong> Total Leads
          </div>
        </div>
      </div>

      {/* KANBAN BOARD VIEW */}
      {viewMode === 'kanban' && (
        <div style={{ display: 'flex', gap: '1.25rem', overflowX: 'auto', paddingBottom: '1rem', minHeight: '650px' }}>
          {stages.map(stage => {
            const stageLeads = filteredLeads.filter(l => l.status === stage.key);

            return (
              <div 
                key={stage.key} 
                style={{ 
                  width: '310px', 
                  minWidth: '310px', 
                  background: 'rgba(15, 23, 42, 0.6)', 
                  border: '1px solid var(--border-color)', 
                  borderRadius: '16px', 
                  padding: '1rem', 
                  display: 'flex', 
                  flexDirection: 'column' 
                }}
              >
                {/* Stage Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: `2px solid ${stage.color}` }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ width: 10, height: 10, borderRadius: '50%', background: stage.color, boxShadow: `0 0 10px ${stage.color}` }}></span>
                    <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-main)' }}>{stage.title}</span>
                  </div>
                  <span style={{ background: 'rgba(255,255,255,0.06)', padding: '2px 8px', borderRadius: '10px', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                    {stageLeads.length}
                  </span>
                </div>

                {/* Cards Container */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', flex: 1, overflowY: 'auto' }}>
                  {stageLeads.map(lead => (
                    <div 
                      key={lead.id} 
                      className="glass-card glow-hover" 
                      style={{ padding: '1rem', cursor: 'pointer', background: 'var(--bg-card-hover)', position: 'relative' }}
                      onClick={() => setActiveLeadModal(lead)}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.4rem' }}>
                        <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-main)' }}>{lead.name}</div>
                        <span className="status-badge" style={{ background: 'rgba(0,242,254,0.1)', color: '#00f2fe', fontSize: '0.7rem', padding: '1px 6px' }}>
                          <ShieldCheck size={10} /> {lead.score}
                        </span>
                      </div>

                      <div style={{ fontSize: '0.78rem', color: '#00f2fe', fontWeight: 600, marginBottom: '0.5rem' }}>
                        {lead.title} @ <span style={{ color: 'var(--text-main)' }}>{lead.company}</span>
                      </div>

                      <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Globe size={12} /> {lead.city ? `${lead.city}, ` : ''}{lead.country}
                      </div>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', marginBottom: '0.75rem' }}>
                        {(lead.tags || []).map((t, idx) => (
                          <span key={idx} style={{ fontSize: '0.68rem', background: 'rgba(255,255,255,0.05)', padding: '2px 6px', borderRadius: '4px', color: 'var(--text-muted)' }}>
                            #{t}
                          </span>
                        ))}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem', marginTop: '0.5rem' }}>
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                          <span title={lead.email} style={{ color: 'var(--text-subtle)' }}><Mail size={13} /></span>
                          <span title={lead.phone} style={{ color: 'var(--text-subtle)' }}><Phone size={13} /></span>
                        </div>

                        {/* Quick Stage Selector Dropdown */}
                        <select 
                          className="select-field" 
                          value={lead.status} 
                          onClick={(e) => e.stopPropagation()} 
                          onChange={(e) => handleUpdateStatus(lead.id, e.target.value)}
                          style={{ padding: '2px 6px', fontSize: '0.72rem', height: '24px' }}
                        >
                          {stages.map(s => (
                            <option key={s.key} value={s.key}>{s.title}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}

                  {stageLeads.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-subtle)', fontSize: '0.8rem', border: '1px dashed var(--border-color)', borderRadius: '12px' }}>
                      No leads in {stage.title}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TABLE VIEW */}
      {viewMode === 'table' && (
        <div className="glass-card">
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Lead & Role</th>
                  <th>Company & Industry</th>
                  <th>Contact Details</th>
                  <th>Location</th>
                  <th>Status Stage</th>
                  <th>Score</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeads.map((lead) => (
                  <tr key={lead.id} style={{ cursor: 'pointer' }} onClick={() => setActiveLeadModal(lead)}>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{lead.name}</div>
                      <div style={{ fontSize: '0.78rem', color: '#00f2fe' }}>{lead.title}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{lead.company}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-subtle)' }}>{lead.industry}</div>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-main)' }}>{lead.email}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{lead.phone}</div>
                    </td>
                    <td>{lead.country}</td>
                    <td>
                      <span className={`status-badge status-${lead.status.replace(/[^a-zA-Z]/g, '-')}`}>
                        {lead.status}
                      </span>
                    </td>
                    <td>
                      <span style={{ color: '#00f2fe', fontWeight: 700 }}>{lead.score}/100</span>
                    </td>
                    <td>
                      <button className="btn-secondary" style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem' }} onClick={(e) => { e.stopPropagation(); setActiveLeadModal(lead); }}>
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* DETAILED LEAD MODAL */}
      {activeLeadModal && (
        <div className="modal-overlay" onClick={() => setActiveLeadModal(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '750px' }}>
            <div className="modal-header">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>{activeLeadModal.name}</h2>
                  <span className={`status-badge status-${activeLeadModal.status.replace(/[^a-zA-Z]/g, '-')}`}>
                    {activeLeadModal.status}
                  </span>
                </div>
                <p style={{ fontSize: '0.9rem', color: '#00f2fe', marginTop: '2px' }}>
                  {activeLeadModal.title} at <strong>{activeLeadModal.company}</strong>
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <button className="close-btn" style={{ color: '#ef4444' }} onClick={() => handleDeleteLead(activeLeadModal.id)} title="Delete Lead">
                  <Trash2 size={18} />
                </button>
                <button className="close-btn" onClick={() => setActiveLeadModal(null)}>
                  <X size={20} />
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem', background: '#080c14', padding: '1rem', borderRadius: '12px' }}>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', textTransform: 'uppercase' }}>Email</div>
                <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-main)' }}>{activeLeadModal.email}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', textTransform: 'uppercase' }}>Phone</div>
                <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-main)' }}>{activeLeadModal.phone}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', textTransform: 'uppercase' }}>Location</div>
                <div style={{ fontSize: '0.88rem', color: 'var(--text-main)' }}>{activeLeadModal.city ? `${activeLeadModal.city}, ` : ''}{activeLeadModal.country}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', textTransform: 'uppercase' }}>Industry & Size</div>
                <div style={{ fontSize: '0.88rem', color: 'var(--text-main)' }}>{activeLeadModal.industry} ({activeLeadModal.employees || 'N/A'})</div>
              </div>
            </div>

            {/* Quick Actions */}
            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <button 
                className="btn-primary" 
                style={{ flex: 1, justifyContent: 'center' }} 
                onClick={() => {
                  if (onOpenBookingModal) onOpenBookingModal(activeLeadModal);
                  setActiveLeadModal(null);
                }}
              >
                <Calendar size={16} /> Schedule Meeting with Lead
              </button>
              <select 
                className="select-field" 
                value={activeLeadModal.status} 
                onChange={(e) => handleUpdateStatus(activeLeadModal.id, e.target.value)}
                style={{ width: '180px' }}
              >
                {stages.map(s => (
                  <option key={s.key} value={s.key}>{s.title}</option>
                ))}
              </select>
            </div>

            {/* Activity History Timeline */}
            <div style={{ marginBottom: '1.25rem' }}>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Clock size={16} style={{ color: '#00f2fe' }} /> Lead Timeline & Touchpoints
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '180px', overflowY: 'auto', background: 'rgba(255,255,255,0.02)', padding: '0.75rem', borderRadius: '10px' }}>
                {(activeLeadModal.activities || []).map((act, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.35rem' }}>
                    <span style={{ color: 'var(--text-main)' }}>{act.text}</span>
                    <span style={{ color: 'var(--text-subtle)', fontSize: '0.72rem' }}>{act.timestamp}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Notes Section */}
            <div>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <MessageSquare size={16} style={{ color: '#8b5cf6' }} /> Sales Notes
              </h4>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="Type call notes, objection handling, or next steps..." 
                  value={newNote} 
                  onChange={(e) => setNewNote(e.target.value)} 
                  onKeyDown={(e) => e.key === 'Enter' && handleAddNote()}
                  style={{ flex: 1 }}
                />
                <button className="btn-secondary" onClick={handleAddNote}>Add Note</button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                {(activeLeadModal.notes || []).map((n, i) => (
                  <div key={i} style={{ fontSize: '0.82rem', background: '#0b111e', padding: '0.5rem 0.75rem', borderRadius: '8px', borderLeft: '3px solid #8b5cf6' }}>
                    {n}
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
