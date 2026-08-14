import React from 'react';
import { 
  Users, Send, MailCheck, CalendarCheck, TrendingUp, Globe, 
  Sparkles, ArrowUpRight, Play, Search, CheckCircle2, AlertCircle, Clock
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, PieChart, Pie, Cell 
} from 'recharts';

const performanceData = [
  { name: 'Mon', leads: 42, sent: 110, replies: 18, meetings: 3 },
  { name: 'Tue', leads: 68, sent: 145, replies: 24, meetings: 5 },
  { name: 'Wed', leads: 95, sent: 180, replies: 32, meetings: 7 },
  { name: 'Thu', leads: 110, sent: 210, replies: 41, meetings: 9 },
  { name: 'Fri', leads: 140, sent: 260, replies: 56, meetings: 12 },
  { name: 'Sat', leads: 85, sent: 130, replies: 22, meetings: 4 },
  { name: 'Sun', leads: 60, sent: 90, replies: 15, meetings: 2 },
];

const geoData = [
  { name: 'North America', value: 45, color: '#00f2fe' },
  { name: 'Europe & UK', value: 30, color: '#4facfe' },
  { name: 'Asia Pacific', value: 15, color: '#8b5cf6' },
  { name: 'Latin America', value: 10, color: '#ec4899' },
];

