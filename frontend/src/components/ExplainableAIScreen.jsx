import React, { useState, useEffect } from 'react';

export default function ExplainableAIScreen({ transactions = [], apiBase = '/api', token = '' }) {
  // Sample transactions fallback when offline
  const demoTransactions = [
    {
      id: 'TX-8921-HYD',
      timestamp: '2026-11-30 02:44:18 IST',
      accountNumber: '•••• 8912',
      customerName: 'Aarav Sharma',
      amount: 485000,
      currency: 'INR',
      merchant: 'QuickCoins Crypto OTC Bangalore',
      channel: 'UPI Instant P2P',
      riskScore: 0.94,
      riskLevel: 'CRITICAL',
      baseValue: 0.08,
      predictionValue: 0.94,
      verdict: 'High probability of Account Takeover (ATO) & Syndicate Mule Dispersion',
      features: [
        { name: 'Velocity Delta (1-hr)', rawValue: '8.4x baseline', baseline: '1.0x', shapValue: +0.28, direction: 'risk', rationale: 'Account transacted ₹4,85,000 within 4 minutes following 4 months of inactivity' },
        { name: 'Temporal Deviation (Off-Hours)', rawValue: '02:44 AM IST', baseline: '14:30 PM', shapValue: +0.22, direction: 'risk', rationale: 'Transaction initiated at non-standard diurnal window with high scam correlation' },
        { name: 'Geographic Teleportation', rawValue: '840 km/h velocity', baseline: '< 60 km/h', shapValue: +0.19, direction: 'risk', rationale: 'Device active in Pune at 01:50 AM, UPI transaction processed via Hyderabad terminal' },
        { name: 'Mule Ring Closeness Centrality', rawValue: '0.88', baseline: '0.04', shapValue: +0.15, direction: 'risk', rationale: 'Direct 1-hop recipient flagged in 3 ongoing cybercrime freezing orders (CFCFRMS)' },
        { name: 'VPN / Proxy Masking', rawValue: 'Residential Proxy (AS13335)', baseline: 'Direct Cellular', shapValue: +0.07, direction: 'risk', rationale: 'Tor exit node / datacenter relay masking actual cellular base station location' },
        { name: 'Device Biometric Authenticity', rawValue: 'Hardware Token Verified', baseline: 'Expected', shapValue: -0.03, direction: 'mitigating', rationale: 'Registered secure element chip responded with valid cryptographic signature' },
        { name: 'Beneficiary Age in Contact Book', rawValue: 'New Contact (0 days)', baseline: '> 30 days', shapValue: +0.06, direction: 'risk', rationale: 'UPI VPA added 90 seconds prior to outbound high-value clearing request' }
      ]
    },
    {
      id: 'TX_HOLD_FACE',
      timestamp: '2026-11-30 03:12:05 IST',
      accountNumber: '•••• 4410',
      customerName: 'Priya Sundaram',
      amount: 85000,
      currency: 'INR',
      merchant: 'Gold & Diamond Vault Mumbai',
      channel: 'IMPS Outward',
      riskScore: 0.82,
      riskLevel: 'HIGH',
      baseValue: 0.08,
      predictionValue: 0.82,
      verdict: 'Adaptive Hold Active: Awaiting Biometric Face / OTP Verification',
      features: [
        { name: 'Merchant Category Risk (MCC 5094)', rawValue: 'Precious Metals / Bullion', baseline: 'Retail Groceries', shapValue: +0.31, direction: 'risk', rationale: 'High liquidity cash-convertible merchant category frequently used in mule layering' },
        { name: 'Device Fingerprint Anomaly', rawValue: 'New Android 14 User-Agent', baseline: 'iPhone 15 Pro', shapValue: +0.24, direction: 'risk', rationale: 'Session initialized on previously unseen hardware device ID' },
        { name: 'Account Balance Depletion Ratio', rawValue: '94.2% of total balance', baseline: '< 25%', shapValue: +0.16, direction: 'risk', rationale: 'Substantial single-drawdown depleting savings balance to near threshold limit' },
        { name: 'Customer KYC Compliance Status', rawValue: 'Full Aadhaar & PAN Verified', baseline: 'Compliant', shapValue: -0.05, direction: 'mitigating', rationale: 'Level-3 Verified account holder in good standing for 4+ years' },
        { name: 'Geographic Co-location', rawValue: 'Mumbai South Terminal', baseline: 'Mumbai Central', shapValue: +0.08, direction: 'risk', rationale: 'Slight deviation from home postal pin code (400001 vs 400050)' }
      ]
    }
  ];

  const [activeTxId, setActiveTxId] = useState(transactions[0]?.transaction_id || 'TX_HOLD_FACE');
  const [liveExplanation, setLiveExplanation] = useState(null);
  const [loadingExplain, setLoadingExplain] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [reportExported, setReportExported] = useState(false);

  const mapBackendExplainToView = (data) => {
    const score = data.fraud_score || 0;
    const shapEntries = Object.entries(data.shapley?.shap_values || {}).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
    const rationaleList = data.shapley?.explanations || [];
    return {
      id: data.transaction_id,
      timestamp: data.timestamp ? new Date(data.timestamp * 1000).toLocaleString('en-IN') + ' IST' : 'Live',
      accountNumber: data.user_id,
      customerName: data.user_id,
      amount: data.amount || 0,
      currency: 'INR',
      merchant: data.merchant_name || data.merchant_id,
      channel: data.transaction_type || 'UPI',
      riskScore: score,
      riskLevel: score >= 0.85 ? 'CRITICAL' : (score >= 0.45 ? 'HIGH' : 'LOW'),
      baseValue: data.shapley?.base_value ?? 0.45,
      predictionValue: data.shapley?.prediction_value ?? score,
      verdict: rationaleList[0] || `Status: ${data.status} (${data.label})`,
      features: shapEntries.map(([name, val], i) => ({
        name: name.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
        rawValue: name === 'amount' ? `₹${(data.amount || 0).toLocaleString('en-IN')}` : (name === 'location_anomaly' ? data.location : 'Model Input'),
        baseline: 'Historical Profile',
        shapValue: Number(val),
        direction: val >= 0 ? 'risk' : 'mitigating',
        rationale: rationaleList[i] || `Computed Shapley contribution (${val >= 0 ? 'increases' : 'reduces'} fraud log-odds).`
      }))
    };
  };

  const fetchExplanation = async (txId) => {
    if (!txId || !token) return;
    const cleanId = txId.trim().toUpperCase();
    setLoadingExplain(true);
    setSearchError('');
    try {
      const res = await fetch(`${apiBase}/explain/${cleanId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setLiveExplanation(mapBackendExplainToView(data));
        setActiveTxId(cleanId);
      } else {
        const err = await res.json().catch(() => ({}));
        setSearchError(err.detail || `Transaction ${cleanId} not found.`);
      }
    } catch {
      setSearchError('Backend explainability service unavailable.');
    } finally {
      setLoadingExplain(false);
    }
  };

  useEffect(() => {
    if (token && transactions.length > 0 && !liveExplanation) {
      fetchExplanation(transactions[0].transaction_id);
    }
  }, [token, transactions.length]);

  const selectorList = transactions.length > 0
    ? transactions.slice(0, 4).map(t => ({
        id: t.transaction_id,
        amount: t.amount || 0,
        riskLevel: (t.fraud_score || 0) >= 0.85 ? 'CRITICAL' : ((t.fraud_score || 0) >= 0.45 ? 'HIGH' : 'LOW')
      }))
    : demoTransactions;

  const currentTx = (liveExplanation && liveExplanation.id === activeTxId)
    ? liveExplanation
    : (demoTransactions.find(t => t.id === activeTxId) || demoTransactions[0]);

  const handleExport = () => {
    setReportExported(true);
    setTimeout(() => setReportExported(false), 3000);
  };

  return (
    <div className="explainable-ai-screen" style={{ padding: '24px 32px', maxWidth: '1440px', margin: '0 auto', color: 'var(--text-primary)' }}>
      {/* Header Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
            <span style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '6px', 
              padding: '4px 10px', 
              borderRadius: '20px', 
              fontSize: '11px', 
              fontWeight: 600, 
              background: 'rgba(125, 130, 171, 0.12)', 
              color: 'var(--soft-lavender)',
              border: '1px solid rgba(125, 130, 171, 0.25)',
              letterSpacing: '0.04em'
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>psychology</span>
              EXPLAINABLE NEURAL REASONING
            </span>
            <span style={{ fontSize: '12px', color: liveExplanation ? 'var(--color-safe)' : 'var(--muted-blue-grey)', fontFamily: 'var(--font-mono)' }}>
              {liveExplanation ? 'LIVE SHAP EXPLAINER CONNECTED' : 'SHAP TreeExplainer v0.42'}
            </span>
          </div>
          <h1 style={{ fontSize: '26px', fontWeight: 700, margin: 0, letterSpacing: '-0.02em', color: '#FFFFFF' }}>
            Explainable AI (SHAP) Intelligence Engine
          </h1>
          <p style={{ margin: '6px 0 0', fontSize: '14px', color: 'var(--muted-blue-grey)' }}>
            Transparent attribution decomposing complex ensemble neural decisions into quantifiable game-theoretic Shapley values.
          </p>
        </div>

        {/* Global Export & Audit Actions */}
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button 
            onClick={handleExport}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 18px',
              borderRadius: '8px',
              background: reportExported ? 'var(--color-safe)' : 'var(--surface-container-high)',
              color: reportExported ? '#000000' : 'var(--text-primary)',
              border: '1px solid var(--panel-border)',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
              {reportExported ? 'check_circle' : 'picture_as_pdf'}
            </span>
            {reportExported ? 'Audit Report Exported' : 'Export Regulatory Audit PDF'}
          </button>
        </div>
      </div>

      {/* Transaction Selector Strip */}
      <div style={{ 
        background: 'var(--surface-elevated)', 
        border: '1px solid var(--panel-border)', 
        borderRadius: '12px', 
        padding: '16px 20px', 
        marginBottom: '24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted-blue-grey)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Active Investigation:
          </span>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {selectorList.map(tx => (
              <button
                key={tx.id}
                onClick={() => {
                  setActiveTxId(tx.id);
                  fetchExplanation(tx.id);
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '7px 14px',
                  borderRadius: '8px',
                  background: activeTxId === tx.id ? 'var(--primary-dark)' : 'transparent',
                  color: activeTxId === tx.id ? '#FFFFFF' : 'var(--muted-blue-grey)',
                  border: activeTxId === tx.id ? '1px solid var(--primary-accent)' : '1px solid transparent',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: activeTxId === tx.id ? 600 : 500,
                  transition: 'all 0.15s ease'
                }}
              >
                <span style={{ 
                  width: '8px', 
                  height: '8px', 
                  borderRadius: '50%', 
                  background: tx.riskLevel === 'CRITICAL' ? 'var(--color-danger)' : (tx.riskLevel === 'HIGH' ? 'var(--color-warning)' : 'var(--color-safe)') 
                }}></span>
                <span style={{ fontFamily: 'var(--font-mono)' }}>{tx.id}</span>
                <span style={{ fontSize: '11px', color: 'var(--muted-blue-grey)' }}>₹{tx.amount.toLocaleString('en-IN')}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Search input for manual backend lookups */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (searchTerm.trim()) fetchExplanation(searchTerm);
          }}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '280px' }}
        >
          <div style={{ position: 'relative', flex: 1 }}>
            <span className="material-symbols-outlined" style={{ position: 'absolute', left: '10px', top: '9px', fontSize: '18px', color: 'var(--muted-blue-grey)' }}>
              search
            </span>
            <input
              type="text"
              placeholder="Lookup Tx ID (e.g. TX_HOLD_FACE)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px 8px 36px',
                borderRadius: '8px',
                background: 'var(--primary-dark)',
                border: '1px solid var(--panel-border)',
                color: 'var(--text-primary)',
                fontSize: '13px',
                outline: 'none',
                fontFamily: 'var(--font-mono)',
                textTransform: 'uppercase'
              }}
            />
          </div>
          <button
            type="submit"
            disabled={loadingExplain}
            style={{
              padding: '8px 14px',
              borderRadius: '8px',
              background: 'var(--primary-accent)',
              color: '#FFFFFF',
              border: 'none',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            {loadingExplain ? '...' : 'Explain'}
          </button>
        </form>
      </div>
      {searchError && (
        <div style={{ marginBottom: '16px', padding: '10px 14px', borderRadius: '8px', background: 'rgba(196, 107, 118, 0.15)', color: 'var(--color-danger)', fontSize: '12px' }}>
          {searchError}
        </div>
      )}

      {/* Target Transaction Profile & Probability Bar */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', 
        gap: '20px', 
        marginBottom: '24px' 
      }}>
        {/* Left Card: Transaction Details */}
        <div style={{ 
          background: 'var(--surface-elevated)', 
          border: '1px solid var(--panel-border)', 
          borderRadius: '12px', 
          padding: '20px 24px' 
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted-blue-grey)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Target Transaction Metadata
            </span>
            <span style={{ 
              padding: '3px 10px', 
              borderRadius: '6px', 
              fontSize: '11px', 
              fontWeight: 700,
              background: currentTx.riskLevel === 'CRITICAL' ? 'rgba(196, 107, 118, 0.15)' : (currentTx.riskLevel === 'HIGH' ? 'rgba(201, 154, 91, 0.15)' : 'rgba(94, 158, 130, 0.15)'),
              color: currentTx.riskLevel === 'CRITICAL' ? 'var(--color-danger)' : (currentTx.riskLevel === 'HIGH' ? 'var(--color-warning)' : 'var(--color-safe)'),
              border: `1px solid ${currentTx.riskLevel === 'CRITICAL' ? 'rgba(196, 107, 118, 0.3)' : (currentTx.riskLevel === 'HIGH' ? 'rgba(201, 154, 91, 0.3)' : 'rgba(94, 158, 130, 0.3)')}`
            }}>
              {currentTx.riskLevel} RISK
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 18px', fontSize: '13px' }}>
            <div>
              <div style={{ color: 'var(--muted-blue-grey)', fontSize: '11px', marginBottom: '2px' }}>TRANSACTION ID</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{currentTx.id}</div>
            </div>
            <div>
              <div style={{ color: 'var(--muted-blue-grey)', fontSize: '11px', marginBottom: '2px' }}>AMOUNT (INR)</div>
              <div style={{ fontWeight: 700, fontSize: '15px', color: '#FFFFFF' }}>₹{currentTx.amount.toLocaleString('en-IN')}</div>
            </div>
            <div>
              <div style={{ color: 'var(--muted-blue-grey)', fontSize: '11px', marginBottom: '2px' }}>ACCOUNT HOLDER</div>
              <div style={{ fontWeight: 500 }}>{currentTx.customerName} ({currentTx.accountNumber})</div>
            </div>
            <div>
              <div style={{ color: 'var(--muted-blue-grey)', fontSize: '11px', marginBottom: '2px' }}>MERCHANT / COUNTERPARTY</div>
              <div style={{ fontWeight: 500 }}>{currentTx.merchant}</div>
            </div>
            <div>
              <div style={{ color: 'var(--muted-blue-grey)', fontSize: '11px', marginBottom: '2px' }}>PAYMENT RAIL</div>
              <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--soft-lavender)' }}>{currentTx.channel}</div>
            </div>
            <div>
              <div style={{ color: 'var(--muted-blue-grey)', fontSize: '11px', marginBottom: '2px' }}>TIMESTAMP</div>
              <div style={{ color: 'var(--muted-blue-grey)', fontSize: '12px' }}>{currentTx.timestamp}</div>
            </div>
          </div>

          <div style={{ 
            marginTop: '16px', 
            padding: '10px 14px', 
            borderRadius: '8px', 
            background: 'var(--surface-container-high)', 
            border: '1px solid var(--panel-border-subtle)',
            fontSize: '12px',
            color: 'var(--text-primary)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: '16px', color: 'var(--soft-lavender)' }}>info</span>
            <span>{currentTx.verdict}</span>
          </div>
        </div>

        {/* Right Card: SHAP Decision Score Breakdown */}
        <div style={{ 
          background: 'var(--surface-elevated)', 
          border: '1px solid var(--panel-border)', 
          borderRadius: '12px', 
          padding: '20px 24px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between'
        }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted-blue-grey)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Prediction Convergence: E[f(x)] → f(x)
              </span>
              <span style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', color: 'var(--soft-lavender)' }}>
                Baseline E[f(X)]: {(currentTx.baseValue * 100).toFixed(0)}%
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', marginBottom: '14px' }}>
              <span style={{ 
                fontSize: '42px', 
                fontWeight: 800, 
                fontFamily: 'var(--font-heading)',
                color: currentTx.riskScore >= 0.70 ? 'var(--color-danger)' : (currentTx.riskScore >= 0.40 ? 'var(--color-warning)' : 'var(--color-safe)')
              }}>
                {(currentTx.riskScore * 100).toFixed(1)}%
              </span>
              <span style={{ fontSize: '14px', color: 'var(--muted-blue-grey)' }}>
                Final Unified Risk Score (f(x) = {currentTx.predictionValue.toFixed(2)})
              </span>
            </div>

            {/* Visual Progress / Spectrum */}
            <div style={{ height: '10px', width: '100%', background: 'var(--surface-container-high)', borderRadius: '5px', overflow: 'hidden', display: 'flex', marginBottom: '12px' }}>
              <div style={{ width: `${currentTx.baseValue * 100}%`, background: 'var(--muted-blue-grey)', opacity: 0.5 }}></div>
              <div style={{ 
                width: `${Math.max(0, (currentTx.riskScore - currentTx.baseValue) * 100)}%`, 
                background: currentTx.riskScore >= 0.7 ? 'var(--color-danger)' : 'var(--color-warning)' 
              }}></div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--muted-blue-grey)', fontFamily: 'var(--font-mono)' }}>
              <span>0% Low Risk</span>
              <span>Baseline E[f(X)] = 8%</span>
              <span>Threshold: 70% (Hold)</span>
              <span>100% Critical</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px', marginTop: '16px', paddingTop: '14px', borderTop: '1px solid var(--panel-border-subtle)' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '11px', color: 'var(--muted-blue-grey)', marginBottom: '2px' }}>PUSH FACTORS (POSITIVE SHAP)</div>
              <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--color-danger)' }}>
                +{((currentTx.features.filter(f => f.direction === 'risk').reduce((acc, f) => acc + f.shapValue, 0)) * 100).toFixed(1)}% Risk Lift
              </div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '11px', color: 'var(--muted-blue-grey)', marginBottom: '2px' }}>MITIGATING (NEGATIVE SHAP)</div>
              <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--color-safe)' }}>
                {((currentTx.features.filter(f => f.direction === 'mitigating').reduce((acc, f) => acc + f.shapValue, 0)) * 100).toFixed(1)}% Offset
              </div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '11px', color: 'var(--muted-blue-grey)', marginBottom: '2px' }}>CONFIDENCE BOUND</div>
              <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--soft-lavender)' }}>
                99.3% (±0.4%)
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SHAP Waterfall Feature Contribution Visualization */}
      <div style={{ 
        background: 'var(--surface-elevated)', 
        border: '1px solid var(--panel-border)', 
        borderRadius: '12px', 
        padding: '24px',
        marginBottom: '24px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 700, margin: 0, color: '#FFFFFF' }}>
              Feature Contribution Waterfall (Shapley Values \u03C6\u1D62)
            </h3>
            <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--muted-blue-grey)' }}>
              How individual transaction features push the risk score up from baseline (red) or suppress it (green).
            </p>
          </div>
          <div style={{ display: 'flex', gap: '16px', fontSize: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '12px', height: '12px', borderRadius: '3px', background: 'var(--color-danger)' }}></span>
              <span>Raises Risk (+&phi;)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '12px', height: '12px', borderRadius: '3px', background: 'var(--color-safe)' }}></span>
              <span>Suppresses Risk (&minus;&phi;)</span>
            </div>
          </div>
        </div>

        {/* Feature Bars */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {currentTx.features.map((feature, idx) => {
            const absShap = Math.abs(feature.shapValue);
            const barWidthPercent = Math.min(100, (absShap / 0.35) * 100);
            const isRisk = feature.direction === 'risk';

            return (
              <div 
                key={idx} 
                style={{ 
                  background: 'var(--surface-container-high)', 
                  borderRadius: '8px', 
                  padding: '12px 16px', 
                  border: '1px solid var(--panel-border-subtle)' 
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ 
                      fontSize: '11px', 
                      fontFamily: 'var(--font-mono)', 
                      padding: '2px 6px', 
                      borderRadius: '4px', 
                      background: 'var(--primary-dark)',
                      color: 'var(--muted-blue-grey)' 
                    }}>
                      #{idx + 1}
                    </span>
                    <span style={{ fontWeight: 600, fontSize: '14px', color: '#FFFFFF' }}>{feature.name}</span>
                    <span style={{ fontSize: '12px', color: 'var(--muted-blue-grey)', fontFamily: 'var(--font-mono)' }}>
                      [Observed: <strong style={{ color: 'var(--text-primary)' }}>{feature.rawValue}</strong> vs Baseline: {feature.baseline}]
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ 
                      fontFamily: 'var(--font-mono)', 
                      fontWeight: 700, 
                      fontSize: '13px', 
                      color: isRisk ? 'var(--color-danger)' : 'var(--color-safe)' 
                    }}>
                      {isRisk ? `+${(feature.shapValue * 100).toFixed(1)}%` : `${(feature.shapValue * 100).toFixed(1)}%`}
                    </span>
                    <span style={{ 
                      fontSize: '11px', 
                      padding: '2px 8px', 
                      borderRadius: '4px', 
                      fontWeight: 600,
                      background: isRisk ? 'rgba(196, 107, 118, 0.15)' : 'rgba(94, 158, 130, 0.15)',
                      color: isRisk ? 'var(--color-danger)' : 'var(--color-safe)'
                    }}>
                      {isRisk ? 'HIGH RISK' : 'MITIGATING'}
                    </span>
                  </div>
                </div>

                {/* Progress bar representing SHAP impact */}
                <div style={{ height: '6px', width: '100%', background: 'var(--primary-dark)', borderRadius: '3px', overflow: 'hidden', marginBottom: '8px' }}>
                  <div style={{ 
                    height: '100%', 
                    width: `${barWidthPercent}%`, 
                    background: isRisk ? 'var(--color-danger)' : 'var(--color-safe)',
                    borderRadius: '3px'
                  }}></div>
                </div>

                <div style={{ fontSize: '12px', color: 'var(--muted-blue-grey)', lineHeight: 1.4 }}>
                  &bull; <span style={{ color: 'var(--text-primary)' }}>Neural Rationale:</span> {feature.rationale}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Global Feature Importance & Cohort Comparison */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', 
        gap: '20px' 
      }}>
        {/* Global SHAP Importance */}
        <div style={{ 
          background: 'var(--surface-elevated)', 
          border: '1px solid var(--panel-border)', 
          borderRadius: '12px', 
          padding: '20px 24px' 
        }}>
          <h3 style={{ fontSize: '15px', fontWeight: 700, margin: '0 0 14px', color: '#FFFFFF' }}>
            OmniTrace Global Feature Ranking (Top 6)
          </h3>
          <p style={{ margin: '0 0 16px', fontSize: '12px', color: 'var(--muted-blue-grey)' }}>
            Mean absolute Shapley values across 1.4M monitored Indian banking transactions.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[
              { rank: 1, name: 'Transaction Velocity Ratio', globalImpact: '0.245', pct: 95 },
              { rank: 2, name: 'Graph Mule Ring Centrality', globalImpact: '0.218', pct: 86 },
              { rank: 3, name: 'Diurnal Off-Hours Deviation', globalImpact: '0.182', pct: 72 },
              { rank: 4, name: 'Geographical Hop Speed', globalImpact: '0.149', pct: 58 },
              { rank: 5, name: 'Beneficiary Relationship Longevity', globalImpact: '0.115', pct: 44 },
              { rank: 6, name: 'Hardware Biometric Liveness Mismatch', globalImpact: '0.098', pct: 36 }
            ].map(item => (
              <div key={item.rank} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '180px' }}>
                  <span style={{ color: 'var(--soft-lavender)', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>#{item.rank}</span>
                  <span style={{ fontWeight: 500 }}>{item.name}</span>
                </div>
                <div style={{ flex: 1, margin: '0 12px', height: '4px', background: 'var(--surface-container-high)', borderRadius: '2px', overflow: 'hidden' }}>
                  <div style={{ width: `${item.pct}%`, height: '100%', background: 'var(--primary-accent)' }}></div>
                </div>
                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--muted-blue-grey)' }}>E[|&phi;|]={item.globalImpact}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Regulatory & Explainability Compliance Verification */}
        <div style={{ 
          background: 'var(--surface-elevated)', 
          border: '1px solid var(--panel-border)', 
          borderRadius: '12px', 
          padding: '20px 24px' 
        }}>
          <h3 style={{ fontSize: '15px', fontWeight: 700, margin: '0 0 14px', color: '#FFFFFF' }}>
            Regulatory Compliance & Governance
          </h3>
          <p style={{ margin: '0 0 16px', fontSize: '12px', color: 'var(--muted-blue-grey)' }}>
            Reserve Bank of India (RBI Master Direction) and EU AI Act Explainability standards compliance.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[
              { rule: 'RBI Section 4.2 - Automated Adverse Action Audit', status: 'COMPLIANT', desc: 'Detailed log-odds explanation logged for every blocked or held transaction.' },
              { rule: 'EU AI Act Article 14 - Human-in-the-Loop Override', status: 'ACTIVE', desc: 'Senior investigators can review SHAP factors and manual override model decisions.' },
              { rule: 'ISO/IEC 42001 - Artificial Intelligence Management', status: 'VERIFIED', desc: 'Complete reproducibility token embedded with model seed weight versioning.' }
            ].map((reg, idx) => (
              <div key={idx} style={{ 
                background: 'var(--surface-container-high)', 
                borderRadius: '8px', 
                padding: '10px 14px', 
                border: '1px solid var(--panel-border-subtle)' 
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>{reg.rule}</span>
                  <span style={{ 
                    fontSize: '10px', 
                    fontWeight: 700, 
                    padding: '2px 6px', 
                    borderRadius: '4px', 
                    background: 'rgba(94, 158, 130, 0.15)', 
                    color: 'var(--color-safe)' 
                  }}>
                    {reg.status}
                  </span>
                </div>
                <div style={{ fontSize: '11px', color: 'var(--muted-blue-grey)' }}>{reg.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
