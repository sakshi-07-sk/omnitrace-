import React from 'react';

export default function EscrowHoldMonitor({
  escrows = [],
  escrowsLoading = false,
  onRevertEscrow
}) {
  const formatCountdown = (secs) => {
    if (secs <= 0) return 'Expired';
    const hrs = Math.floor(secs / 3600);
    const mins = Math.floor((secs % 3600) / 60);
    const scs = Math.floor(secs % 60);
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${scs.toString().padStart(2, '0')}`;
  };

  const activeEscrows = escrows.filter(e => e.status !== 'Reverted');
  const movedAlerts = escrows.filter(e => e.status === 'Moved');
  const revertedFunds = escrows.filter(e => e.status === 'Reverted').reduce((sum, e) => sum + (e.original_tx?.amount || 0), 0);
  const totalMonitored = escrows.reduce((sum, e) => sum + (e.original_tx?.amount || 0), 0);

  return (
    <div className="escrow-hold-monitor-view" style={{ padding: '24px 32px', maxWidth: '1440px', margin: '0 auto', color: 'var(--text-primary)' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
          <span style={{ 
            padding: '3px 8px', 
            borderRadius: '4px', 
            fontSize: '11px', 
            fontWeight: 700, 
            background: 'rgba(201, 154, 91, 0.15)', 
            color: 'var(--color-warning)',
            border: '1px solid rgba(201, 154, 91, 0.3)'
          }}>
            12-HOUR ESCROW & FUND FLOW PROTOCOL
          </span>
          <span style={{ fontSize: '12px', color: 'var(--muted-blue-grey)' }}>Automated Reversion Gateway</span>
        </div>
        <h1 style={{ fontSize: '24px', fontWeight: 700, margin: 0, color: '#FFFFFF' }}>
          12-Hour Escrow Queue & Chain-of-Custody Monitor
        </h1>
        <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--muted-blue-grey)' }}>
          Trace scammer fund dispersion hops in real time and execute cryptographic fund clawbacks before off-ramping.
        </p>
      </div>

      {/* KPI Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div style={{ background: 'var(--surface-elevated)', border: '1px solid var(--panel-border)', borderRadius: '12px', padding: '18px' }}>
          <div style={{ fontSize: '11px', color: 'var(--muted-blue-grey)', textTransform: 'uppercase', marginBottom: '4px' }}>ACTIVE ESCROWS</div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#FFFFFF', fontFamily: 'var(--font-heading)' }}>{activeEscrows.length}</div>
          <div style={{ fontSize: '11px', color: 'var(--soft-lavender)', marginTop: '4px' }}>In 12h clawback window</div>
        </div>

        <div style={{ background: 'var(--surface-elevated)', border: '1px solid var(--panel-border)', borderRadius: '12px', padding: '18px' }}>
          <div style={{ fontSize: '11px', color: 'var(--muted-blue-grey)', textTransform: 'uppercase', marginBottom: '4px' }}>MOVED FUNDS ALERTS</div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: movedAlerts.length > 0 ? 'var(--color-danger)' : '#FFFFFF', fontFamily: 'var(--font-heading)' }}>
            {movedAlerts.length}
          </div>
          <div style={{ fontSize: '11px', color: movedAlerts.length > 0 ? 'var(--color-danger)' : 'var(--muted-blue-grey)', marginTop: '4px' }}>
            Next-hop movement flagged
          </div>
        </div>

        <div style={{ background: 'var(--surface-elevated)', border: '1px solid var(--panel-border)', borderRadius: '12px', padding: '18px' }}>
          <div style={{ fontSize: '11px', color: 'var(--muted-blue-grey)', textTransform: 'uppercase', marginBottom: '4px' }}>RECLAIMED FUNDS</div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--color-safe)', fontFamily: 'var(--font-heading)' }}>
            ₹{revertedFunds.toLocaleString('en-IN')}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--color-safe)', marginTop: '4px' }}>Successfully reversed to victims</div>
        </div>

        <div style={{ background: 'var(--surface-elevated)', border: '1px solid var(--panel-border)', borderRadius: '12px', padding: '18px' }}>
          <div style={{ fontSize: '11px', color: 'var(--muted-blue-grey)', textTransform: 'uppercase', marginBottom: '4px' }}>TOTAL IN MONITORED POOL</div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#FFFFFF', fontFamily: 'var(--font-heading)' }}>
            ₹{totalMonitored.toLocaleString('en-IN')}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--muted-blue-grey)', marginTop: '4px' }}>Across all flagged cases</div>
        </div>
      </div>

      {/* Cases List */}
      <div style={{ background: 'var(--surface-elevated)', border: '1px solid var(--panel-border)', borderRadius: '12px', padding: '20px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: 700, margin: '0 0 16px', color: '#FFFFFF' }}>Monitored Escrow Cases</h3>

        {escrowsLoading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--muted-blue-grey)' }}>Loading monitored cases...</div>
        ) : escrows.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--muted-blue-grey)' }}>
            No transactions currently in 12-hour escrow hold.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '20px' }}>
            {escrows.map((e, idx) => {
              const timePct = e.status === 'Reverted' ? 100 : (1 - (e.time_remaining_seconds / 43200.0)) * 100;
              const isReverted = e.status === 'Reverted';
              const isMoved = e.status === 'Moved';

              return (
                <div 
                  key={idx} 
                  style={{ 
                    background: 'var(--surface-container-high)', 
                    borderRadius: '10px', 
                    padding: '20px', 
                    border: isMoved ? '1px solid var(--color-danger)' : '1px solid var(--panel-border-subtle)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '16px'
                  }}
                >
                  {/* Card Header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '14px', color: '#FFFFFF' }}>
                        {e.original_tx?.transaction_id || `ESCROW-${idx + 1}`}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--muted-blue-grey)' }}>
                        Victim: <strong>{e.original_tx?.user_id}</strong> &bull; Receiver: {e.original_tx?.merchant_name || e.original_tx?.merchant_id}
                      </div>
                    </div>

                    <span style={{
                      padding: '3px 8px',
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontWeight: 700,
                      background: isReverted ? 'rgba(94, 158, 130, 0.15)' : (isMoved ? 'rgba(196, 107, 118, 0.15)' : 'rgba(201, 154, 91, 0.15)'),
                      color: isReverted ? 'var(--color-safe)' : (isMoved ? 'var(--color-danger)' : 'var(--color-warning)'),
                      border: `1px solid ${isReverted ? 'var(--color-safe)' : (isMoved ? 'var(--color-danger)' : 'var(--color-warning)')}`
                    }}>
                      {isReverted ? '● REVERTED' : (isMoved ? '● ALERT: MOVED' : '● ESCROW ACTIVE')}
                    </span>
                  </div>

                  {/* Amount & Time */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', background: 'var(--primary-dark)', padding: '12px 14px', borderRadius: '8px' }}>
                    <div>
                      <div style={{ fontSize: '11px', color: 'var(--muted-blue-grey)' }}>ESCROW AMOUNT</div>
                      <div style={{ fontSize: '20px', fontWeight: 800, color: '#FFFFFF' }}>
                        ₹{(e.original_tx?.amount || 0).toLocaleString('en-IN')}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '11px', color: 'var(--muted-blue-grey)' }}>WINDOW REMAINING</div>
                      <div style={{ fontSize: '14px', fontWeight: 700, fontFamily: 'var(--font-mono)', color: isReverted ? 'var(--color-safe)' : 'var(--color-warning)' }}>
                        {isReverted ? 'COMPLETED' : formatCountdown(e.time_remaining_seconds)}
                      </div>
                    </div>
                  </div>

                  {/* Flow visualization */}
                  <div style={{ fontSize: '12px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--muted-blue-grey)' }}>
                    <span>{e.original_tx?.user_id}</span>
                    <span>&rarr;</span>
                    <span style={{ color: 'var(--color-danger)' }}>{e.original_tx?.merchant_name || 'Scammer'}</span>
                    {e.next_hop && (
                      <>
                        <span>&rarr;</span>
                        <span style={{ color: 'var(--color-warning)' }}>{e.next_hop.recipient_name} (₹{e.next_hop.amount?.toLocaleString('en-IN')})</span>
                      </>
                    )}
                  </div>

                  {/* Action */}
                  {!isReverted && (
                    <button
                      onClick={() => onRevertEscrow && onRevertEscrow(e.original_tx.transaction_id)}
                      disabled={e.time_remaining_seconds <= 0}
                      style={{
                        padding: '10px',
                        borderRadius: '8px',
                        background: isMoved ? 'var(--color-danger)' : 'var(--primary-accent)',
                        color: '#FFFFFF',
                        border: 'none',
                        fontWeight: 700,
                        fontSize: '13px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px'
                      }}
                    >
                      <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>undo</span>
                      Revert Funds Back to Victim (₹{(e.original_tx?.amount || 0).toLocaleString('en-IN')})
                    </button>
                  )}

                  {isReverted && (
                    <div style={{ padding: '8px', textAlign: 'center', color: 'var(--color-safe)', fontSize: '12px', fontWeight: 600 }}>
                      ✓ Reversion completed. Funds returned to victim account.
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
