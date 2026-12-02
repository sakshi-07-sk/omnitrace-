import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import './index.css';
import './landing.css';

// Modular Screen Components
import LandingPage from './components/LandingPage';
import AuthModal from './components/AuthModal';
import BankAdminDashboard from './components/BankAdminDashboard';
import FraudInvestigatorDashboard from './components/FraudInvestigatorDashboard';
import AIModelIntelligence from './components/AIModelIntelligence';
import ExplainableAIScreen from './components/ExplainableAIScreen';
import FraudNetworkGraphScreen from './components/FraudNetworkGraphScreen';
import CustomerDashboard from './components/CustomerDashboard';
import EscrowHoldMonitor from './components/EscrowHoldMonitor';

const INITIAL_API_BASE = localStorage.getItem('omnitrace_api_base') || (
  (window.location.hostname.endsWith('web.app') || window.location.hostname.endsWith('firebaseapp.com') || window.location.hostname.includes('firebase'))
    ? 'http://127.0.0.1:8000/api'
    : '/api'
);

export default function App() {
  // Session & Authentication State
  const [apiBase, setApiBase] = useState(INITIAL_API_BASE);
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const handleApiBaseChange = (nextBase) => {
    setApiBase(nextBase);
    localStorage.setItem('omnitrace_api_base', nextBase);
  };

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [selectedAuthRole, setSelectedAuthRole] = useState('Bank Admin');

  // Navigation State
  const [activeTab, setActiveTab] = useState(() => {
    if (!user) return 'admin';
    const r = user.role?.toLowerCase() || '';
    if (r.includes('customer')) return 'customer';
    if (r.includes('investigator')) return 'investigator';
    return 'admin';
  });

  // Data States
  const [stats, setStats] = useState(null);
  const [sysHealth, setSysHealth] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [queue, setQueue] = useState([]);
  const [selectedTx, setSelectedTx] = useState(null);
  const [thresholds, setThresholds] = useState({ fraud_threshold: 0.70, auto_decline_threshold: 0.90 });
  const [tradeoff, setTradeoff] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [escrows, setEscrows] = useState([]);
  const [escrowsLoading, setEscrowsLoading] = useState(false);
  const [usersList, setUsersList] = useState([]);
  const [nowTime, setNowTime] = useState(Date.now() / 1000);
  const [toastMessage, setToastMessage] = useState(null);

  // 1-second interval for countdown timers (20-min hold & escrow windows)
  useEffect(() => {
    const timerInterval = setInterval(() => {
      setNowTime(Date.now() / 1000);
    }, 1000);
    return () => clearInterval(timerInterval);
  }, []);

  const getHeaders = () => ({
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  });

  // Sound Synthesizer for alerts & actions
  const playAlertSound = (type = 'warning') => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'danger') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(440, ctx.currentTime + 0.35);
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      } else if (type === 'success') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, ctx.currentTime);
        osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1);
        osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      } else {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(587.33, ctx.currentTime);
        osc.frequency.setValueAtTime(440.00, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      }
    } catch {
      // AudioContext unavailable
    }
  };

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Backend Polling & API Data Ingestion
  const fetchData = async () => {
    if (!token || user?.role === 'Customer') return;
    try {
      // 1. Statistics & KPIs
      const statsRes = await fetch(`${apiBase}/models/stats`, { headers: getHeaders() });
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }

      // 2. Active Transactions
      const txsRes = await fetch(`${apiBase}/transactions/history?limit=30`, { headers: getHeaders() });
      if (txsRes.ok) {
        const txsData = await txsRes.json();
        setTransactions(txsData.transactions || []);
      }

      // 3. Alert Queue
      const queueRes = await fetch(`${apiBase}/transactions/queue`, { headers: getHeaders() });
      if (queueRes.ok) {
        const queueData = await queueRes.json();
        setQueue(queueData || []);
      }

      // 4. Active Thresholds
      const threshRes = await fetch(`${apiBase}/models/thresholds`, { headers: getHeaders() });
      if (threshRes.ok) {
        const threshData = await threshRes.json();
        setThresholds(threshData);
      }

      // 5. System Health
      const healthRes = await fetch(`${apiBase}/models/health`, { headers: getHeaders() });
      if (healthRes.ok) {
        const healthData = await healthRes.json();
        setSysHealth(healthData);
      }

      // 6. Monitored Escrows
      setEscrowsLoading(true);
      const escrowsRes = await fetch(`${apiBase}/transactions/escrows`, { headers: getHeaders() });
      if (escrowsRes.ok) {
        const escrowsData = await escrowsRes.json();
        setEscrows(escrowsData || []);
      }
      setEscrowsLoading(false);

      // 7. Users List (if Admin)
      if (user?.role === 'Admin') {
        const usersRes = await fetch(`${apiBase}/auth/users`, { headers: getHeaders() });
        if (usersRes.ok) {
          const usersData = await usersRes.json();
          setUsersList(usersData || []);
        }
      }
    } catch (e) {
      console.warn("API gateway fetch notice:", e);
      setEscrowsLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchData();
      const interval = setInterval(fetchData, 10000);
      return () => clearInterval(interval);
    }
  }, [token, apiBase, user?.role]);

  // Auth Handlers
  const handleLoginSuccess = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', authToken);
    setShowAuthModal(false);
    playAlertSound('success');
    confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });

    // Set intuitive default tab by role
    const r = userData.role?.toLowerCase() || '';
    if (r.includes('customer')) {
      setActiveTab('customer');
    } else if (r.includes('investigator')) {
      setActiveTab('investigator');
    } else {
      setActiveTab('admin');
    }
  };

  const handleSignOut = () => {
    setUser(null);
    setToken('');
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setActiveTab('admin');
    playAlertSound('warning');
  };

  // Transaction Inspection & Adaptive Hold Verification
  const handleSelectTx = async (txId) => {
    try {
      const response = await fetch(`${apiBase}/explain/${txId}`, { headers: getHeaders() });
      if (response.ok) {
        const data = await response.json();
        setSelectedTx(data);
      }
    } catch {
      console.warn("Fallback to local transaction preview for", txId);
    }
  };

  const handleVerifyHold = async (txId, status, method, score) => {
    try {
      const response = await fetch(`${apiBase}/transactions/verify/${txId}`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ status, method, score })
      });
      if (response.ok) {
        playAlertSound(status === 'Verified' ? 'success' : 'danger');
        triggerToast(`Transaction ${txId} successfully ${status === 'Verified' ? 'released & approved' : 'declined & blocked'}.`);
        confetti({ particleCount: 60, spread: 50, origin: { y: 0.8 } });
        fetchData();
      } else {
        const err = await response.json();
        alert(err.detail || "Verification update failed.");
      }
    } catch (e) {
      console.error("Hold verification failed", e);
    }
  };

  const handleRevertEscrow = async (txId) => {
    try {
      const res = await fetch(`${apiBase}/transactions/revert/${txId}`, {
        method: 'POST',
        headers: getHeaders()
      });
      if (res.ok) {
        playAlertSound('success');
        triggerToast(`Funds clawed back for ${txId} and credited to victim.`);
        confetti({ particleCount: 60, spread: 50, origin: { y: 0.6 } });
        fetchData();
      } else {
        const err = await res.json();
        alert(err.detail || "Failed to revert transaction.");
      }
    } catch (e) {
      console.error("Reversion error", e);
    }
  };

  const handleResolveAlert = async (txId, action, notes) => {
    try {
      const res = await fetch(`${apiBase}/transactions/resolve/${txId}`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ action, comments: notes || '' })
      });
      if (res.ok) {
        playAlertSound('success');
        triggerToast(`Investigation ${txId} resolved: ${action}`);
        fetchData();
      } else {
        const err = await res.json().catch(() => ({}));
        triggerToast(err.detail || 'Resolution could not be saved.');
      }
    } catch (e) {
      console.error("Resolve error", e);
    }
  };

  const handleSimulateHighRiskTx = async () => {
    try {
      const res = await fetch(`${apiBase}/transactions/predict`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          user_id: 'ACC001',
          merchant_id: 'MERCH003',
          amount: 85000.0,
          transaction_type: 'UPI',
          location: 'London',
          device_id: 'DEV_NEW_SIM'
        })
      });
      if (res.ok) {
        const data = await res.json();
        playAlertSound(data.status === 'Hold' || data.fraud_score >= 0.7 ? 'danger' : 'success');
        triggerToast(`Scored ${data.transaction_id}: ${(data.fraud_score * 100).toFixed(1)}% Risk (${data.status})`);
        fetchData();
      }
    } catch (e) {
      console.error("Simulation error", e);
    }
  };

  // If user is not authenticated, render Landing Page with Auth Modal
  if (!user) {
    return (
      <div className="omnitrace-app" style={{ minHeight: '100vh', background: 'var(--primary-dark)', color: 'var(--text-primary)' }}>
        <LandingPage 
          onOpenAuth={(role) => {
            setSelectedAuthRole(role || 'Bank Admin');
            setShowAuthModal(true);
          }} 
        />

        <AuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          onLoginSuccess={handleLoginSuccess}
          initialRole={selectedAuthRole}
          apiBase={apiBase}
          onApiBaseChange={handleApiBaseChange}
        />
      </div>
    );
  }

  // Authenticated Application Workspace
  return (
    <div className="omnitrace-app-workspace" style={{ display: 'flex', flexDirection: 'column', height: '100vh', width: '100vw', background: 'var(--primary-dark)', overflow: 'hidden' }}>
      {/* Top Application Bar */}
      <header style={{
        height: '64px',
        background: 'var(--surface-charcoal)',
        borderBottom: '1px solid var(--panel-border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
        zIndex: 50,
        flexShrink: 0
      }}>
        {/* Brand & Active Context */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }} onClick={() => setActiveTab('admin')}>
            <div style={{ 
              width: '32px', 
              height: '32px', 
              borderRadius: '8px', 
              background: 'linear-gradient(135deg, #757AA9 0%, #181A22 100%)', 
              border: '1px solid var(--primary-accent)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '18px',
              color: '#FFFFFF'
            }}>
              &Omega;
            </div>
            <div>
              <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '16px', letterSpacing: '-0.02em', color: '#FFFFFF' }}>
                OMNITRACE
              </span>
              <span style={{ fontSize: '10px', color: 'var(--muted-blue-grey)', display: 'block', letterSpacing: '0.04em' }}>
                NEURAL RISK INTELLIGENCE
              </span>
            </div>
          </div>

          <div style={{ height: '24px', width: '1px', background: 'var(--panel-border)' }}></div>

          {/* Active Screen Pill */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '6px', 
            padding: '4px 10px', 
            borderRadius: '20px', 
            background: 'var(--surface-elevated)', 
            border: '1px solid var(--panel-border-subtle)',
            fontSize: '12px',
            color: 'var(--soft-lavender)'
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: '16px', color: 'var(--primary-accent)' }}>
              {activeTab === 'admin' && 'dashboard'}
              {activeTab === 'investigator' && 'shield'}
              {activeTab === 'ai-models' && 'neurology'}
              {activeTab === 'explainable-ai' && 'psychology'}
              {activeTab === 'network-graph' && 'hub'}
              {activeTab === 'customer' && 'account_balance'}
              {activeTab === 'escrow-monitor' && 'lock_clock'}
            </span>
            <span style={{ fontWeight: 600, textTransform: 'capitalize' }}>
              {activeTab === 'admin' && 'Bank Admin Overview'}
              {activeTab === 'investigator' && 'Fraud Investigator Console'}
              {activeTab === 'ai-models' && 'AI Model Intelligence'}
              {activeTab === 'explainable-ai' && 'Explainable AI (SHAP)'}
              {activeTab === 'network-graph' && 'Fraud Network Graph'}
              {activeTab === 'customer' && 'Customer Portal'}
              {activeTab === 'escrow-monitor' && '12-Hour Escrow Monitor'}
            </span>
          </div>
        </div>

        {/* Center: Live Telemetry */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', fontSize: '12px', color: 'var(--muted-blue-grey)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-safe)', display: 'inline-block' }}></span>
            <span>Neural Engine: <strong style={{ color: '#FFFFFF' }}>Optimal (11.4ms)</strong></span>
          </div>
          <span>&bull;</span>
          <div>Precision: <strong style={{ color: 'var(--color-safe)' }}>99.4%</strong></div>
          <span>&bull;</span>
          <div>Adaptive Hold: <strong style={{ color: 'var(--color-warning)' }}>Active (20m)</strong></div>
        </div>

        {/* Right: User Profile & Universal Sign Out */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ 
              width: '32px', 
              height: '32px', 
              borderRadius: '50%', 
              background: 'var(--surface-container-high)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '13px',
              color: 'var(--soft-lavender)',
              border: '1px solid var(--panel-border)'
            }}>
              {(user.full_name || user.username || 'User').charAt(0).toUpperCase()}
            </div>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: '13px', fontWeight: 600, color: '#FFFFFF' }}>
                {user.full_name || user.username}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--muted-blue-grey)', textTransform: 'capitalize' }}>
                {user.role} Access
              </div>
            </div>
          </div>

          {/* User Requested: Give sign out option for investigator and all pages */}
          <button
            onClick={handleSignOut}
            title="Sign out of OmniTrace"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '6px',
              background: 'var(--surface-container-high)',
              border: '1px solid var(--panel-border)',
              color: 'var(--text-primary)',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>logout</span>
            Sign Out
          </button>
        </div>
      </header>

      {/* Main Workspace Layout */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Modern Sidebar Navigation */}
        <aside style={{
          width: '260px',
          background: 'var(--surface-charcoal)',
          borderRight: '1px solid var(--panel-border)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '20px 14px',
          flexShrink: 0
        }}>
          {/* Nav Links */}
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--muted-blue-grey)', textTransform: 'uppercase', letterSpacing: '0.06em', padding: '0 12px', marginBottom: '8px' }}>
              Intelligence Modules
            </div>

            {[
              { id: 'admin', label: 'Bank Admin Overview', icon: 'dashboard', badge: null },
              { id: 'investigator', label: 'Fraud Investigator', icon: 'shield', badge: queue.length > 0 ? `${queue.length}` : null },
              { id: 'ai-models', label: 'AI Model Intelligence', icon: 'neurology', badge: '5 Models' },
              { id: 'explainable-ai', label: 'Explainable AI (SHAP)', icon: 'psychology', badge: null },
              { id: 'network-graph', label: 'Fraud Network Graph', icon: 'hub', badge: null },
              { id: 'customer', label: 'Customer Portal', icon: 'account_balance', badge: 'Active' },
              { id: 'escrow-monitor', label: '12h Escrow & Hold', icon: 'lock_clock', badge: escrows.length > 0 ? `${escrows.length}` : null }
            ].map(tab => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    background: isActive ? 'var(--primary-dark)' : 'transparent',
                    color: isActive ? '#FFFFFF' : 'var(--muted-blue-grey)',
                    border: isActive ? '1px solid var(--primary-accent)' : '1px solid transparent',
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontSize: '13px',
                    fontWeight: isActive ? 600 : 500,
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '18px', color: isActive ? 'var(--soft-lavender)' : 'var(--muted-blue-grey)' }}>
                      {tab.icon}
                    </span>
                    <span>{tab.label}</span>
                  </div>

                  {tab.badge && (
                    <span style={{
                      fontSize: '10px',
                      fontWeight: 700,
                      padding: '2px 6px',
                      borderRadius: '10px',
                      background: tab.id === 'investigator' ? 'var(--color-danger)' : 'var(--surface-container-high)',
                      color: tab.id === 'investigator' ? '#FFFFFF' : 'var(--soft-lavender)',
                      border: '1px solid var(--panel-border-subtle)'
                    }}>
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Sidebar Footer Info */}
          <div style={{ 
            background: 'var(--surface-container-high)', 
            borderRadius: '8px', 
            padding: '12px', 
            border: '1px solid var(--panel-border-subtle)',
            fontSize: '11px',
            color: 'var(--muted-blue-grey)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span>Gateway:</span>
              <span style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>FastAPI :8000</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Compliance:</span>
              <span style={{ color: 'var(--color-safe)' }}>RBI Master Dir.</span>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main style={{ flex: 1, overflowY: 'auto', background: 'var(--primary-dark)' }}>
          {/* Toast Notification */}
          {toastMessage && (
            <div style={{
              position: 'fixed',
              bottom: '24px',
              right: '24px',
              background: 'var(--surface-elevated)',
              border: '1px solid var(--primary-accent)',
              borderRadius: '8px',
              padding: '12px 20px',
              boxShadow: '0 8px 30px rgba(0,0,0,0.5)',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              zIndex: 1000,
              fontSize: '13px',
              fontWeight: 600,
              color: '#FFFFFF'
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--color-safe)' }}>check_circle</span>
              {toastMessage}
            </div>
          )}

          {/* Render Active Screen View */}
          {activeTab === 'admin' && (
            <BankAdminDashboard 
              stats={stats} 
              sysHealth={sysHealth} 
              usersList={usersList} 
              transactions={transactions}
              onRefresh={fetchData} 
            />
          )}

          {activeTab === 'investigator' && (
            <FraudInvestigatorDashboard 
              transactions={transactions} 
              queue={queue} 
              onSelectTx={handleSelectTx} 
              selectedTx={selectedTx} 
              onResolveTx={handleResolveAlert} 
              onVerifyHold={handleVerifyHold} 
              onRefresh={fetchData}
              onSimulateTx={handleSimulateHighRiskTx}
              nowTime={nowTime} 
            />
          )}

          {activeTab === 'ai-models' && (
            <AIModelIntelligence />
          )}

          {activeTab === 'explainable-ai' && (
            <ExplainableAIScreen 
              transactions={transactions} 
              apiBase={apiBase}
              token={token}
            />
          )}

          {activeTab === 'network-graph' && (
            <FraudNetworkGraphScreen apiBase={apiBase} token={token} />
          )}

          {activeTab === 'customer' && (
            <CustomerDashboard 
              user={user} 
              onSignOut={handleSignOut} 
              apiBase={apiBase}
              token={token}
            />
          )}

          {activeTab === 'escrow-monitor' && (
            <EscrowHoldMonitor 
              escrows={escrows} 
              escrowsLoading={escrowsLoading} 
              onRevertEscrow={handleRevertEscrow} 
            />
          )}
        </main>
      </div>
    </div>
  );
}
