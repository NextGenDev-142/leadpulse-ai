import React, { useState } from 'react';
import { 
  Globe, Search, Filter, Play, CheckCircle2, ShieldCheck, Mail, Phone, 
  Linkedin, ExternalLink, ArrowRight, UserPlus, Download, Sparkles, Terminal, RefreshCw
} from 'lucide-react';
import axios from 'axios';

const countriesList = [
  "Worldwide (All)", "United States", "United Kingdom", "Germany", "France", 
  "Australia", "Japan", "Canada", "Singapore", "United Arab Emirates", 
  "India", "Brazil", "Netherlands", "Switzerland"
];

const industriesList = [
  "SaaS & Software", "Real Estate & PropTech", "E-Commerce & D2C", 
  "Healthcare & Biotech", "Digital Marketing & Agency", "Fintech & Banking", 
  "Logistics & Freight", "Cybersecurity", "Manufacturing & Construction"
];

const titlesList = [
  "CEO & Founder", "VP of Sales / CRO", "Chief Marketing Officer (CMO)", 
  "Chief Technology Officer (CTO)", "Head of Growth", "Managing Director", "Sales Director"
];

export default function LeadScraper({ onLeadsImported }) {
  const [query, setQuery] = useState('SaaS companies looking for sales automation');
  const [country, setCountry] = useState('United States');
  const [city, setCity] = useState('');
  const [industry, setIndustry] = useState('SaaS & Software');
  const [jobTitle, setJobTitle] = useState('CEO & Founder');
  const [sourceEngine, setSourceEngine] = useState('Multi-Engine AI Matrix');
  const [leadLimit, setLeadLimit] = useState(6);

  const [isScraping, setIsScraping] = useState(false);
  const [logs, setLogs] = useState([]);
  const [scrapedResults, setScrapedResults] = useState([]);
  const [importedStatus, setImportedStatus] = useState(null);

  const handleStartScrape = async () => {
    setIsScraping(true);
    setLogs([]);
    setScrapedResults([]);
    setImportedStatus(null);

    const addLog = (msg, type = 'info') => {
      const time = new Date().toLocaleTimeString();
      setLogs(prev => [...prev, { time, msg, type }]);
    };

    addLog(`Initiating LeadPulse Global Scraper Matrix...`, 'info');
    addLog(`Targeting: Region [${country}] | Industry [${industry}] | Role [${jobTitle}]`, 'info');
    
    setTimeout(() => addLog(`Connecting to Web Search & Domain MX Verification Proxy...`, 'info'), 400);
    setTimeout(() => addLog(`Querying search indexes & extracting company domains...`, 'info'), 900);
    setTimeout(() => addLog(`Parsing executive contact pages & verified business emails...`, 'info'), 1500);

    try {
      const res = await axios.post('/api/leads/scrape', {
        query,
        country: country === 'Worldwide (All)' ? '' : country,
        city,
        industry,
        jobTitle,
        source: sourceEngine,
        limit: leadLimit
      });

      setTimeout(() => {
        if (res.data && res.data.leads) {
          setScrapedResults(res.data.leads);
          addLog(`Success! Extracted ${res.data.leads.length} verified leads with high quality score.`, 'success');
        }
        setIsScraping(false);
      }, 2200);

    } catch (err) {
      console.error("Scrape error:", err);
      addLog(`Error executing scraper: ${err.message}`, 'warn');
      setIsScraping(false);
    }
  };

  const handleImportToCRM = async (leadsToImport = scrapedResults) => {
    if (!leadsToImport || leadsToImport.length === 0) return;
    try {
      const res = await axios.post('/api/leads/import', { leads: leadsToImport });
      if (res.data && res.data.success) {
        setImportedStatus(`Successfully imported ${res.data.addedCount} new leads to CRM pipeline!`);
        if (onLeadsImported) onLeadsImported();
      }
    } catch (err) {
      console.error("Import error:", err);
    }
  };

  const exportCSV = () => {
    if (scrapedResults.length === 0) return;
    const headers = "Name,Title,Company,Email,Phone,Website,Country,City,Industry,Score\n";
    const rows = scrapedResults.map(l => 
      `"${l.name}","${l.title}","${l.company}","${l.email}","${l.phone}","${l.website}","${l.country}","${l.city}","${l.industry}","${l.score}"`
    ).join("\n");
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leads_scraped_${country}_${Date.now()}.csv`;
    a.click();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Global Lead Finder & Scraper</h1>
          <p className="page-subtitle">Extract verified B2B contacts, emails, and phone numbers from anywhere in the world</p>
        </div>
      </div>

      {/* Scraper Parameters Input Matrix */}
      <div className="glass-card glow-hover" style={{ marginBottom: '1.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
          <Globe className="text-cyan" size={20} style={{ color: '#00f2fe' }} />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Scraping Query & Targeting Matrix</h3>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '1.25rem' }}>
          
          <div className="input-group">
            <label className="input-label">Target Region / Country</label>
            <select className="select-field" value={country} onChange={(e) => setCountry(e.target.value)}>
              {countriesList.map((c, i) => (
                <option key={i} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="input-group">
            <label className="input-label">Target City / State (Optional)</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="e.g. San Francisco, London, Munich" 
              value={city} 
              onChange={(e) => setCity(e.target.value)} 
            />
          </div>

          <div className="input-group">
            <label className="input-label">Industry Sector</label>
            <select className="select-field" value={industry} onChange={(e) => setIndustry(e.target.value)}>
              {industriesList.map((ind, i) => (
                <option key={i} value={ind}>{ind}</option>
              ))}
            </select>
          </div>

          <div className="input-group">
            <label className="input-label">Executive Job Title</label>
            <select className="select-field" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)}>
              {titlesList.map((t, i) => (
                <option key={i} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div className="input-group">
            <label className="input-label">Scraper Engine Mode</label>
            <select className="select-field" value={sourceEngine} onChange={(e) => setSourceEngine(e.target.value)}>
              <option value="Multi-Engine AI Matrix">Multi-Engine AI Matrix (Recommended)</option>
              <option value="Google Search & MX Checker">Google Search & MX Checker</option>
              <option value="Google Maps Business Directory">Google Maps Business Directory</option>
              <option value="Global B2B Directory Extractor">Global B2B Directory Extractor</option>
            </select>
          </div>

          <div className="input-group">
            <label className="input-label">Leads Quantity Limit</label>
            <select className="select-field" value={leadLimit} onChange={(e) => setLeadLimit(e.target.value)}>
              <option value={4}>4 Leads (Quick Test)</option>
              <option value={6}>6 Leads (Standard Batch)</option>
              <option value={10}>10 Leads (Deep Extraction)</option>
            </select>
          </div>

        </div>

        <div className="input-group" style={{ marginBottom: '1.25rem' }}>
          <label className="input-label">Custom Keyword / Search Query Prompt</label>
          <input 
            type="text" 
            className="input-field" 
            placeholder="e.g. B2B SaaS software companies seeking outbound sales" 
            value={query} 
            onChange={(e) => setQuery(e.target.value)} 
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-subtle)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <ShieldCheck size={16} style={{ color: '#10b981' }} /> Automatic Email MX Verification & Deliverability Score Filter
          </span>
          <button className="btn-primary" onClick={handleStartScrape} disabled={isScraping}>
            {isScraping ? (
              <>
                <RefreshCw size={16} className="spin" style={{ animation: 'spin 1s linear infinite' }} /> Scraping World Web...
              </>
            ) : (
              <>
                <Sparkles size={16} /> Run Global Scraper Matrix
              </>
            )}
          </button>
        </div>
      </div>

      {/* Scraper Terminal Output Logs */}
      {logs.length > 0 && (
        <div style={{ marginBottom: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>
            <Terminal size={16} style={{ color: '#00f2fe' }} /> Live Extraction Console Output
          </div>
          <div className="scraper-console">
            {logs.map((l, idx) => (
              <div key={idx} className="console-line">
                <span className="console-time">[{l.time}]</span>
                <span className={l.type === 'success' ? 'console-success' : l.type === 'warn' ? 'console-warn' : 'console-info'}>
                  {l.msg}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Notification Toast */}
      {importedStatus && (
        <div style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.4)', borderRadius: '12px', padding: '0.85rem 1.25rem', marginBottom: '1.5rem', color: '#34d399', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
            <CheckCircle2 size={18} /> {importedStatus}
          </span>
          <button className="btn-secondary" style={{ padding: '0.25rem 0.65rem', fontSize: '0.78rem' }} onClick={() => setImportedStatus(null)}>Dismiss</button>
        </div>
      )}

      {/* Scraped Results Display */}
      {scrapedResults.length > 0 && (
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Discovered Leads ({scrapedResults.length})</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Verified B2B Decision Makers ready for outreach</p>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button className="btn-secondary" onClick={exportCSV}>
                <Download size={16} /> Export CSV
              </button>
              <button className="btn-primary" onClick={() => handleImportToCRM(scrapedResults)}>
                <UserPlus size={16} /> Import All to CRM
              </button>
            </div>
          </div>

          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Lead Name & Title</th>
                  <th>Company & Industry</th>
                  <th>Contact Info</th>
                  <th>Location</th>
                  <th>Quality Score</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {scrapedResults.map((lead) => (
                  <tr key={lead.id}>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{lead.name}</div>
                      <div style={{ fontSize: '0.78rem', color: '#00f2fe' }}>{lead.title}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{lead.company}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-subtle)' }}>{lead.industry} • {lead.employees} emp</div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem', color: 'var(--text-main)' }}>
                        <Mail size={13} style={{ color: '#38bdf8' }} /> {lead.email}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                        <Phone size={13} style={{ color: '#10b981' }} /> {lead.phone}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{lead.country}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-subtle)' }}>{lead.city}</div>
                    </td>
                    <td>
                      <span className="status-badge" style={{ background: 'rgba(0,242,254,0.12)', color: '#00f2fe', borderColor: 'rgba(0,242,254,0.3)' }}>
                        <ShieldCheck size={13} /> {lead.score}/100 Verified
                      </span>
                    </td>
                    <td>
                      <button 
                        className="btn-secondary" 
                        style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem' }}
                        onClick={() => handleImportToCRM([lead])}
                      >
                        + Add to CRM
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
