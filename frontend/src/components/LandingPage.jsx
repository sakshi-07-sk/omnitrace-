import React, { useState } from 'react';

export default function LandingPage({ onOpenLogin, onExplore }) {
  const [activeTab, setActiveTab] = useState('models');

  return (
    <div className="landing-container" style={{ minHeight: '100vh', background: 'var(--primary-dark)', color: 'var(--text-primary)' }}>
      {/* Top Navigation */}
      <header style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        background: 'rgba(17, 18, 23, 0.95)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid var(--panel-border)',
        padding: '0 32px'
      }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'var(--surface-container-high)',
              border: '1px solid rgba(185, 191, 243, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--soft-lavender)'
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>shield_lock</span>
            </div>
            <span style={{ fontSize: '1.15rem', fontWeight: 700, letterSpacing: '0.05em', color: 'var(--text-primary)', textTransform: 'uppercase', fontFamily: 'var(--font-heading)' }}>
              OMNITRACE
            </span>
          </div>

          <nav style={{ display: 'flex', alignItems: 'center', gap: '28px' }}>
            <a href="#features" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 500 }}>Architecture</a>
            <a href="#models" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 500 }}>Neural Models</a>
            <a href="#compliance" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 500 }}>Compliance</a>
            <button 
              onClick={onOpenLogin}
              style={{
                background: 'var(--surface-elevated)',
                color: 'var(--text-primary)',
                border: '1px solid var(--panel-border)',
                padding: '6px 14px',
                borderRadius: '8px',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              Sign In
            </button>
            <button 
              onClick={() => onOpenLogin('investigator')}
              style={{
                background: 'var(--primary-accent)',
                color: 'var(--text-primary)',
                border: '1px solid rgba(185, 191, 243, 0.25)',
                padding: '6px 16px',
                borderRadius: '8px',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              Launch Console
            </button>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section style={{ maxWidth: '1280px', margin: '0 auto', padding: '64px 32px 48px', position: 'relative' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '48px', alignItems: 'center' }}>
          {/* Left Column: Heading & Value Prop */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 14px',
              borderRadius: '999px',
              background: 'var(--surface-elevated)',
              border: '1px solid var(--panel-border)',
              width: 'fit-content'
            }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-safe)' }}></span>
              <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-secondary)', fontWeight: 600 }}>
                NEURAL ENGINE v4.2 • PRODUCTION ACTIVE
              </span>
            </div>

            <h1 style={{
              fontSize: 'clamp(2.2rem, 4vw, 3.2rem)',
              fontWeight: 800,
              lineHeight: 1.15,
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-heading)'
            }}>
              Real-Time Financial Fraud Detection & Explainable Neural Risk Intelligence.
            </h1>

            <p style={{ fontSize: '1.05rem', color: 'var(--text-secondary)', lineHeight: 1.6, maxWidth: '540px' }}>
              Engineered for commercial banking, UPI networks, and digital payment gateways. Delivers sub-15ms multi-model inference, deterministic SHAP feature attributions, and graph neural syndicate mapping.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', paddingTop: '8px' }}>
              <button
                onClick={() => onOpenLogin('investigator')}
                style={{
                  background: 'var(--primary-accent)',
                  color: 'var(--text-primary)',
                  border: '1px solid rgba(185, 191, 243, 0.3)',
                  padding: '12px 24px',
                  borderRadius: '10px',
                  fontSize: '0.95rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 14px rgba(0,0,0,0.4)'
                }}
              >
                <span>Launch Investigator Workspace</span>
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>arrow_forward</span>
              </button>

              <button
                onClick={() => onOpenLogin('admin')}
                style={{
                  background: 'var(--surface-elevated)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--panel-border)',
                  padding: '12px 22px',
                  borderRadius: '10px',
                  fontSize: '0.95rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <span>Bank Admin Portal</span>
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>admin_panel_settings</span>
              </button>
            </div>
          </div>

          {/* Right Column: Live Inference Preview Card */}
          <div style={{
            background: 'var(--surface-charcoal)',
            border: '1px solid var(--panel-border)',
            borderRadius: '16px',
            padding: '24px',
            boxShadow: 'var(--glass-shadow)',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--panel-border-subtle)', paddingBottom: '12px' }}>
              <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-secondary)', fontWeight: 600 }}>
                LIVE INFERENCE STREAM
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-safe)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--color-safe)' }}></span>
                99.4% PREVENTION RATE
              </span>
            </div>

            <div style={{
              background: 'var(--surface-elevated)',
              border: '1px solid var(--panel-border-subtle)',
              borderRadius: '10px',
              padding: '14px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: 'var(--soft-lavender)' }}>
                  TXN_85000_MUMBAI (₹85,000)
                </span>
                <span className="risk-badge critical">
                  RISK 94/100
                </span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>
                High-velocity nocturnal IMPS transfer flagged. 20-minute adaptive hold activated for Face ID/OTP verification.
              </p>
            </div>

            {/* Micro Feature Impact Waterfall */}
            <div style={{
              background: 'var(--surface-elevated)',
              border: '1px solid var(--panel-border-subtle)',
              borderRadius: '10px',
              padding: '14px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                <span>TOP SHAP ATTRIBUTIONS</span>
                <span style={{ color: 'var(--soft-lavender)' }}>LOG-ODDS</span>
              </div>
              
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '3px' }}>
                  <span>Velocity 1h Spike</span>
                  <span style={{ color: 'var(--color-danger)', fontFamily: 'var(--font-mono)' }}>+0.42</span>
                </div>
                <div style={{ width: '100%', height: '5px', background: 'var(--surface-container-lowest)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ width: '84%', height: '100%', background: 'var(--color-danger)' }}></div>
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '3px' }}>
                  <span>Device Fingerprint Drift</span>
                  <span style={{ color: 'var(--soft-lavender)', fontFamily: 'var(--font-mono)' }}>+0.31</span>
                </div>
                <div style={{ width: '100%', height: '5px', background: 'var(--surface-container-lowest)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ width: '62%', height: '100%', background: 'var(--primary-accent)' }}></div>
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '3px' }}>
                  <span>Beneficiary Mule Link</span>
                  <span style={{ color: 'var(--muted-indigo)', fontFamily: 'var(--font-mono)' }}>+0.24</span>
                </div>
                <div style={{ width: '100%', height: '5px', background: 'var(--surface-container-lowest)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ width: '48%', height: '100%', background: 'var(--muted-indigo)' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* High-Level Telemetry Bar */}
      <section style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 32px 48px' }}>
        <div style={{
          background: 'var(--surface-charcoal)',
          border: '1px solid var(--panel-border)',
          borderRadius: '12px',
          padding: '24px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '24px'
        }}>
          <div>
            <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.05em' }}>
              VOLUME PROTECTED
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '4px', fontFamily: 'var(--font-heading)' }}>
              ₹4,892.4 Cr
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--color-safe)', marginTop: '2px' }}>
              Across 57 commercial & UPI rails
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.05em' }}>
              PREVENTION ACCURACY
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--color-safe)', marginTop: '4px', fontFamily: 'var(--font-heading)' }}>
              99.4%
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              &lt; 0.08% False positive rate
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.05em' }}>
              INFERENCE LATENCY
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--soft-lavender)', marginTop: '4px', fontFamily: 'var(--font-heading)' }}>
              11.4 ms
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              Sub-50ms hard SLA target
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.05em' }}>
              ADAPTIVE QUARANTINE
            </div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--color-warning)', marginTop: '4px', fontFamily: 'var(--font-heading)' }}>
              20 Mins
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              Biometric Face ID & OTP hold
            </div>
          </div>
        </div>
      </section>

      {/* Core Architecture Section */}
      <section id="features" style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 32px 64px' }}>
        <div style={{ marginBottom: '28px' }}>
          <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--soft-lavender)', fontWeight: 600 }}>
            CORE INTELLIGENCE ARCHITECTURE
          </span>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '4px' }}>
            Built for High-Stakes Institutional Financial Security
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
          {/* Card 1: Neural Risk Engine */}
          <div className="surface-card" style={{ padding: '28px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '20px' }}>
            <div>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'var(--surface-charcoal)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--soft-lavender)', marginBottom: '16px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '22px' }}>neurology</span>
              </div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
                Neural Risk Engine
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                Multi-model consensus integrating Deep Neural Networks (DNN), Long Short-Term Memory (LSTM), Graph Neural Networks (GNN), Autoencoders, and Transformer attention.
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              <span style={{ padding: '3px 8px', borderRadius: '5px', background: 'var(--surface-charcoal)', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>DNN</span>
              <span style={{ padding: '3px 8px', borderRadius: '5px', background: 'var(--surface-charcoal)', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>LSTM</span>
              <span style={{ padding: '3px 8px', borderRadius: '5px', background: 'var(--surface-charcoal)', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>GNN</span>
              <span style={{ padding: '3px 8px', borderRadius: '5px', background: 'var(--surface-charcoal)', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Autoencoder</span>
              <span style={{ padding: '3px 8px', borderRadius: '5px', background: 'var(--surface-charcoal)', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Transformer</span>
            </div>
          </div>

          {/* Card 2: Explainable AI (SHAP) */}
          <div className="surface-card" style={{ padding: '28px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '20px' }}>
            <div>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'var(--surface-charcoal)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--soft-lavender)', marginBottom: '16px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '22px' }}>analytics</span>
              </div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
                Explainable AI (SHAP)
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                Audit-ready Shapley value feature attribution explaining exactly why a transaction was flagged, turning black-box neural scores into transparent forensic evidence.
              </p>
            </div>
            <div style={{ padding: '10px 14px', borderRadius: '8px', background: 'var(--surface-charcoal)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Audit Readiness</span>
              <span style={{ color: 'var(--color-safe)', fontWeight: 600 }}>100% Deterministic</span>
            </div>
          </div>

          {/* Card 3: Fraud Network Graph */}
          <div className="surface-card" style={{ padding: '28px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '20px' }}>
            <div>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'var(--surface-charcoal)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--soft-lavender)', marginBottom: '16px' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '22px' }}>hub</span>
              </div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
                Fraud Network Graph
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                Real-time topological entity resolution detecting mule rings, shared device clusters, and circular wash transfer loops across retail and corporate banking rails.
              </p>
            </div>
            <div style={{ padding: '10px 14px', borderRadius: '8px', background: 'var(--surface-charcoal)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Topology Link</span>
              <span style={{ color: 'var(--color-danger)', fontWeight: 600 }}>2-Hop Ring Detection</span>
            </div>
          </div>
        </div>
      </section>

      {/* Compliance & Trust Badges */}
      <section id="compliance" style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 32px 64px' }}>
        <div style={{
          background: 'var(--surface-charcoal)',
          border: '1px solid var(--panel-border)',
          borderRadius: '14px',
          padding: '32px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '32px',
          alignItems: 'center'
        }}>
          <div>
            <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--soft-lavender)', fontWeight: 600 }}>
              REGULATORY COMPLIANCE
            </span>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '4px' }}>
              Enterprise Institutional Readiness
            </h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '8px', lineHeight: 1.6 }}>
              Architected for sovereign private cloud and on-premise banking VPC deployments with zero customer PII leakage and verifiable audit logs.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
            <div style={{ padding: '14px', borderRadius: '8px', background: 'var(--surface-elevated)', textAlign: 'center', border: '1px solid var(--panel-border-subtle)' }}>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>SOC2 Type II</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '2px' }}>Certified Controls</div>
            </div>
            <div style={{ padding: '14px', borderRadius: '8px', background: 'var(--surface-elevated)', textAlign: 'center', border: '1px solid var(--panel-border-subtle)' }}>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>RBI Master Directions</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '2px' }}>Fraud Risk Management</div>
            </div>
            <div style={{ padding: '14px', borderRadius: '8px', background: 'var(--surface-elevated)', textAlign: 'center', border: '1px solid var(--panel-border-subtle)' }}>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>PCI-DSS v4.0</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '2px' }}>Payment Rail Security</div>
            </div>
            <div style={{ padding: '14px', borderRadius: '8px', background: 'var(--surface-elevated)', textAlign: 'center', border: '1px solid var(--panel-border-subtle)' }}>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>ISO 27001</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '2px' }}>Information Security</div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--panel-border)', background: 'var(--surface-charcoal)', padding: '24px 32px' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '16px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          <div>© 2026 OMNITRACE Systems. All financial fraud telemetry & neural intelligence reserved.</div>
          <div style={{ display: 'flex', gap: '20px' }}>
            <span>Privacy Policy</span>
            <span>Security Whitepaper</span>
            <span>API Documentation</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
