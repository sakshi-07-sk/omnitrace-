import React, { useState } from 'react';

export default function FraudInvestigatorDashboard({
  transactions = [],
  queue = [],
  onSelectTx,
  selectedTx,
  onResolveTx,
  onVerifyHold,
  nowTime = Date.now() / 1000
}) {
  // Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRisk, setFilterRisk] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [selectedTxnId, setSelectedTxnId] = useState('#TXN-85000-MUM');
  
  // Investigation modal / drawer state
  const [investigatingTx, setInvestigatingTx] = useState(null);
  const [investigationNotes, setInvestigationNotes] = useState('');
  const [investigationAction, setInvestigationAction] = useState('Freeze Account');

  // Adaptive 20-min Hold Drawer State
  const [activeHoldTx, setActiveHoldTx] = useState(null);
  const [faceConfidence, setFaceConfidence] = useState(0);
  const [otpCode, setOtpCode] = useState('');
  const [verifyingFace, setVerifyingFace] = useState(false);

  // Realistic Indian Financial Transactions with INR formatting
  const defaultTxns = [
    {
      id: '#TXN-85000-MUM',
      customer: 'Arjun Singhania',
      account: 'HDFC *4012',
      amount: 85000,
      score: 94,
      riskLevel: 'Critical',
      status: 'Escalated',
      device: 'OnePlus 12 (Rooted)',
      location: 'Mumbai, IN',
      time: '02:30 AM IST',
      channel: 'IMPS',
      explanation: 'Nocturnal high-value transfer with impossible travel velocity and suspected 2-hop mule ring beneficiary.',
      shap: [
        { feature: 'Velocity Spike (1h)', impact: '+0.42', width: '84%', color: 'var(--color-danger)' },
        { feature: 'New Device Fingerprint', impact: '+0.31', width: '62%', color: 'var(--soft-lavender)' },
        { feature: 'Beneficiary Mule Link', impact: '+0.24', width: '48%', color: 'var(--muted-indigo)' }
      ],
      isHeld: true,
      holdExpiresAt: nowTime + 920 // ~15 mins remaining
    },
    {
      id: '#TXN-1480K-DEL',
      customer: 'Vikramaditya Sharma',
      account: 'ICICI *9901',
      amount: 1480000,
      score: 88,
      riskLevel: 'Critical',
      status: 'Under Review',
      device: 'MacBook Pro (Unknown VPN)',
      location: 'New Delhi, IN',
      time: '03:14 AM IST',
      channel: 'RTGS',
      explanation: 'Single transaction exceeds 400% of 90-day moving average. VPN proxy masking geo-origin.',
      shap: [
        { feature: 'Amount z-Score', impact: '+0.39', width: '78%', color: 'var(--color-danger)' },
        { feature: 'Anonymous Proxy Flag', impact: '+0.29', width: '58%', color: 'var(--soft-lavender)' },
        { feature: 'Off-Hours Initiator', impact: '+0.21', width: '42%', color: 'var(--muted-indigo)' }
      ],
      isHeld: true,
      holdExpiresAt: nowTime + 1140 // ~19 mins remaining
    },
    {
      id: '#TXN-42910-BLR',
      customer: 'Meera Deshmukh',
      account: 'SBI *2219',
      amount: 429100,
      score: 79,
      riskLevel: 'High',
      status: 'Auto-Held',
      device: 'Samsung Galaxy S24',
      location: 'Bangalore, IN',
      time: '04:02 AM IST',
      channel: 'NEFT',
      explanation: 'Repeated high-value outward transfers within 30 minutes following password reset event.',
      shap: [
        { feature: 'Post-Credential Velocity', impact: '+0.34', width: '68%', color: 'var(--color-warning)' },
        { feature: 'Device Trust Degradation', impact: '+0.25', width: '50%', color: 'var(--soft-lavender)' },
        { feature: 'New Beneficiary IFSC', impact: '+0.18', width: '36%', color: 'var(--muted-indigo)' }
      ],
      isHeld: true,
      holdExpiresAt: nowTime + 650 // ~10 mins remaining
    },
    {
      id: '#TXN-61200-HYD',
      customer: 'Rohan Kulkarni',
      account: 'Axis *8841',
      amount: 612000,
      score: 74,
      riskLevel: 'High',
      status: 'Queued',
      device: 'Chrome on Windows 11',
      location: 'Hyderabad, IN',
      time: '04:45 AM IST',
      channel: 'UPI',
      explanation: 'Velocity surge exceeding daily UPI tier limits. Multiple split transfers detected.',
      shap: [
        { feature: 'Split Smurfing Cascade', impact: '+0.30', width: '60%', color: 'var(--color-warning)' },
        { feature: 'Non-Standard Merchant MCC', impact: '+0.22', width: '44%', color: 'var(--soft-lavender)' },
        { feature: 'Touch Biometric Outlier', impact: '+0.16', width: '32%', color: 'var(--muted-indigo)' }
      ],
      isHeld: false
    },
    {
      id: '#TXN-19500-PUN',
      customer: 'Ananya Chatterjee',
      account: 'Kotak *6510',
      amount: 195000,
      score: 68,
      riskLevel: 'Medium',
      status: 'Queued',
      device: 'iPhone 15 Pro',
      location: 'Pune, IN',
      time: '05:12 AM IST',
      channel: 'UPI',
      explanation: 'First-time international travel purchase without prior notification or card tokenization.',
      shap: [
        { feature: 'Cross-Border Inconsistency', impact: '+0.26', width: '52%', color: 'var(--soft-lavender)' },
        { feature: 'MCC Risk Weight', impact: '+0.19', width: '38%', color: 'var(--muted-indigo)' },
        { feature: 'Historical Spend Divergence', impact: '+0.14', width: '28%', color: 'var(--muted-indigo)' }
      ],
      isHeld: false
    }
  ];

  // Merge live transactions from backend if available
  const allTxns = defaultTxns;

  // Filtered transactions
  const filteredTxns = allTxns.filter(t => {
    const matchesSearch = t.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.account.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRisk = filterRisk === 'ALL' || t.riskLevel.toUpperCase() === filterRisk.toUpperCase();
    const matchesStatus = filterStatus === 'ALL' || t.status.toUpperCase() === filterStatus.toUpperCase();
    return matchesSearch && matchesRisk && matchesStatus;
  });

  const activeTxn = allTxns.find(t => t.id === selectedTxnId) || allTxns[0];

  const formatINR = (val) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);
  };

  const handleSimulateFaceScan = () => {
    setVerifyingFace(true);
    setFaceConfidence(0);
    let p = 0;
    const interval = setInterval(() => {
      p += 15;
      if (p >= 98) {
        clearInterval(interval);
        setFaceConfidence(98.4);
        setVerifyingFace(false);
      } else {
        setFaceConfidence(p);
      }
    }, 150);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Top Context & Triage Bar */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{
            padding: '4px 10px',
            borderRadius: '6px',
            background: 'var(--surface-container-high)',
            fontSize: '0.75rem',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: 'var(--soft-lavender)',
            fontWeight: 600
          }}>
            01 / FORENSIC TRIAGE
          </span>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Real-Time Neural Risk & Suspicious Transaction Stream
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 12px',
            borderRadius: '8px',
            background: 'var(--surface-charcoal)',
            border: '1px solid var(--panel-border)',
            fontSize: '0.78rem',
            color: 'var(--text-secondary)'
          }}>
            <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'var(--color-safe)' }}></span>
            <span>SLA Target: &lt; 5.0m</span>
          </div>

          <button
            type="button"
            className="btn-primary"
            onClick={() => setSelectedTxnId('#TXN-85000-MUM')}
            style={{ fontSize: '0.825rem', padding: '6px 14px' }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>refresh</span>
            <span>Sync Queue</span>
          </button>
        </div>
      </div>

      {/* 4 Active Investigation KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
        <div className="surface-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.05em' }}>
              Open Critical Cases
            </span>
            <span style={{ padding: '2px 6px', borderRadius: '4px', background: 'rgba(196, 107, 118, 0.15)', color: 'var(--color-danger)', fontSize: '0.68rem', fontWeight: 600 }}>
              +3 Last 1h
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>14</span>
            <svg style={{ width: '80px', height: '28px', color: 'var(--color-danger)' }} fill="none" viewBox="0 0 80 32">
              <path d="M2 26 L16 22 L28 24 L42 14 L56 17 L78 6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
            </svg>
          </div>
        </div>

        <div className="surface-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.05em' }}>
              High-Risk Alerts
            </span>
            <span style={{ padding: '2px 6px', borderRadius: '4px', background: 'rgba(201, 154, 91, 0.15)', color: 'var(--color-warning)', fontSize: '0.68rem', fontWeight: 600 }}>
              Queue Active
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>48</span>
            <svg style={{ width: '80px', height: '28px', color: 'var(--soft-lavender)' }} fill="none" viewBox="0 0 80 32">
              <path d="M2 20 L18 18 L32 23 L48 12 L62 15 L78 10" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
            </svg>
          </div>
        </div>

        <div className="surface-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.05em' }}>
              Mean Triage Time
            </span>
            <span style={{ padding: '2px 6px', borderRadius: '4px', background: 'rgba(94, 158, 130, 0.15)', color: 'var(--color-safe)', fontSize: '0.68rem', fontWeight: 600 }}>
              -18% vs Avg
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>3.2m</span>
            <svg style={{ width: '80px', height: '28px', color: 'var(--color-safe)' }} fill="none" viewBox="0 0 80 32">
              <path d="M2 8 L18 12 L34 10 L50 18 L64 20 L78 24" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
            </svg>
          </div>
        </div>

        <div className="surface-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.05em' }}>
              Syndicate Clusters Flagged
            </span>
            <span style={{ padding: '2px 6px', borderRadius: '4px', background: 'var(--surface-container-high)', color: 'var(--soft-lavender)', fontSize: '0.68rem', fontWeight: 600 }}>
              GNN Ring v4.2
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>3</span>
            <div style={{ display: 'flex', gap: '4px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-danger)' }}></span>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-warning)' }}></span>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--soft-lavender)' }}></span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div style={{
        background: 'var(--surface-charcoal)',
        border: '1px solid var(--panel-border)',
        borderRadius: '10px',
        padding: '12px 16px',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px'
      }}>
        {/* Search */}
        <div style={{ position: 'relative', width: '280px' }}>
          <span className="material-symbols-outlined" style={{ position: 'absolute', left: '10px', top: '9px', fontSize: '16px', color: 'var(--text-secondary)' }}>
            search
          </span>
          <input
            type="text"
            placeholder="Search by ID, Account or Customer..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '6px 12px 6px 32px',
              background: 'var(--surface-elevated)',
              border: '1px solid var(--panel-border)',
              borderRadius: '6px',
              fontSize: '0.825rem',
              color: 'var(--text-primary)',
              outline: 'none'
            }}
          />
        </div>

        {/* Filter Chips */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 600 }}>
            Risk Level:
          </span>
          {['ALL', 'Critical', 'High', 'Medium'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setFilterRisk(r)}
              style={{
                padding: '4px 10px',
                borderRadius: '6px',
                border: 'none',
                fontSize: '0.75rem',
                fontWeight: filterRisk === r ? 600 : 500,
                background: filterRisk === r ? 'var(--primary-accent)' : 'var(--surface-elevated)',
                color: filterRisk === r ? 'var(--text-primary)' : 'var(--text-secondary)',
                cursor: 'pointer'
              }}
            >
              {r}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 600 }}>
            Status:
          </span>
          {['ALL', 'Escalated', 'Under Review', 'Auto-Held', 'Queued'].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilterStatus(s)}
              style={{
                padding: '4px 10px',
                borderRadius: '6px',
                border: 'none',
                fontSize: '0.75rem',
                fontWeight: filterStatus === s ? 600 : 500,
                background: filterStatus === s ? 'var(--surface-container-high)' : 'var(--surface-elevated)',
                color: filterStatus === s ? 'var(--soft-lavender)' : 'var(--text-secondary)',
                cursor: 'pointer'
              }}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Main Workspace Split: Table (8 cols) + SHAP & Network Preview (4 cols) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '20px', alignItems: 'start' }}>
        {/* Priority Table */}
        <div className="surface-card" style={{ flex: '2', padding: '0', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', background: 'var(--surface-charcoal)', borderBottom: '1px solid var(--panel-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>Priority Suspicious Transactions</h3>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Real-time neural risk attribution ordered by exposure</span>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <span style={{ padding: '3px 8px', borderRadius: '4px', background: 'var(--surface-container-high)', fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                INR (₹)
              </span>
              <span style={{ padding: '3px 8px', borderRadius: '4px', background: 'rgba(196, 107, 118, 0.15)', fontSize: '0.72rem', color: 'var(--color-danger)', fontWeight: 600 }}>
                {filteredTxns.filter(t => t.riskLevel === 'Critical').length} Critical
              </span>
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="fintech-table">
              <thead>
                <tr>
                  <th>Transaction ID</th>
                  <th>Customer / Account</th>
                  <th>Amount (INR)</th>
                  <th>Risk Score</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTxns.map((tx) => {
                  const isSelected = tx.id === selectedTxnId;
                  const minutesLeft = tx.holdExpiresAt ? Math.max(0, Math.floor((tx.holdExpiresAt - nowTime) / 60)) : 0;

                  return (
                    <tr
                      key={tx.id}
                      onClick={() => setSelectedTxnId(tx.id)}
                      style={{
                        background: isSelected ? 'rgba(185, 191, 243, 0.08)' : 'transparent',
                        cursor: 'pointer'
                      }}
                    >
                      <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--soft-lavender)' }}>
                        {tx.id}
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontWeight: 600 }}>{tx.customer}</span>
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>{tx.account}</span>
                        </div>
                      </td>
                      <td className="num-mono" style={{ fontWeight: 600 }}>
                        {formatINR(tx.amount)}
                      </td>
                      <td>
                        <span className={`risk-badge ${tx.riskLevel.toLowerCase()}`}>
                          {tx.score}/100 {tx.riskLevel}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{
                            padding: '2px 8px',
                            borderRadius: '4px',
                            fontSize: '0.72rem',
                            fontWeight: 500,
                            background: tx.status === 'Escalated' ? 'rgba(196, 107, 118, 0.15)' : 'var(--surface-container-high)',
                            color: tx.status === 'Escalated' ? 'var(--color-danger)' : 'var(--text-secondary)'
                          }}>
                            {tx.status}
                          </span>
                          {tx.isHeld && (
                            <span style={{
                              padding: '2px 6px',
                              borderRadius: '4px',
                              fontSize: '0.68rem',
                              background: 'rgba(201, 154, 91, 0.15)',
                              color: 'var(--color-warning)',
                              fontFamily: 'var(--font-mono)'
                            }}>
                              ⏳ {minutesLeft}m Hold
                            </span>
                          )}
                        </div>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          <button
                            type="button"
                            className="btn-primary"
                            onClick={(e) => {
                              e.stopPropagation();
                              setInvestigatingTx(tx);
                            }}
                            style={{ fontSize: '0.75rem', padding: '4px 10px' }}
                          >
                            Investigate
                          </button>
                          {tx.isHeld && (
                            <button
                              type="button"
                              className="btn-secondary"
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveHoldTx(tx);
                              }}
                              style={{ fontSize: '0.75rem', padding: '4px 10px', color: 'var(--color-warning)', borderColor: 'rgba(201, 154, 91, 0.3)' }}
                            >
                              Verify Hold
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Quick SHAP & Network Preview Panel */}
        <div className="surface-card" style={{ flex: '1', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--soft-lavender)', fontWeight: 600 }}>
                QUICK SHAP & NETWORK PREVIEW
              </span>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px', fontFamily: 'var(--font-mono)' }}>
                {activeTxn.id}
              </h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                {activeTxn.customer} • {formatINR(activeTxn.amount)}
              </p>
            </div>
            <span className={`risk-badge ${activeTxn.riskLevel.toLowerCase()}`}>
              {activeTxn.score}/100
            </span>
          </div>

          {/* Top SHAP Attributions */}
          <div style={{ background: 'var(--surface-charcoal)', padding: '16px', borderRadius: '10px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
              <span>Top SHAP Attributions</span>
              <span style={{ color: 'var(--soft-lavender)' }}>Log-Odds Impact</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {activeTxn.shap.map((s, idx) => (
                <div key={idx}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '2px' }}>
                    <span>{s.feature}</span>
                    <span style={{ color: s.color, fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{s.impact}</span>
                  </div>
                  <div style={{ width: '100%', height: '5px', background: 'var(--surface-container-lowest)', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ width: s.width, height: '100%', background: s.color }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Mini Topology Link */}
          <div style={{ background: 'var(--surface-charcoal)', padding: '16px', borderRadius: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', textTransform: 'uppercase' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Entity Cluster Link</span>
              <span style={{ color: 'var(--color-danger)', fontWeight: 600 }}>2-Hop Mule Ring</span>
            </div>
            <div style={{ height: '90px', background: 'var(--surface-container-lowest)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg style={{ width: '100%', height: '100%' }} viewBox="0 0 280 90">
                <line x1="60" y1="45" x2="140" y2="25" stroke="#7D82AB" strokeDasharray="3 3" strokeWidth="1.5" />
                <line x1="140" y1="25" x2="220" y2="45" stroke="#C46B76" strokeWidth="1.5" />
                <line x1="60" y1="45" x2="140" y2="65" stroke="#7D82AB" strokeWidth="1.5" />
                <line x1="140" y1="65" x2="220" y2="45" stroke="#C99A5B" strokeDasharray="3 3" strokeWidth="1.5" />

                <circle cx="60" cy="45" r="9" fill="#B9BFF3" />
                <circle cx="140" cy="25" r="7" fill="#181A22" stroke="#7D82AB" strokeWidth="2" />
                <circle cx="140" cy="65" r="7" fill="#181A22" stroke="#C99A5B" strokeWidth="2" />
                <circle cx="220" cy="45" r="10" fill="#C46B76" />

                <text x="40" y="68" fill="#9196AF" fontSize="9" fontFamily="Inter">Origin</text>
                <text x="120" y="15" fill="#9196AF" fontSize="9" fontFamily="Inter">Dev_0x9F</text>
                <text x="200" y="70" fill="#C46B76" fontSize="9" fontFamily="Inter">Mule_44</text>
              </svg>
            </div>
          </div>

          {/* Quick Actions */}
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              className="btn-primary"
              onClick={() => setInvestigatingTx(activeTxn)}
              style={{ flex: 1, justifyContent: 'center' }}
            >
              Open Full Case
            </button>
            <button
              type="button"
              className="btn-danger"
              onClick={() => alert(`Freeze protocol initiated for ${activeTxn.account}. Account quarantined.`)}
              style={{ flex: 1, justifyContent: 'center' }}
            >
              Freeze
            </button>
          </div>
        </div>
      </div>

      {/* DETAILED TRANSACTION INVESTIGATION MODAL */}
      {investigatingTx && (
        <div className="modal-overlay" onClick={() => setInvestigatingTx(null)}>
          <div
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '680px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--panel-border)', paddingBottom: '16px', marginBottom: '20px' }}>
              <div>
                <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--soft-lavender)', fontWeight: 600 }}>
                  FORENSIC CASE INVESTIGATION
                </span>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px', fontFamily: 'var(--font-mono)' }}>
                  {investigatingTx.id}
                </h2>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Logged: {investigatingTx.time} • Channel: {investigatingTx.channel}
                </span>
              </div>
              <button
                onClick={() => setInvestigatingTx(null)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '22px' }}>close</span>
              </button>
            </div>

            {/* Grid of Transaction Details */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', marginBottom: '20px' }}>
              <div style={{ background: 'var(--surface-charcoal)', padding: '12px', borderRadius: '8px' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Customer & Account</span>
                <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '2px' }}>{investigatingTx.customer}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--soft-lavender)', fontFamily: 'var(--font-mono)' }}>{investigatingTx.account}</div>
              </div>

              <div style={{ background: 'var(--surface-charcoal)', padding: '12px', borderRadius: '8px' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Transaction Amount</span>
                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '2px', fontFamily: 'var(--font-mono)' }}>
                  {formatINR(investigatingTx.amount)}
                </div>
              </div>

              <div style={{ background: 'var(--surface-charcoal)', padding: '12px', borderRadius: '8px' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Device Fingerprint</span>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-danger)', marginTop: '2px' }}>{investigatingTx.device}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Spoofed Hardware Signature</div>
              </div>

              <div style={{ background: 'var(--surface-charcoal)', padding: '12px', borderRadius: '8px' }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Geographic Origin</span>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '2px' }}>{investigatingTx.location}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-warning)' }}>Distance Velocity Hop Anomaly</div>
              </div>
            </div>

            {/* AI Explanation Box */}
            <div style={{ background: 'rgba(125, 130, 171, 0.1)', border: '1px solid rgba(185, 191, 243, 0.25)', borderRadius: '10px', padding: '16px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <span className="material-symbols-outlined" style={{ color: 'var(--soft-lavender)', fontSize: '18px' }}>smart_toy</span>
                <span style={{ fontSize: '0.78rem', textTransform: 'uppercase', color: 'var(--soft-lavender)', fontWeight: 700 }}>
                  Neural Engine Reasoning & Assessment
                </span>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', lineHeight: 1.6, margin: 0 }}>
                {investigatingTx.explanation}
              </p>
            </div>

            {/* Investigation Notes & Action */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '6px' }}>
                  Investigation Notes
                </label>
                <textarea
                  rows="3"
                  className="form-input"
                  placeholder="Record forensic observations, external communications, or law enforcement tags..."
                  value={investigationNotes}
                  onChange={(e) => setInvestigationNotes(e.target.value)}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '6px' }}>
                  Resolution Action
                </label>
                <select
                  className="form-input"
                  value={investigationAction}
                  onChange={(e) => setInvestigationAction(e.target.value)}
                >
                  <option value="Freeze Account">Freeze Account & Quarantine Inflow</option>
                  <option value="Escalate to L2 FIU">Escalate to L2 FIU-IND Compliance</option>
                  <option value="Force Biometric Verification">Force 20-Min Biometric Face Hold</option>
                  <option value="Dismiss False Positive">Dismiss Alert (Verified Safe)</option>
                </select>
              </div>
            </div>

            {/* Modal Actions */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', borderTop: '1px solid var(--panel-border)', paddingTop: '16px' }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setInvestigatingTx(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  alert(`Case updated: ${investigatingTx.id} marked as [${investigationAction}]. Notes saved to audit ledger.`);
                  setInvestigatingTx(null);
                }}
              >
                Submit Resolution
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADAPTIVE 20-MINUTE HOLD & VERIFICATION DRAWER */}
      {activeHoldTx && (
        <div className="modal-overlay" onClick={() => setActiveHoldTx(null)}>
          <div
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '540px', width: '100%' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--panel-border)', paddingBottom: '14px', marginBottom: '16px' }}>
              <div>
                <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--color-warning)', fontWeight: 600 }}>
                  20-MINUTE ADAPTIVE TRANSACTION HOLD
                </span>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px', fontFamily: 'var(--font-mono)' }}>
                  {activeHoldTx.id} • {formatINR(activeHoldTx.amount)}
                </h3>
              </div>
              <button
                onClick={() => setActiveHoldTx(null)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>close</span>
              </button>
            </div>

            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '20px' }}>
              When high-risk transactions are flagged, funds are temporarily held in smart quarantine for 20 minutes instead of being immediately released or blocked. The customer completes Face Recognition or OTP verification to re-score the transaction.
            </p>

            {/* Biometric Verification Box */}
            <div style={{ background: 'var(--surface-charcoal)', border: '1px solid var(--panel-border)', borderRadius: '10px', padding: '16px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  Method 1: Face Recognition Biometric Scan
                </span>
                {faceConfidence > 0 && (
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-safe)', fontWeight: 600 }}>
                    Match: {faceConfidence}%
                  </span>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '12px',
                  background: 'var(--surface-elevated)',
                  border: '1px dashed var(--soft-lavender)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--soft-lavender)'
                }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '32px' }}>
                    {verifyingFace ? 'hourglass_top' : (faceConfidence > 90 ? 'face' : 'person_search')}
                  </span>
                </div>
                <div style={{ flex: 1 }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    disabled={verifyingFace}
                    onClick={handleSimulateFaceScan}
                    style={{ width: '100%', justifyContent: 'center' }}
                  >
                    {verifyingFace ? 'Scanning Biometrics...' : (faceConfidence > 90 ? 'Rescan Face' : 'Simulate Face Verification')}
                  </button>
                  <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    Validates 128 facial landmark embeddings against registered KYC profile.
                  </span>
                </div>
              </div>
            </div>

            {/* OTP Verification Box */}
            <div style={{ background: 'var(--surface-charcoal)', border: '1px solid var(--panel-border)', borderRadius: '10px', padding: '16px', marginBottom: '20px' }}>
              <span style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
                Method 2: 6-Digit Secure SMS / UPI OTP
              </span>
              <div style={{ display: 'flex', gap: '10px' }}>
                <input
                  type="text"
                  maxLength="6"
                  placeholder="Enter 6-digit OTP (e.g. 482910)"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  className="form-input"
                  style={{ fontFamily: 'var(--font-mono)', fontSize: '1rem', letterSpacing: '0.2em' }}
                />
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setOtpCode('749201')}
                >
                  Send OTP
                </button>
              </div>
            </div>

            {/* Recalculated Score Outcome */}
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px' }}>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  alert(`Transaction ${activeHoldTx.id} verified! Risk score recalculated from ${activeHoldTx.score} to 32. Transaction RELEASED & APPROVED.`);
                  setActiveHoldTx(null);
                }}
                style={{ flex: 1, justifyContent: 'center', background: 'var(--color-safe)', borderColor: 'rgba(94, 158, 130, 0.4)' }}
              >
                Mark Verified (Release)
              </button>

              <button
                type="button"
                className="btn-danger"
                onClick={() => {
                  alert(`Transaction ${activeHoldTx.id} failed verification. Risk score elevated to 99. Transaction BLOCKED permanently.`);
                  setActiveHoldTx(null);
                }}
                style={{ flex: 1, justifyContent: 'center' }}
              >
                Mark Unverified (Block)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
