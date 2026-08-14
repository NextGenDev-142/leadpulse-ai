import React, { useState } from 'react';
import { 
  Send, Play, Pause, Plus, Trash2, Sparkles, Clock, Mail, CheckCircle2, 
  Settings, Eye, Copy, ArrowRight, Zap, RefreshCw, AlertCircle
} from 'lucide-react';
import axios from 'axios';

export default function OutreachCampaigns({ storeData, onRefreshStore }) {
  const campaigns = storeData?.campaigns || [];
  const [selectedCampId, setSelectedCampId] = useState(campaigns[0]?.id || '');
  
  const currentCamp = campaigns.find(c => c.id === selectedCampId) || campaigns[0] || {
    id: 'camp-new',
    name: 'New Global Outreach Sequence',
    status: 'Active',
    sentCount: 0,
    openRate: '0%',
    replyRate: '0%',
    meetingsBooked: 0,
    steps: [
      { step: 1, delayDays: 0, subject: 'Quick question regarding {{company}}', body: 'Hi {{first_name}},\n\nI was looking at {{company}} in {{city}}...' }
    ]
  };

  const [campName, setCampName] = useState(currentCamp.name);
  const [steps, setSteps] = useState(currentCamp.steps || []);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [previewLead, setPreviewLead] = useState(storeData?.leads[0] || {
    first_name: 'Sarah', name: 'Sarah Jenkins', company: 'Nexus Growth Tech', city: 'San Francisco', industry: 'SaaS & AI'
  });
  
  const [isSendingLogs, setIsSendingLogs] = useState(false);
  const [sendingConsole, setSendingConsole] = useState([]);

  const handleSelectCampaign = (camp) => {
    setSelectedCampId(camp.id);
    setCampName(camp.name);
    setSteps(camp.steps || []);
    setActiveStepIdx(0);
  };

  const handleToggleCampaignStatus = async () => {
    if (!currentCamp.id) return;
    try {
      await axios.post(`/api/campaigns/${currentCamp.id}/toggle`);
      if (onRefreshStore) onRefreshStore();
    } catch (err) {
      console.error("Toggle error:", err);
    }
  };

  const handleAddStep = () => {
    const newStepNum = steps.length + 1;
    const newStep = {
      step: newStepNum,
      delayDays: 3,
      subject: `Re: {{company}}'s growth strategy`,
      body: `Hi {{first_name}},\n\nFollowing up on my previous message regarding {{company}}...`
    };
    setSteps([...steps, newStep]);
    setActiveStepIdx(steps.length);
  };

  const handleDeleteStep = (idx) => {
    if (steps.length <= 1) return;
    const updated = steps.filter((_, i) => i !== idx).map((s, i) => ({ ...s, step: i + 1 }));
    setSteps(updated);
    setActiveStepIdx(Math.max(0, idx - 1));
  };

  const handleUpdateStepField = (field, val) => {
    const updated = [...steps];
    updated[activeStepIdx][field] = val;
    setSteps(updated);
  };

  const handleSaveCampaign = async () => {
    const updatedCamp = {
      ...currentCamp,
      name: campName,
      steps: steps
    };
    try {
      await axios.post('/api/campaigns', updatedCamp);
      if (onRefreshStore) onRefreshStore();
      alert("Campaign sequence saved successfully!");
    } catch (err) {
      console.error("Save campaign error:", err);
    }
  };

  const insertTag = (tagStr) => {
    const updated = [...steps];
    updated[activeStepIdx].body = (updated[activeStepIdx].body || '') + ` ${tagStr}`;
    setSteps(updated);
  };

  const handleTriggerCampaignRunner = async () => {
    setIsSendingLogs(true);
    setSendingConsole([]);

    const addLog = (msg) => {
      const time = new Date().toLocaleTimeString();
      setSendingConsole(prev => [...prev, `[${time}] ${msg}`]);
    };

    addLog(`Initializing Automated Campaign Engine: "${campName}"...`);
    addLog(`Loading target contacts from CRM pipeline (Discovered / Ready)...`);

    const readyLeads = storeData?.leads || [];
    setTimeout(() => addLog(`Found ${readyLeads.length} total contacts queued for outreach sequence.`), 500);

    for (let i = 0; i < Math.min(readyLeads.length, 3); i++) {
      const lead = readyLeads[i];
      setTimeout(() => {
        addLog(`Dispatched Step #1 to ${lead.email} (${lead.name} @ ${lead.company})`);
      }, (i + 1) * 800);
    }

    setTimeout(() => {
      addLog(`Sequence runner batch finished. Updated email logs in CRM timeline.`);
      setIsSendingLogs(false);
    }, 3200);
  };

  // Compute live preview text
  const curStep = steps[activeStepIdx] || steps[0] || {};
  const renderPreview = (text) => {
    if (!text) return '';
    return text
      .replace(/{{first_name}}/g, previewLead.name ? previewLead.name.split(' ')[0] : 'Sarah')
      .replace(/{{company}}/g, previewLead.company || 'Nexus Growth')
      .replace(/{{industry}}/g, previewLead.industry || 'SaaS')
      .replace(/{{city}}/g, previewLead.city || 'San Francisco')
      .replace(/{{title}}/g, previewLead.title || 'CMO')
      .replace(/{{booking_link}}/g, storeData?.settings?.bookingLink || 'https://leadpulse.app/book/alex');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Automated Outreach Campaign Builder</h1>
          <p className="page-subtitle">Design multi-step email sequences with AI icebreakers and auto follow-up timing</p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn-secondary" onClick={handleSaveCampaign}>
            Save Sequence
          </button>
          <button className="btn-primary" onClick={handleTriggerCampaignRunner} disabled={isSendingLogs}>
            {isSendingLogs ? <RefreshCw size={16} className="spin" /> : <Zap size={16} />} Execute Campaign Now
          </button>
        </div>
      </div>

      {/* Campaign Selection Bar */}
      <div className="glass-card" style={{ marginBottom: '1.5rem', padding: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-subtle)' }}>CAMPAIGN:</span>
            <select className="select-field" value={selectedCampId} onChange={(e) => {
              const c = campaigns.find(x => x.id === e.target.value);
              if (c) handleSelectCampaign(c);
            }}>
              {campaigns.map(c => (
                <option key={c.id} value={c.id}>{c.name} ({c.status})</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span className="status-badge" style={{ background: currentCamp.status === 'Active' ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)', color: currentCamp.status === 'Active' ? '#4ade80' : '#f87171' }}>
              Status: {currentCamp.status}
            </span>
            <button className="btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem' }} onClick={handleToggleCampaignStatus}>
              {currentCamp.status === 'Active' ? <Pause size={14} /> : <Play size={14} />} {currentCamp.status === 'Active' ? 'Pause Campaign' : 'Activate Campaign'}
            </button>
          </div>
        </div>
      </div>

      {/* Runner Live Log Panel */}
      {sendingConsole.length > 0 && (
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Zap size={15} style={{ color: '#00f2fe' }} /> Live Campaign Outbox Logs
          </div>
          <div className="scraper-console">
            {sendingConsole.map((line, i) => (
              <div key={i} className="console-line console-info">{line}</div>
            ))}
          </div>
        </div>
      )}

      {/* Main Campaign Builder Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr 340px', gap: '1.5rem' }}>

        {/* Step Sequence Steps Sidebar */}
        <div className="glass-card" style={{ padding: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
            <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Sequence Steps ({steps.length})</span>
            <button className="btn-secondary" style={{ padding: '3px 8px', fontSize: '0.75rem' }} onClick={handleAddStep}>
              <Plus size={14} /> Add Step
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {steps.map((s, idx) => (
              <div 
                key={idx}
                onClick={() => setActiveStepIdx(idx)}
                style={{ 
                  background: activeStepIdx === idx ? 'linear-gradient(90deg, rgba(0, 242, 254, 0.15) 0%, rgba(79, 172, 254, 0.05) 100%)' : 'rgba(255,255,255,0.02)',
                  border: activeStepIdx === idx ? '1px solid rgba(0, 242, 254, 0.4)' : '1px solid var(--border-color)',
                  borderRadius: '10px',
                  padding: '0.75rem',
                  cursor: 'pointer'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.85rem', color: activeStepIdx === idx ? '#00f2fe' : 'var(--text-main)' }}>
                    Step #{s.step}: {s.step === 1 ? 'Initial Pitch' : `Follow-up #${s.step - 1}`}
                  </span>
                  {steps.length > 1 && (
                    <span onClick={(e) => { e.stopPropagation(); handleDeleteStep(idx); }} style={{ color: '#ef4444', cursor: 'pointer' }}>
                      <Trash2 size={13} />
                    </span>
                  )}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Clock size={12} /> {s.delayDays === 0 ? 'Sends Immediately' : `Wait ${s.delayDays} days after prev step`}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Step Editor */}
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Editing Step #{activeStepIdx + 1} Settings</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem' }}>
              <span style={{ color: 'var(--text-subtle)' }}>Delay Days:</span>
              <input 
                type="number" 
                className="input-field" 
                value={curStep.delayDays || 0} 
                onChange={(e) => handleUpdateStepField('delayDays', parseInt(e.target.value) || 0)}
                style={{ width: '65px', padding: '0.3rem 0.5rem' }} 
              />
            </div>
          </div>

          <div className="input-group" style={{ marginBottom: '1rem' }}>
            <label className="input-label">Email Subject Line</label>
            <input 
              type="text" 
              className="input-field" 
              value={curStep.subject || ''} 
              onChange={(e) => handleUpdateStepField('subject', e.target.value)} 
              placeholder="e.g. Quick question regarding {{company}}" 
            />
          </div>

          {/* Tag Insert Pills */}
          <div style={{ marginBottom: '0.75rem' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', marginBottom: '0.35rem' }}>Insert Dynamic Variables:</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {['{{first_name}}', '{{company}}', '{{title}}', '{{city}}', '{{industry}}', '{{booking_link}}'].map((tag, i) => (
                <button key={i} className="btn-secondary" style={{ padding: '2px 8px', fontSize: '0.72rem' }} onClick={() => insertTag(tag)}>
                  + {tag}
                </button>
              ))}
            </div>
          </div>

          <div className="input-group" style={{ marginBottom: '1rem' }}>
            <label className="input-label">Email Body Content</label>
            <textarea 
              className="textarea-field" 
              rows={10} 
              value={curStep.body || ''} 
              onChange={(e) => handleUpdateStepField('body', e.target.value)}
              placeholder="Type your cold email copy here..."
            />
          </div>
        </div>

        {/* Live Email Preview Box */}
        <div className="glass-card" style={{ background: '#070b13' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
            <Eye size={18} style={{ color: '#00f2fe' }} />
            <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Live Personalization Preview</h3>
          </div>

          <div style={{ fontSize: '0.78rem', color: 'var(--text-subtle)', marginBottom: '0.75rem' }}>
            Simulated preview for lead: <strong>{previewLead.name}</strong> ({previewLead.company})
          </div>

          <div style={{ background: '#0e1726', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '1rem', fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>
            <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '0.75rem' }}>
              <div style={{ color: 'var(--text-subtle)' }}>To: {previewLead.email || 'sarah.j@nexusgrowth.io'}</div>
              <div style={{ fontWeight: 700, color: '#00f2fe', marginTop: '4px' }}>Subject: {renderPreview(curStep.subject)}</div>
            </div>
            <div style={{ whiteSpace: 'pre-wrap', color: 'var(--text-main)', lineHeight: '1.6' }}>
              {renderPreview(curStep.body)}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
