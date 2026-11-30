import React, { useState } from 'react';

export default function AIModelIntelligence() {
  const [viewMode, setViewMode] = useState('weighted'); // 'weighted' or 'raw'
  const [selectedModel, setSelectedModel] = useState('gnn');

  const models = [
    {
      id: 'gnn',
      name: 'GNN',
      title: 'Graph Neural Network',
      purpose: 'Financial Entity Relationship & Syndicate Loop Detection',
      primarySignal: '1-hop mule ring link with circular funds routing',
      rawScore: 98,
      weightedPts: '+25.5',
      weightPercent: '26.0%',
      confidence: '99.5%',
      latency: '9.2ms',
      status: 'OPTIMAL',
      rank: 'RANK #1',
      badgeColor: 'var(--primary-accent)',
      tagColor: 'var(--soft-lavender)',
      accentColor: '#757AA9'
    },
    {
      id: 'lstm',
      name: 'LSTM',
      title: 'Long Short-Term Memory',
      purpose: 'Temporal Transaction Velocity & Off-Hours Spending Shifts',
      primarySignal: 'Nocturnal 02:30 AM sequence with rapid fund dispersion',
      rawScore: 96,
      weightedPts: '+21.1',
      weightPercent: '22.0%',
      confidence: '99.1%',
      latency: '6.8ms',
      status: 'OPTIMAL',
      rank: 'RANK #2',
      badgeColor: 'var(--muted-indigo)',
      tagColor: 'var(--soft-lavender)',
      accentColor: '#7D82AB'
    },
    {
      id: 'transformer',
      name: 'Transformer',
      title: 'Attention Sequence Engine',
      purpose: 'Multi-Head Attention Cross-Corridor Behavioral Modeling',
      primarySignal: 'Cross-corridor attention divergence & abnormal split timing',
      rawScore: 93,
      weightedPts: '+18.6',
      weightPercent: '20.0%',
      confidence: '98.8%',
      latency: '11.4ms',
      status: 'OPTIMAL',
      rank: 'RANK #3',
      badgeColor: 'var(--secondary-dark-grey)',
      tagColor: 'var(--soft-lavender)',
      accentColor: '#B9BFF3'
    },
    {
      id: 'dnn',
      name: 'DNN',
      title: 'Deep Neural Tabular Classifier',
      purpose: 'Multi-Layer Perceptron Feature Variance & MCC Scoring',
      primarySignal: 'Tabular behavioral variance across 38 baseline indicators',
      rawScore: 91,
      weightedPts: '+16.4',
      weightPercent: '18.0%',
      confidence: '98.4%',
      latency: '4.1ms',
      status: 'OPTIMAL',
      rank: 'RANK #4',
      badgeColor: 'var(--secondary-dark-grey)',
      tagColor: 'var(--soft-lavender)',
      accentColor: '#505260'
    },
    {
      id: 'autoencoder',
      name: 'Autoencoder',
      title: 'Unsupervised Reconstruction Net',
      purpose: 'Zero-Day Anomaly & Novel Attack Pattern Isolation',
      primarySignal: '4.8σ bottleneck reconstruction error from historical manifold',
      rawScore: 89,
      weightedPts: '+12.5',
      weightPercent: '14.0%',
      confidence: '97.2%',
      latency: '3.5ms',
      status: 'OPTIMAL',
      rank: 'RANK #5',
      badgeColor: 'var(--secondary-dark-grey)',
      tagColor: 'var(--soft-lavender)',
      accentColor: '#9196AF'
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header Banner: Multi-Modal Neural Ensemble */}
      <section className="surface-card" style={{ padding: '24px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '20px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--soft-lavender)', fontWeight: 600 }}>
                UNIFIED RISK ENGINE
              </span>
              <span style={{ color: 'var(--text-muted)' }}>/</span>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '2px 8px',
                borderRadius: '999px',
                background: 'rgba(94, 158, 130, 0.15)',
                color: 'var(--color-safe)',
                fontSize: '0.72rem',
                fontWeight: 600
              }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--color-safe)' }}></span>
                QUORUM LOCKED (5/5)
              </span>
            </div>

            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>
              Multi-Modal Neural Ensemble
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', maxWidth: '640px' }}>
              Real-time consensus across tabular, temporal, graph-relational, reconstruction, and sequence-attention architectures for zero-day fraud prevention.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {/* Combined Risk Score */}
            <div style={{ background: 'var(--surface-charcoal)', border: '1px solid var(--panel-border)', borderRadius: '12px', padding: '14px 20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ position: 'relative', width: '50px', height: '50px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }} viewBox="0 0 56 56">
                  <circle cx="28" cy="28" r="23" fill="none" stroke="#272936" strokeWidth="4" />
                  <circle cx="28" cy="28" r="23" fill="none" stroke="var(--color-danger)" strokeWidth="4" strokeDasharray="144.5" strokeDashoffset="8.67" strokeLinecap="round" />
                </svg>
                <span style={{ position: 'absolute', fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-danger)', fontFamily: 'var(--font-mono)' }}>94%</span>
              </div>
              <div>
                <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 600 }}>Combined Risk Score</span>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                  <span style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>94</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>/ 100</span>
                  <span style={{ padding: '2px 6px', borderRadius: '4px', background: 'rgba(196, 107, 118, 0.15)', color: 'var(--color-danger)', fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase' }}>
                    Critical
                  </span>
                </div>
              </div>
            </div>

            {/* Parallel Latency */}
            <div style={{ background: 'var(--surface-charcoal)', border: '1px solid var(--panel-border)', borderRadius: '12px', padding: '14px 20px' }}>
              <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 600 }}>Parallel Latency</span>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--soft-lavender)', fontFamily: 'var(--font-mono)', marginTop: '2px' }}>
                11.4 <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>ms</span>
              </div>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>SLA Target: &lt; 25.0ms</span>
            </div>
          </div>
        </div>
      </section>

      {/* Section 01: Weighted Output Synthesis */}
      <section className="surface-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
          <div>
            <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', fontWeight: 600 }}>
              01 // WEIGHTED OUTPUT SYNTHESIS
            </span>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
              Ensemble Risk Attribution
            </h3>
          </div>

          <div style={{
            display: 'flex',
            background: 'var(--surface-charcoal)',
            padding: '3px',
            borderRadius: '8px',
            border: '1px solid var(--panel-border)'
          }}>
            <button
              type="button"
              onClick={() => setViewMode('weighted')}
              style={{
                padding: '6px 14px',
                borderRadius: '6px',
                border: 'none',
                fontSize: '0.78rem',
                fontWeight: viewMode === 'weighted' ? 600 : 500,
                background: viewMode === 'weighted' ? 'var(--primary-accent)' : 'transparent',
                color: viewMode === 'weighted' ? 'var(--text-primary)' : 'var(--text-secondary)',
                cursor: 'pointer'
              }}
            >
              Weighted Contribution
            </button>
            <button
              type="button"
              onClick={() => setViewMode('raw')}
              style={{
                padding: '6px 14px',
                borderRadius: '6px',
                border: 'none',
                fontSize: '0.78rem',
                fontWeight: viewMode === 'raw' ? 600 : 500,
                background: viewMode === 'raw' ? 'var(--primary-accent)' : 'transparent',
                color: viewMode === 'raw' ? 'var(--text-primary)' : 'var(--text-secondary)',
                cursor: 'pointer'
              }}
            >
              Raw Model Score
            </button>
          </div>
        </div>

        {/* Stacked Proportion Bar */}
        <div>
          <div style={{ width: '100%', height: '14px', borderRadius: '7px', background: 'var(--surface-charcoal)', overflow: 'hidden', display: 'flex', gap: '2px', padding: '2px' }}>
            <div style={{ width: '27.1%', height: '100%', background: '#757AA9', borderRadius: '5px 0 0 5px' }} title="GNN: 25.5 pts (26%)"></div>
            <div style={{ width: '22.5%', height: '100%', background: '#7D82AB' }} title="LSTM: 21.1 pts (22%)"></div>
            <div style={{ width: '19.8%', height: '100%', background: '#B9BFF3' }} title="Transformer: 18.6 pts (20%)"></div>
            <div style={{ width: '17.4%', height: '100%', background: '#505260' }} title="DNN: 16.4 pts (18%)"></div>
            <div style={{ width: '13.2%', height: '100%', background: '#9196AF', borderRadius: '0 5px 5px 0' }} title="Autoencoder: 12.5 pts (14%)"></div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '8px', fontFamily: 'var(--font-mono)' }}>
            <span>0.00 Minimum</span>
            <span>Baseline Threshold: 65.00</span>
            <span style={{ color: 'var(--color-danger)', fontWeight: 600 }}>Final Consensus: 94.04 / 100</span>
          </div>
        </div>

        {/* Contribution Legend Chips */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '10px' }}>
          {models.map((m) => (
            <div
              key={m.id}
              onClick={() => setSelectedModel(m.id)}
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                background: selectedModel === m.id ? 'var(--surface-container-high)' : 'var(--surface-charcoal)',
                border: `1px solid ${selectedModel === m.id ? 'rgba(185, 191, 243, 0.4)' : 'var(--panel-border-subtle)'}`,
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: m.accentColor }}></span>
                  {m.name}
                </span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>w: {m.weightPercent}</span>
              </div>
              <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                {viewMode === 'weighted' ? `${m.weightedPts} pts` : `${m.rawScore}/100`}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 02: Active Neural Architectures (Individual Sections) */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', fontWeight: 600 }}>
              02 // INDIVIDUAL ARCHITECTURE PROFILES
            </span>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
              Deep Dive into All 5 Neural Models
            </h3>
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Click any model above to highlight</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
          {models.map((m) => {
            const isHighlighted = selectedModel === m.id;

            return (
              <div
                key={m.id}
                className="surface-card"
                onClick={() => setSelectedModel(m.id)}
                style={{
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '16px',
                  background: isHighlighted ? 'var(--surface-container-high)' : 'var(--surface-elevated)',
                  border: isHighlighted ? '1px solid rgba(185, 191, 243, 0.4)' : '1px solid var(--panel-border)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>
                        {m.name}
                      </span>
                      <span style={{ padding: '2px 6px', borderRadius: '4px', background: 'var(--surface-charcoal)', fontSize: '0.68rem', color: 'var(--soft-lavender)', fontWeight: 600 }}>
                        {m.rank}
                      </span>
                    </div>
                    <span style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--color-danger)', fontFamily: 'var(--font-mono)' }}>
                      {m.rawScore}<span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>/100</span>
                    </span>
                  </div>

                  <div style={{ fontSize: '0.825rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px' }}>
                    {m.title}
                  </div>

                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '12px' }}>
                    {m.purpose}
                  </p>

                  <div style={{ background: 'var(--surface-charcoal)', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--panel-border-subtle)' }}>
                    <span style={{ fontSize: '0.68rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 600 }}>Primary Detected Signal</span>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-primary)', fontWeight: 500, marginTop: '2px' }}>
                      {m.primarySignal}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', borderTop: '1px solid var(--panel-border-subtle)', paddingTop: '12px' }}>
                  <div>
                    <span style={{ fontSize: '0.68rem', color: 'var(--text-secondary)' }}>Confidence</span>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>{m.confidence}</div>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.68rem', color: 'var(--text-secondary)' }}>Latency</span>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--soft-lavender)', fontFamily: 'var(--font-mono)' }}>{m.latency}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '0.68rem', color: 'var(--text-secondary)' }}>Weight</span>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--primary-accent)', fontFamily: 'var(--font-mono)' }}>{m.weightPercent}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
