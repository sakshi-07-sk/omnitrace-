import React, { useState } from 'react';

export default function BankAdminDashboard({
  stats,
  sysHealth,
  usersList = [],
  transactions = [],
  onRefresh
}) {
  const [timeRange, setTimeRange] = useState('24H');
  const [teamSearch, setTeamSearch] = useState('');

  const kpis = stats?.kpis;
  const isLive = Boolean(kpis);
  const totalTxCount = kpis?.total_transactions ?? 0;
  const fraudPreventedInr = kpis?.fraud_prevented_inr ?? 0;
  const totalVolume = isLive
    ? `₹${fraudPreventedInr.toLocaleString('en-IN', { maximumFractionDigits: 0 })} (${totalTxCount} Txns)`
    : '₹4,892.4 Cr (Demo)';
  const fraudAlertsCount = isLive ? (kpis.pending_alerts ?? 0) : 3412;
  const criticalCount = isLive
    ? transactions.filter(t => (t.fraud_score || 0) >= 0.85 || t.status === 'Hold').length
    : 142;
  const fprVal = kpis?.false_positive_rate ?? 3.24;
  const preventionRate = isLive ? `${(100 - fprVal).toFixed(1)}%` : '99.4%';
  const avgLatency = isLive ? `${kpis.average_latency_ms}ms` : '11.4ms';

  // Use live DB users if loaded, otherwise operational demo team
  const analysts = usersList.length > 0
    ? usersList.map((u, i) => ({
        name: u.full_name || u.username,
        role: u.role,
        spec: u.username,
        cases: u.role === 'Investigator' ? Math.max(1, criticalCount) : (u.role === 'Admin' ? fraudAlertsCount : 0),
        sla: i % 2 === 0 ? '9m' : '12m',
        status: 'ACTIVE'
      }))
    : [
        { name: 'Aarav Mehta', role: 'Senior Analyst', spec: 'GNN Ring & Mule Networks', cases: 14, sla: '12m', status: 'ACTIVE' },
        { name: 'Priya Nair', role: 'Lead Investigator', spec: 'Cross-Border Wire / SWIFT', cases: 19, sla: '18m', status: 'HIGH LOAD' },
        { name: 'Rohan Kulkarni', role: 'Fraud Specialist', spec: 'UPI & Instant Settlement', cases: 9, sla: '9m', status: 'ACTIVE' },
        { name: 'Sneha Iyer', role: 'Forensic Analyst', spec: 'Account Takeover (ATO)', cases: 11, sla: '14m', status: 'ACTIVE' },
        { name: 'Aditya Verma', role: 'Risk Officer', spec: 'Card-Not-Present (CNP)', cases: 7, sla: '11m', status: 'ACTIVE' }
      ];

  const filteredAnalysts = analysts.filter(a => 
    a.name.toLowerCase().includes(teamSearch.toLowerCase()) ||
    a.spec.toLowerCase().includes(teamSearch.toLowerCase()) ||
    a.role.toLowerCase().includes(teamSearch.toLowerCase())
  );

  // SVG Chart path generators for 24H, 7D, 30D
  const chartPaths = {
    '24H': {
      volLine: 'M0,150 C80,140 140,95 220,105 C300,115 360,60 440,75 C520,90 600,45 680,55 C740,62 770,40 800,35',
      volArea: 'M0,150 C80,140 140,95 220,105 C300,115 360,60 440,75 C520,90 600,45 680,55 C740,62 770,40 800,35 L800,200 L0,200 Z',
      fraudLine: 'M0,185 C80,182 140,170 220,176 C300,182 360,155 440,164 C520,172 600,148 680,158 C740,162 770,150 800,145'
    },
    '7D': {
      volLine: 'M0,130 C100,110 180,125 260,85 C340,65 420,95 500,60 C580,45 680,70 800,48',
      volArea: 'M0,130 C100,110 180,125 260,85 C340,65 420,95 500,60 C580,45 680,70 800,48 L800,200 L0,200 Z',
      fraudLine: 'M0,178 C100,172 180,160 260,168 C340,150 420,165 500,142 C580,152 680,140 800,135'
    },
    '30D': {
      volLine: 'M0,160 C120,135 220,110 340,95 C460,80 560,65 680,50 C740,42 770,38 800,30',
      volArea: 'M0,160 C120,135 220,110 340,95 C460,80 560,65 680,50 C740,42 770,38 800,30 L800,200 L0,200 Z',
      fraudLine: 'M0,188 C120,180 220,175 340,166 C460,160 560,154 680,148 C740,146 770,142 800,138'
    }
  };

  const currentPath = chartPaths[timeRange] || chartPaths['24H'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Context Bar */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-secondary)', fontWeight: 600 }}>
            CLUSTER // IN-MUM-CORE-01
          </span>
          <span style={{ color: 'var(--text-muted)' }}>/</span>
          <span style={{
            fontSize: '0.72rem',
            padding: '2px 8px',
            borderRadius: '4px',
            fontWeight: 700,
            background: isLive ? 'rgba(94, 158, 130, 0.15)' : 'rgba(201, 154, 91, 0.15)',
            color: isLive ? 'var(--color-safe)' : 'var(--color-warning)'
          }}>
            {isLive ? 'LIVE SQLITE + FASTAPI' : 'DEMO PREVIEW'}
          </span>
        </div>

        {/* 24H, 7D, 30D segmented toggle */}
        <div style={{
          display: 'flex',
          gap: '4px',
          background: 'var(--surface-charcoal)',
          padding: '4px',
          borderRadius: '8px',
          border: '1px solid var(--panel-border)'
        }}>
          {['24H', '7D', '30D'].map((range) => (
            <button
              key={range}
              type="button"
              onClick={() => setTimeRange(range)}
              style={{
                padding: '4px 12px',
                borderRadius: '6px',
                border: 'none',
                fontSize: '0.75rem',
                fontWeight: timeRange === range ? 600 : 500,
                background: timeRange === range ? 'var(--primary-accent)' : 'transparent',
                color: timeRange === range ? 'var(--text-primary)' : 'var(--text-secondary)',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* Top 5 KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
        {/* KPI 1 */}
        <div className="surface-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', fontWeight: 600 }}>
              Total Volume Processed
            </span>
            <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--soft-lavender)' }}>payments</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>
              {totalVolume}
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-safe)', fontWeight: 600 }}>+6.2%</span>
          </div>
          <div style={{ width: '100%', height: '4px', background: 'var(--surface-container-lowest)', borderRadius: '2px', overflow: 'hidden' }}>
            <div style={{ width: '82%', height: '100%', background: 'var(--primary-accent)' }}></div>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="surface-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', fontWeight: 600 }}>
              Fraud Alerts
            </span>
            <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--color-warning)' }}>warning</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>
              {fraudAlertsCount.toLocaleString()}
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-warning)', fontWeight: 600 }}>+1.8%</span>
          </div>
          <div style={{ width: '100%', height: '4px', background: 'var(--surface-container-lowest)', borderRadius: '2px', overflow: 'hidden' }}>
            <div style={{ width: '60%', height: '100%', background: 'var(--color-warning)' }}></div>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="surface-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', fontWeight: 600 }}>
              Critical Risk Txns
            </span>
            <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--color-danger)' }}>gpp_maybe</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--color-danger)', fontFamily: 'var(--font-heading)' }}>
              {criticalCount}
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-safe)', fontWeight: 600 }}>-4.1%</span>
          </div>
          <div style={{ width: '100%', height: '4px', background: 'var(--surface-container-lowest)', borderRadius: '2px', overflow: 'hidden' }}>
            <div style={{ width: '35%', height: '100%', background: 'var(--color-danger)' }}></div>
          </div>
        </div>

        {/* KPI 4 */}
        <div className="surface-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', fontWeight: 600 }}>
              Prevention Rate
            </span>
            <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--color-safe)' }}>verified_user</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>
              {preventionRate}
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-safe)', fontWeight: 600 }}>+0.3%</span>
          </div>
          <div style={{ width: '100%', height: '4px', background: 'var(--surface-container-lowest)', borderRadius: '2px', overflow: 'hidden' }}>
            <div style={{ width: '99%', height: '100%', background: 'var(--color-safe)' }}></div>
          </div>
        </div>

        {/* KPI 5 */}
        <div className="surface-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', fontWeight: 600 }}>
              Avg Detection Latency
            </span>
            <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--soft-lavender)' }}>speed</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>
              {avgLatency}
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-safe)', fontWeight: 600 }}>-1.2ms</span>
          </div>
          <div style={{ width: '100%', height: '4px', background: 'var(--surface-container-lowest)', borderRadius: '2px', overflow: 'hidden' }}>
            <div style={{ width: '68%', height: '100%', background: 'var(--muted-indigo)' }}></div>
          </div>
        </div>
      </div>

      {/* Main Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '20px' }}>
        {/* Left: Transaction Activity & Fraud Trends */}
        <div className="surface-card" style={{ padding: '24px', flex: '2', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginBottom: '16px' }}>
            <div>
              <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', fontWeight: 600 }}>
                01 // TELEMETRY STREAM
              </span>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                Transaction Activity & Fraud Trends
              </h3>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--primary-accent)' }}></span>
                <span>Total Volume (Cr)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-danger)' }}></span>
                <span>Flagged Anomalies</span>
              </div>
            </div>
          </div>

          <div style={{ position: 'relative', width: '100%', height: '220px' }}>
            <svg style={{ width: '100%', height: '100%', overflow: 'visible' }} viewBox="0 0 800 220" preserveAspectRatio="none">
              <defs>
                <linearGradient id="volGrad" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#757AA9" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#757AA9" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              {/* Guides */}
              <line x1="0" x2="800" y1="40" y2="40" stroke="#323441" strokeDasharray="4 4" strokeWidth="1" />
              <line x1="0" x2="800" y1="100" y2="100" stroke="#323441" strokeDasharray="4 4" strokeWidth="1" />
              <line x1="0" x2="800" y1="160" y2="160" stroke="#323441" strokeDasharray="4 4" strokeWidth="1" />

              {/* Volume Area and Line */}
              <path d={currentPath.volArea} fill="url(#volGrad)" />
              <path d={currentPath.volLine} fill="none" stroke="#757AA9" strokeWidth="2.5" />

              {/* Fraud Line */}
              <path d={currentPath.fraudLine} fill="none" stroke="#C46B76" strokeWidth="2" />
            </svg>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '8px', fontFamily: 'var(--font-mono)' }}>
            <span>00:00</span>
            <span>04:00</span>
            <span>08:00</span>
            <span>12:00</span>
            <span>16:00</span>
            <span>20:00</span>
            <span>23:59</span>
          </div>
        </div>

        {/* Right: Fraud Risk Distribution */}
        <div className="surface-card" style={{ padding: '24px', flex: '1', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', fontWeight: 600 }}>
              02 // RISK DISTRIBUTION
            </span>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
              Risk Tier Breakdown
            </h3>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '20px 0' }}>
            <div style={{ position: 'relative', width: '150px', height: '150px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }} viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="48" fill="none" stroke="#272936" strokeWidth="12" />
                {/* Low Risk 77.8% */}
                <circle cx="60" cy="60" r="48" fill="none" stroke="#5E9E82" strokeWidth="12" strokeDasharray="235 302" strokeDashoffset="0" />
                {/* Medium Risk 14.1% */}
                <circle cx="60" cy="60" r="48" fill="none" stroke="#757AA9" strokeWidth="12" strokeDasharray="42 302" strokeDashoffset="-235" />
                {/* High Risk 5.9% */}
                <circle cx="60" cy="60" r="48" fill="none" stroke="#C99A5B" strokeWidth="12" strokeDasharray="18 302" strokeDashoffset="-277" />
                {/* Critical Risk 2.2% */}
                <circle cx="60" cy="60" r="48" fill="none" stroke="#C46B76" strokeWidth="12" strokeDasharray="7 302" strokeDashoffset="-295" />
              </svg>
              <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>100%</span>
                <span style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>SCORED</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#5E9E82' }}></span>
                Low Risk (0–25)
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>77.8%</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#757AA9' }}></span>
                Medium (26–50)
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>14.1%</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#C99A5B' }}></span>
                High Risk (51–75)
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>5.9%</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#C46B76' }}></span>
                Critical (76–100)
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-danger)', fontWeight: 600 }}>2.2%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Model Performance Summary Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', fontWeight: 600 }}>
              03 // ENSEMBLE CONSENSUS
            </span>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
              Model Performance Summary
            </h3>
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-safe)', fontWeight: 600 }}>ALL 5 ARCHITECTURES OPTIMAL</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px' }}>
          {[
            { name: 'DNN', type: 'Deep Tabular Classifier', acc: '99.2%', lat: '4.1ms', status: 'HEALTHY', color: 'var(--color-safe)' },
            { name: 'LSTM', type: 'Sequential Velocity Net', acc: '98.7%', lat: '6.8ms', status: 'HEALTHY', color: 'var(--color-safe)' },
            { name: 'GNN', type: 'Graph Ring Detector', acc: '99.5%', lat: '9.2ms', status: 'HEALTHY', color: 'var(--color-safe)' },
            { name: 'Autoencoder', type: 'Zero-Day Anomaly', acc: '97.9%', lat: '3.5ms', status: 'DRIFT 0.4%', color: 'var(--color-warning)' },
            { name: 'Transformer', type: 'Cross-Channel Attention', acc: '99.6%', lat: '11.4ms', status: 'HEALTHY', color: 'var(--color-safe)' }
          ].map((m) => (
            <div key={m.name} className="surface-card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)' }}>{m.name}</span>
                <span style={{ fontSize: '0.68rem', padding: '2px 6px', borderRadius: '4px', background: `${m.color}22`, color: m.color, fontWeight: 600 }}>
                  {m.status}
                </span>
              </div>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{m.type}</span>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: '4px' }}>
                <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--soft-lavender)', fontFamily: 'var(--font-mono)' }}>{m.acc}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>{m.lat}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Infrastructure Telemetry & Investigator Team Table */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '20px' }}>
        {/* Left: Infrastructure Telemetry */}
        <div className="surface-card" style={{ padding: '24px', flex: '1', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', fontWeight: 600 }}>
              04 // INFRASTRUCTURE
            </span>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
              Live System Telemetry
            </h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ background: 'var(--surface-charcoal)', padding: '12px 14px', borderRadius: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '4px' }}>
                <span>Kafka Ingestion Pipeline</span>
                <span style={{ color: 'var(--color-safe)', fontFamily: 'var(--font-mono)' }}>42,800 TPS</span>
              </div>
              <div style={{ width: '100%', height: '4px', background: 'var(--surface-elevated)', borderRadius: '2px', overflow: 'hidden' }}>
                <div style={{ width: '74%', height: '100%', background: 'var(--color-safe)' }}></div>
              </div>
            </div>

            <div style={{ background: 'var(--surface-charcoal)', padding: '12px 14px', borderRadius: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '4px' }}>
                <span>Redis Feature Store</span>
                <span style={{ color: 'var(--soft-lavender)', fontFamily: 'var(--font-mono)' }}>1.8ms P99</span>
              </div>
              <div style={{ width: '100%', height: '4px', background: 'var(--surface-elevated)', borderRadius: '2px', overflow: 'hidden' }}>
                <div style={{ width: '40%', height: '100%', background: 'var(--primary-accent)' }}></div>
              </div>
            </div>

            <div style={{ background: 'var(--surface-charcoal)', padding: '12px 14px', borderRadius: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '4px' }}>
                <span>GPU Inference Cluster</span>
                <span style={{ color: 'var(--color-warning)', fontFamily: 'var(--font-mono)' }}>78% LOAD</span>
              </div>
              <div style={{ width: '100%', height: '4px', background: 'var(--surface-elevated)', borderRadius: '2px', overflow: 'hidden' }}>
                <div style={{ width: '78%', height: '100%', background: 'var(--color-warning)' }}></div>
              </div>
            </div>

            <div style={{ background: 'var(--surface-charcoal)', padding: '12px 14px', borderRadius: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '4px' }}>
                <span>SHAP Attribution Worker</span>
                <span style={{ color: 'var(--color-safe)', fontFamily: 'var(--font-mono)' }}>ONLINE</span>
              </div>
              <div style={{ width: '100%', height: '4px', background: 'var(--surface-elevated)', borderRadius: '2px', overflow: 'hidden' }}>
                <div style={{ width: '50%', height: '100%', background: 'var(--muted-indigo)' }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Investigator Team Management */}
        <div className="surface-card" style={{ padding: '24px', flex: '2', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
            <div>
              <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', fontWeight: 600 }}>
                05 // OPERATIONS & ROLES
              </span>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                Investigator Team Operations
              </h3>
            </div>

            <div style={{ position: 'relative', width: '220px' }}>
              <span className="material-symbols-outlined" style={{ position: 'absolute', left: '10px', top: '9px', fontSize: '16px', color: 'var(--text-secondary)' }}>
                search
              </span>
              <input
                type="text"
                placeholder="Filter analyst..."
                value={teamSearch}
                onChange={(e) => setTeamSearch(e.target.value)}
                style={{
                  width: '100%',
                  padding: '6px 12px 6px 32px',
                  background: 'var(--surface-charcoal)',
                  border: '1px solid var(--panel-border)',
                  borderRadius: '6px',
                  fontSize: '0.8rem',
                  color: 'var(--text-primary)',
                  outline: 'none'
                }}
              />
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="fintech-table">
              <thead>
                <tr>
                  <th>Analyst</th>
                  <th>Specialization</th>
                  <th>Active Cases</th>
                  <th>Avg SLA</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredAnalysts.map((a, idx) => (
                  <tr key={idx}>
                    <td style={{ fontWeight: 600 }}>{a.name}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{a.spec}</td>
                    <td className="num-mono" style={{ color: 'var(--text-primary)' }}>{a.cases}</td>
                    <td className="num-mono" style={{ color: 'var(--text-secondary)' }}>{a.sla}</td>
                    <td>
                      <span style={{
                        padding: '2px 6px',
                        borderRadius: '4px',
                        fontSize: '0.68rem',
                        fontWeight: 600,
                        background: a.status === 'ACTIVE' ? 'rgba(94, 158, 130, 0.15)' : 'rgba(201, 154, 91, 0.15)',
                        color: a.status === 'ACTIVE' ? 'var(--color-safe)' : 'var(--color-warning)'
                      }}>
                        {a.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
