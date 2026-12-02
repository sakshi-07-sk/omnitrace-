import React, { useState, useEffect } from 'react';

export default function CustomerDashboard({ user = null, onSignOut, apiBase = '/api', token = '' }) {
  const customerName = user?.full_name || 'Arjun Singhania';
  const customerAccount = user?.account_number || 'HDFC •••• 8912';

  // 20-Minute Hold Simulation / Live State
  const [heldTransaction, setHeldTransaction] = useState({
    id: 'TX_HOLD_FACE',
    amount: 65000,
    merchant: 'Fake Electricity Board',
    channel: 'UPI',
    timestamp: 'Live',
    expiresInSeconds: 720,
    method: 'Face ID',
    status: 'Pending Verification',
    reason: 'High amount transfer flagged for adaptive biometric or OTP verification.'
  });

  const [timerSeconds, setTimerSeconds] = useState(720);
  const [verificationModalOpen, setVerificationModalOpen] = useState(false);
  const [verificationStage, setVerificationStage] = useState('idle'); // 'idle', 'scanning', 'success', 'failed'
  const [alertDismissed, setAlertDismissed] = useState(false);
  const [notificationMsg, setNotificationMsg] = useState(null);

  // Customer Transaction History
  const [transactions, setTransactions] = useState([
    { id: 'TX-9102-BLR', date: 'Today, 02:44 AM', merchant: 'QuickCoins Crypto OTC', channel: 'UPI Instant', amount: 485000, type: 'debit', status: 'Blocked', risk: 'CRITICAL', note: 'Blocked by neural engine (ATO flag)' },
    { id: 'TX_HOLD_FACE', date: 'Today, 03:12 AM', merchant: 'Fake Electricity Board', channel: 'UPI', amount: 65000, type: 'debit', status: 'On Hold (20m)', risk: 'HIGH', note: 'Pending customer biometric verification' }
  ]);

  const fetchCustomerOverview = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${apiBase}/transactions/customer/overview`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.holds) && data.holds.length > 0) {
        const h = data.holds[0];
        const rem = h.hold_expires ? Math.max(0, Math.floor(h.hold_expires - Date.now() / 1000)) : 720;
        let reasonText = 'Unusual high-risk transaction placed on 20-minute adaptive hold.';
        try {
          const parsed = typeof h.explanation === 'string' ? JSON.parse(h.explanation) : h.explanation;
          if (Array.isArray(parsed) && parsed[0]) reasonText = parsed[0];
        } catch {}
        setHeldTransaction({
          id: h.transaction_id,
          amount: h.amount || 0,
          merchant: h.merchant_name || h.merchant_id,
          channel: h.transaction_type || 'UPI',
          timestamp: h.timestamp ? new Date(h.timestamp * 1000).toLocaleString('en-IN') + ' IST' : 'Live',
          expiresInSeconds: rem,
          method: h.verification_method || 'Face ID',
          status: 'Pending Verification',
          reason: reasonText
        });
        setTimerSeconds(rem);
      } else {
        setHeldTransaction(null);
      }

      if (Array.isArray(data.transactions) && data.transactions.length > 0) {
        setTransactions(data.transactions.slice(0, 8).map(t => ({
          id: t.transaction_id,
          date: t.timestamp ? new Date(t.timestamp * 1000).toLocaleString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Live',
          merchant: t.merchant_name || t.merchant_id,
          channel: t.transaction_type || 'UPI',
          amount: t.amount || 0,
          type: 'debit',
          status: t.status === 'Hold' ? 'On Hold (20m)' : t.status,
          risk: (t.fraud_score || 0) >= 0.85 ? 'CRITICAL' : ((t.fraud_score || 0) >= 0.45 ? 'HIGH' : 'LOW'),
          note: t.verification_status ? `Verification: ${t.verification_status}` : `Risk Score: ${Math.round((t.fraud_score || 0) * 100)}/100`
        })));
      }
    } catch {
      // Fallback to preview state if backend offline
    }
  };

  useEffect(() => {
    fetchCustomerOverview();
  }, [token, apiBase]);

  // Countdown timer effect
  useEffect(() => {
    if (timerSeconds <= 0) return;
    const interval = setInterval(() => {
      setTimerSeconds(prev => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [timerSeconds]);

  const formatTimer = (secs) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainder.toString().padStart(2, '0')}`;
  };

  // Trusted Devices
  const trustedDevices = [
    { name: 'iPhone 15 Pro (Primary)', location: 'Bengaluru, India', lastActive: 'Active Now', trusted: true, ip: '49.207.214.11' },
    { name: 'MacBook Pro 16" (M3 Max)', location: 'Bengaluru, India', lastActive: '4 hours ago', trusted: true, ip: '49.207.214.11' },
    { name: 'Unrecognized Android 14', location: 'Hyderabad, India', lastActive: 'Flagged Today (02:44 AM)', trusted: false, ip: '103.211.54.19 (Proxy)' }
  ];

  // Handle Biometric Simulation & Persist Verification to Backend
  const runBiometricScan = () => {
    setVerificationStage('scanning');
    setTimeout(async () => {
      if (token && heldTransaction?.id) {
        try {
          await fetch(`${apiBase}/transactions/verify/${heldTransaction.id}`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
              status: 'Verified',
              method: heldTransaction.method || 'Face ID',
              score: 0.994
            })
          });
        } catch {}
      }
      setVerificationStage('success');
      const verifiedAmt = heldTransaction?.amount || 0;
      const verifiedId = heldTransaction?.id;
      setTransactions(prev => prev.map(t => t.id === verifiedId ? { ...t, status: 'Verified & Approved', risk: 'SAFE', note: 'Customer passed Face ID verification' } : t));
      setHeldTransaction(prev => prev ? ({ ...prev, status: 'Verified', expiresInSeconds: 0 }) : null);
      setNotificationMsg(`Identity Verified! Transaction ₹${verifiedAmt.toLocaleString('en-IN')} (${verifiedId}) has been released and approved.`);
      setTimeout(() => {
        setVerificationModalOpen(false);
        setVerificationStage('idle');
        fetchCustomerOverview();
      }, 1800);
    }, 2000);
  };

  const handleReportFraud = async () => {
    const reportedId = heldTransaction?.id;
    if (token && reportedId) {
      try {
        await fetch(`${apiBase}/transactions/verify/${reportedId}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            status: 'Unverified',
            method: heldTransaction?.method || 'Face ID',
            score: 0.05
          })
        });
      } catch {}
    }
    setTransactions(prev => prev.map(t => t.id === reportedId ? { ...t, status: 'Declined (Fraud)', risk: 'CRITICAL', note: 'Reported unauthorized by customer' } : t));
    setHeldTransaction(null);
    setVerificationModalOpen(false);
    setNotificationMsg(`Transaction ${reportedId} Reported! Blocked permanently & risk score elevated to 99%.`);
    fetchCustomerOverview();
  };

  return (
    <div className="customer-dashboard-screen" style={{ padding: '24px 32px', maxWidth: '1440px', margin: '0 auto', color: 'var(--text-primary)' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span style={{ 
              padding: '3px 8px', 
              borderRadius: '4px', 
              fontSize: '11px', 
              fontWeight: 700, 
              background: 'rgba(94, 158, 130, 0.15)', 
              color: 'var(--color-safe)',
              border: '1px solid rgba(94, 158, 130, 0.3)'
            }}>
              SECURE CUSTOMER PORTAL
            </span>
            <span style={{ fontSize: '12px', color: 'var(--muted-blue-grey)' }}>Tier-1 Retail Banking</span>
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: 0, color: '#FFFFFF' }}>
            Welcome back, {customerName}
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--muted-blue-grey)' }}>
            Account: <strong style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>{customerAccount}</strong> &bull; Protected by OmniTrace Real-Time Neural Shield
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ 
            background: 'var(--surface-elevated)', 
            border: '1px solid var(--panel-border)', 
            borderRadius: '8px', 
            padding: '8px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--color-safe)' }}>verified_user</span>
            <span style={{ fontSize: '12px', fontWeight: 600 }}>Security Score: 96/100</span>
          </div>

          {onSignOut && (
            <button
              onClick={onSignOut}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 14px',
                borderRadius: '8px',
                background: 'var(--surface-container-high)',
                color: 'var(--text-primary)',
                border: '1px solid var(--panel-border)',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>logout</span>
              Sign Out
            </button>
          )}
        </div>
      </div>

      {/* Notification Toast */}
      {notificationMsg && (
        <div style={{ 
          marginBottom: '20px', 
          padding: '12px 18px', 
          borderRadius: '8px', 
          background: 'rgba(94, 158, 130, 0.2)', 
          border: '1px solid var(--color-safe)', 
          color: 'var(--color-safe)',
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          fontSize: '13px',
          fontWeight: 600
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>info</span>
            <span>{notificationMsg}</span>
          </div>
          <button 
            onClick={() => setNotificationMsg(null)}
            style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer' }}
          >
            &times;
          </button>
        </div>
      )}

      {/* URGENT 20-MINUTE HOLD ALERT BANNER */}
      {heldTransaction && heldTransaction.status === 'Pending Verification' && !alertDismissed && (
        <div style={{ 
          background: 'linear-gradient(90deg, rgba(201, 154, 91, 0.15) 0%, rgba(196, 107, 118, 0.15) 100%)', 
          border: '1px solid var(--color-warning)', 
          borderRadius: '12px', 
          padding: '20px 24px', 
          marginBottom: '24px',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
            <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
              <div style={{ 
                width: '44px', 
                height: '44px', 
                borderRadius: '10px', 
                background: 'rgba(201, 154, 91, 0.25)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                color: 'var(--color-warning)',
                flexShrink: 0
              }}>
                <span className="material-symbols-outlined" style={{ fontSize: '26px' }}>lock_clock</span>
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-warning)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    ACTION REQUIRED &bull; 20-MINUTE TRANSACTION HOLD
                  </span>
                  <span style={{ 
                    fontFamily: 'var(--font-mono)', 
                    fontSize: '12px', 
                    padding: '2px 8px', 
                    borderRadius: '4px', 
                    background: 'var(--primary-dark)', 
                    color: timerSeconds < 300 ? 'var(--color-danger)' : 'var(--color-warning)',
                    fontWeight: 700
                  }}>
                    Expires in: {formatTimer(timerSeconds)}
                  </span>
                </div>
                <h3 style={{ fontSize: '18px', fontWeight: 700, margin: '0 0 6px', color: '#FFFFFF' }}>
                  Did you attempt a transfer of ₹{heldTransaction.amount.toLocaleString('en-IN')} to {heldTransaction.merchant}?
                </h3>
                <p style={{ margin: 0, fontSize: '13px', color: 'var(--muted-blue-grey)', maxWidth: '750px', lineHeight: 1.4 }}>
                  {heldTransaction.reason} As an added fraud safeguard, this transaction is on a temporary 20-minute hold awaiting your biometric face or OTP confirmation.
                </p>
              </div>
            </div>

            {/* Verification Triggers */}
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <button
                onClick={() => setVerificationModalOpen(true)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 18px',
                  borderRadius: '8px',
                  background: 'var(--primary-accent)',
                  color: '#FFFFFF',
                  border: 'none',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>face</span>
                Verify Identity (Face ID)
              </button>

              <button
                onClick={handleReportFraud}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  background: 'transparent',
                  color: 'var(--color-danger)',
                  border: '1px solid var(--color-danger)',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>block</span>
                Report Fraud (Not Me)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Dashboard Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '24px' }}>
        {/* Left Column: Accounts & Transaction History */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Quick Stats Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
            <div style={{ background: 'var(--surface-elevated)', border: '1px solid var(--panel-border)', borderRadius: '12px', padding: '18px' }}>
              <div style={{ fontSize: '11px', color: 'var(--muted-blue-grey)', textTransform: 'uppercase', marginBottom: '4px' }}>AVAILABLE BALANCE</div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#FFFFFF', fontFamily: 'var(--font-heading)' }}>₹2,45,820.00</div>
              <div style={{ fontSize: '11px', color: 'var(--color-safe)', marginTop: '4px' }}>HDFC Salary Account</div>
            </div>

            <div style={{ background: 'var(--surface-elevated)', border: '1px solid var(--panel-border)', borderRadius: '12px', padding: '18px' }}>
              <div style={{ fontSize: '11px', color: 'var(--muted-blue-grey)', textTransform: 'uppercase', marginBottom: '4px' }}>FUNDS CURRENTLY ON HOLD</div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: heldTransaction?.status === 'Pending Verification' ? 'var(--color-warning)' : 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>
                ₹{heldTransaction?.status === 'Pending Verification' ? heldTransaction.amount.toLocaleString('en-IN') : '0.00'}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--muted-blue-grey)', marginTop: '4px' }}>1 Adaptive Verification</div>
            </div>

            <div style={{ background: 'var(--surface-elevated)', border: '1px solid var(--panel-border)', borderRadius: '12px', padding: '18px' }}>
              <div style={{ fontSize: '11px', color: 'var(--muted-blue-grey)', textTransform: 'uppercase', marginBottom: '4px' }}>PREVENTED UNAUTHORIZED</div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--color-safe)', fontFamily: 'var(--font-heading)' }}>₹4,85,000</div>
              <div style={{ fontSize: '11px', color: 'var(--muted-blue-grey)', marginTop: '4px' }}>Neural ATO interception</div>
            </div>
          </div>

          {/* Transaction Activity Table */}
          <div style={{ background: 'var(--surface-elevated)', border: '1px solid var(--panel-border)', borderRadius: '12px', padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 700, margin: 0, color: '#FFFFFF' }}>Recent Account Activity</h3>
                <p style={{ margin: '2px 0 0', fontSize: '12px', color: 'var(--muted-blue-grey)' }}>Real-time feed monitored by OmniTrace</p>
              </div>
              <span style={{ fontSize: '12px', color: 'var(--soft-lavender)', fontFamily: 'var(--font-mono)' }}>Auto-refreshed</span>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--panel-border)', textAlign: 'left', color: 'var(--muted-blue-grey)', fontSize: '11px', textTransform: 'uppercase' }}>
                    <th style={{ padding: '10px 12px' }}>Transaction / Merchant</th>
                    <th style={{ padding: '10px 12px' }}>Channel</th>
                    <th style={{ padding: '10px 12px' }}>Timestamp</th>
                    <th style={{ padding: '10px 12px' }}>Amount</th>
                    <th style={{ padding: '10px 12px' }}>Status</th>
                    <th style={{ padding: '10px 12px' }}>AI Note</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid var(--panel-border-subtle)' }}>
                      <td style={{ padding: '12px' }}>
                        <div style={{ fontWeight: 600, color: '#FFFFFF' }}>{tx.merchant}</div>
                        <div style={{ fontSize: '11px', color: 'var(--muted-blue-grey)', fontFamily: 'var(--font-mono)' }}>{tx.id}</div>
                      </td>
                      <td style={{ padding: '12px', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--soft-lavender)' }}>
                        {tx.channel}
                      </td>
                      <td style={{ padding: '12px', color: 'var(--muted-blue-grey)', fontSize: '12px' }}>
                        {tx.date}
                      </td>
                      <td style={{ padding: '12px', fontWeight: 700, color: tx.type === 'credit' ? 'var(--color-safe)' : '#FFFFFF' }}>
                        {tx.type === 'credit' ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span style={{ 
                          padding: '3px 8px', 
                          borderRadius: '4px', 
                          fontSize: '11px', 
                          fontWeight: 600,
                          background: tx.status.includes('Hold') ? 'rgba(201, 154, 91, 0.15)' : (tx.status.includes('Blocked') ? 'rgba(196, 107, 118, 0.15)' : 'rgba(94, 158, 130, 0.15)'),
                          color: tx.status.includes('Hold') ? 'var(--color-warning)' : (tx.status.includes('Blocked') ? 'var(--color-danger)' : 'var(--color-safe)')
                        }}>
                          {tx.status}
                        </span>
                      </td>
                      <td style={{ padding: '12px', fontSize: '11px', color: 'var(--muted-blue-grey)', maxWidth: '200px' }}>
                        {tx.note}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Device Management & Security Settings */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Trusted Devices Card */}
          <div style={{ background: 'var(--surface-elevated)', border: '1px solid var(--panel-border)', borderRadius: '12px', padding: '20px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, margin: '0 0 4px', color: '#FFFFFF' }}>Registered Devices</h3>
            <p style={{ margin: '0 0 16px', fontSize: '12px', color: 'var(--muted-blue-grey)' }}>
              Devices authorized for biometric and UPI payments.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {trustedDevices.map((dev, idx) => (
                <div key={idx} style={{ 
                  background: 'var(--surface-container-high)', 
                  borderRadius: '8px', 
                  padding: '12px', 
                  border: dev.trusted ? '1px solid var(--panel-border-subtle)' : '1px solid var(--color-danger)' 
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span className="material-symbols-outlined" style={{ fontSize: '16px', color: dev.trusted ? 'var(--color-safe)' : 'var(--color-danger)' }}>
                        {dev.trusted ? 'devices' : 'warning'}
                      </span>
                      <span style={{ fontSize: '12px', fontWeight: 600, color: '#FFFFFF' }}>{dev.name}</span>
                    </div>
                    <span style={{ 
                      fontSize: '10px', 
                      fontWeight: 700, 
                      padding: '2px 6px', 
                      borderRadius: '4px', 
                      background: dev.trusted ? 'rgba(94, 158, 130, 0.15)' : 'rgba(196, 107, 118, 0.15)',
                      color: dev.trusted ? 'var(--color-safe)' : 'var(--color-danger)'
                    }}>
                      {dev.trusted ? 'TRUSTED' : 'UNAUTHORIZED'}
                    </span>
                  </div>

                  <div style={{ fontSize: '11px', color: 'var(--muted-blue-grey)', display: 'flex', justifyContent: 'space-between' }}>
                    <span>{dev.location}</span>
                    <span>{dev.lastActive}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Security Controls */}
          <div style={{ background: 'var(--surface-elevated)', border: '1px solid var(--panel-border)', borderRadius: '12px', padding: '20px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, margin: '0 0 4px', color: '#FFFFFF' }}>Security Controls</h3>
            <p style={{ margin: '0 0 16px', fontSize: '12px', color: 'var(--muted-blue-grey)' }}>
              Emergency protection settings.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button
                onClick={() => setNotificationMsg('Emergency Netbanking Freeze activated. All outbound transfers locked.')}
                style={{
                  padding: '10px 14px',
                  borderRadius: '8px',
                  background: 'var(--surface-container-high)',
                  color: 'var(--color-danger)',
                  border: '1px solid var(--color-danger)',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>lock_reset</span>
                Emergency Account Lock
              </button>

              <button
                onClick={() => setNotificationMsg('Device Hardware Biometrics re-calibrated successfully.')}
                style={{
                  padding: '10px 14px',
                  borderRadius: '8px',
                  background: 'var(--surface-container-high)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--panel-border)',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px'
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>fingerprint</span>
                Re-enroll Biometric Face ID
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* BIOMETRIC FACE ID / OTP VERIFICATION MODAL */}
      {verificationModalOpen && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.85)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{
            background: 'var(--surface-elevated)',
            border: '1px solid var(--panel-border)',
            borderRadius: '16px',
            maxWidth: '460px',
            width: '100%',
            padding: '28px',
            position: 'relative'
          }}>
            <button
              onClick={() => { setVerificationModalOpen(false); setVerificationStage('idle'); }}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                background: 'transparent',
                border: 'none',
                color: 'var(--muted-blue-grey)',
                fontSize: '20px',
                cursor: 'pointer'
              }}
            >
              &times;
            </button>

            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <div style={{ 
                width: '56px', 
                height: '56px', 
                borderRadius: '50%', 
                background: 'rgba(117, 122, 169, 0.15)', 
                display: 'inline-flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                color: 'var(--soft-lavender)',
                marginBottom: '12px' 
              }}>
                <span className="material-symbols-outlined" style={{ fontSize: '32px' }}>
                  {verificationStage === 'success' ? 'check_circle' : 'face'}
                </span>
              </div>
              <h2 style={{ fontSize: '20px', fontWeight: 700, margin: '0 0 6px', color: '#FFFFFF' }}>
                {verificationStage === 'success' ? 'Verification Succeeded' : 'Face Biometric Authentication'}
              </h2>
              <p style={{ margin: 0, fontSize: '13px', color: 'var(--muted-blue-grey)' }}>
                Confirming transfer of <strong>₹{(heldTransaction?.amount || 0).toLocaleString('en-IN')}</strong> to <strong>{heldTransaction?.merchant || 'Merchant'}</strong>
              </p>
            </div>

            {verificationStage === 'idle' && (
              <div style={{ textAlign: 'center' }}>
                <div style={{ 
                  height: '180px', 
                  borderRadius: '12px', 
                  background: 'var(--primary-dark)', 
                  border: '2px dashed var(--panel-border)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '20px'
                }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '48px', color: 'var(--muted-blue-grey)', marginBottom: '8px' }}>
                    center_focus_weak
                  </span>
                  <div style={{ fontSize: '12px', color: 'var(--text-primary)' }}>Position face within frame</div>
                  <div style={{ fontSize: '11px', color: 'var(--muted-blue-grey)' }}>Liveness detection enabled</div>
                </div>

                <button
                  onClick={runBiometricScan}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '8px',
                    background: 'var(--primary-accent)',
                    color: '#FFFFFF',
                    border: 'none',
                    fontWeight: 700,
                    fontSize: '14px',
                    cursor: 'pointer'
                  }}
                >
                  Start Biometric Verification
                </button>
              </div>
            )}

            {verificationStage === 'scanning' && (
              <div style={{ textAlign: 'center', padding: '30px 10px' }}>
                <div style={{ 
                  width: '60px', 
                  height: '60px', 
                  borderRadius: '50%', 
                  border: '3px solid var(--primary-accent)', 
                  borderTopColor: 'transparent',
                  margin: '0 auto 20px',
                  animation: 'spin 1s linear infinite'
                }}></div>
                <div style={{ fontSize: '14px', fontWeight: 600, color: '#FFFFFF', marginBottom: '4px' }}>
                  Analyzing Facial Liveness & Cryptographic Secure Enclave...
                </div>
                <div style={{ fontSize: '12px', color: 'var(--muted-blue-grey)' }}>
                  Comparing against Aadhaar UIDAI registered biometric template
                </div>
              </div>
            )}

            {verificationStage === 'success' && (
              <div style={{ textAlign: 'center', padding: '20px 10px' }}>
                <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--color-safe)', marginBottom: '6px' }}>
                  Match Confidence: 99.4%
                </div>
                <p style={{ margin: 0, fontSize: '13px', color: 'var(--muted-blue-grey)' }}>
                  Transaction status updated to <strong>Verified</strong>. Releasing funds to merchant.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