export default function Dashboard({ storeData, onNavigate }) {
  const leads = storeData?.leads || [];
  const campaigns = storeData?.campaigns || [];
  const meetings = storeData?.meetings || [];

  const totalLeads = leads.length;
  const contactedLeads = leads.filter(l => l.status !== 'Discovered').length;
  const repliedLeads = leads.filter(l => ['Replied / Interested', 'Meeting Scheduled', 'Deal Won'].includes(l.status)).length;
  const scheduledMeetings = meetings.length;

  // Flatten activity list across leads
  const recentActivities = leads
    .flatMap(l => (l.activities || []).map(act => ({ ...act, leadName: l.name, company: l.company })))
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, 6);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Executive Command Center</h1>
          <p className="page-subtitle">Global automated lead scraping, email campaign performance, & CRM metrics</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn-secondary" onClick={() => onNavigate('scraper')}>
            <Search size={16} /> Global Scraper
          </button>
          <button className="btn-primary" onClick={() => onNavigate('campaigns')}>
            <Play size={16} /> Launch Sequence
          </button>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-header">
            <span>Total Leads Found</span>
            <div className="metric-icon-box" style={{ background: 'rgba(0, 242, 254, 0.12)', color: '#00f2fe' }}>
              <Users size={18} />
            </div>
          </div>
          <div className="metric-value">{totalLeads}</div>
          <div className="metric-trend trend-up">
            <TrendingUp size={14} /> +24% this week (Global Scrapers)
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span>Outreach Contacted</span>
            <div className="metric-icon-box" style={{ background: 'rgba(139, 92, 246, 0.12)', color: '#8b5cf6' }}>
              <Send size={18} />
            </div>
          </div>
          <div className="metric-value">{contactedLeads}</div>
          <div className="metric-trend trend-up">
            <TrendingUp size={14} /> 68.4% Open Rate Average
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span>AI Replies & Intent</span>
            <div className="metric-icon-box" style={{ background: 'rgba(16, 185, 129, 0.12)', color: '#10b981' }}>
              <MailCheck size={18} />
            </div>
          </div>
          <div className="metric-value">{repliedLeads}</div>
          <div className="metric-trend trend-up">
            <TrendingUp size={14} /> 21.8% Response Rate
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span>Meetings Scheduled</span>
            <div className="metric-icon-box" style={{ background: 'rgba(56, 189, 248, 0.12)', color: '#38bdf8' }}>
              <CalendarCheck size={18} />
            </div>
          </div>
          <div className="metric-value">{scheduledMeetings}</div>
          <div className="metric-trend trend-up">
            <Sparkles size={14} /> 100% Calendar Sync Ready
          </div>
        </div>
      </div>

      {/* Main Charts Area */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', marginBottom: '1.75rem' }}>
        
        {/* Growth & Outreach Performance Chart */}
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Lead Generation & Outreach Velocity</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Daily leads scraped vs outreach emails sent & replies</p>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.75rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#00f2fe' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#00f2fe' }}></span> Leads
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#8b5cf6' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#8b5cf6' }}></span> Emails Sent
              </span>
            </div>
          </div>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <AreaChart data={performanceData}>
                <defs>
                  <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00f2fe" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#00f2fe" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorSent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip 
                  contentStyle={{ background: '#0f172a', borderColor: 'rgba(0,242,254,0.3)', borderRadius: '10px' }} 
                  itemStyle={{ color: '#f8fafc' }}
                />
                <Area type="monotone" dataKey="leads" stroke="#00f2fe" strokeWidth={2} fillOpacity={1} fill="url(#colorLeads)" />
                <Area type="monotone" dataKey="sent" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorSent)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Global Geographic Distribution */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.25rem' }}>Global Lead Coverage</h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>Scraped leads by continent</p>
          
          <div style={{ width: '100%', height: 170, display: 'flex', justifyContent: 'center' }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={geoData} innerRadius={45} outerRadius={70} paddingAngle={5} dataKey="value">
                  {geoData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#0f172a', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginTop: '0.5rem' }}>
            {geoData.map((g, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: g.color }}></span>
                <span>{g.name} ({g.value}%)</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Bottom Grid: Active Campaigns + Real-Time Activity Feed */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>

        {/* Active Campaigns Overview */}
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Active Outreach Sequences</h3>
            <button className="btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem' }} onClick={() => onNavigate('campaigns')}>
              View All
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {campaigns.map(camp => (
              <div key={camp.id} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{camp.name}</span>
                  <span className="status-badge" style={{ background: 'rgba(34, 197, 94, 0.15)', color: '#4ade80' }}>
                    <span className="dot-pulse" style={{ width: 6, height: 6 }}></span> {camp.status}
                  </span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem', textAlign: 'center', background: '#0b111e', padding: '0.5rem', borderRadius: '8px', fontSize: '0.78rem' }}>
                  <div>
                    <div style={{ color: 'var(--text-subtle)' }}>Sent</div>
                    <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{camp.sentCount}</div>
                  </div>
                  <div>
                    <div style={{ color: 'var(--text-subtle)' }}>Open Rate</div>
                    <div style={{ fontWeight: 700, color: '#00f2fe' }}>{camp.openRate}</div>
                  </div>
                  <div>
                    <div style={{ color: 'var(--text-subtle)' }}>Reply Rate</div>
                    <div style={{ fontWeight: 700, color: '#10b981' }}>{camp.replyRate}</div>
                  </div>
                  <div>
                    <div style={{ color: 'var(--text-subtle)' }}>Meetings</div>
                    <div style={{ fontWeight: 700, color: '#8b5cf6' }}>{camp.meetingsBooked}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Real-time Activity Feed */}
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Live Activity Feed</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <Clock size={12} /> Auto Sync
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {recentActivities.map((act, i) => (
              <div key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', padding: '0.65rem', borderRadius: '10px', background: 'rgba(255,255,255,0.02)' }}>
                <div style={{ 
                  width: 32, height: 32, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  background: act.type === 'meeting_booked' ? 'rgba(0,242,254,0.15)' : act.type === 'reply_received' ? 'rgba(16,185,129,0.15)' : 'rgba(139,92,246,0.15)',
                  color: act.type === 'meeting_booked' ? '#00f2fe' : act.type === 'reply_received' ? '#10b981' : '#8b5cf6'
                }}>
                  {act.type === 'meeting_booked' ? <CalendarCheck size={16} /> : act.type === 'reply_received' ? <MailCheck size={16} /> : <Send size={16} />}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)' }}>
                    {act.leadName} <span style={{ color: 'var(--text-subtle)', fontWeight: 400 }}>({act.company})</span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>{act.text}</div>
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-subtle)', whiteSpace: 'nowrap' }}>{act.timestamp}</div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
