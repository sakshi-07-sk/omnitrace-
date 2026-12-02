import React, { useState, useEffect } from 'react';

export default function FraudNetworkGraphScreen({ apiBase = '/api', token = '' }) {
  const [selectedCluster, setSelectedCluster] = useState('live-db-topology');
  const [selectedNode, setSelectedNode] = useState(null);
  const [depth, setDepth] = useState('2-hop');
  const [filterTypes, setFilterTypes] = useState({
    account: true,
    device: true,
    merchant: true,
    location: true,
    transaction: true
  });
  const [zoomLevel, setZoomLevel] = useState(1);
  const [actionNotice, setActionNotice] = useState(null);
  const [liveTxns, setLiveTxns] = useState([]);

  useEffect(() => {
    if (!token) return;
    fetch(`${apiBase}/investigation/network-graph`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (data && Array.isArray(data.transactions) && data.transactions.length > 0) {
          setLiveTxns(data.transactions);
        }
      })
      .catch(() => {});
  }, [apiBase, token]);

  const liveTotalValue = liveTxns.reduce((sum, t) => sum + (t.amount || 0), 0);

  // Clusters data
  const clusters = [
    ...(liveTxns.length > 0 ? [{
      id: 'live-db-topology',
      name: `Live SQLite Flagged Ring (${liveTxns.length} Txns)`,
      totalValue: liveTotalValue,
      riskLevel: 'CRITICAL',
      nodesCount: Math.min(18, liveTxns.length * 3),
      edgesCount: Math.min(24, liveTxns.length * 2),
      description: 'Real-time entity relationships extracted directly from flagged SQLite transactions, accounts, devices, and merchants.'
    }] : []),
    {
      id: 'mule-ring-4',
      name: 'Syndicate Ring #4 (Bangalore-Hyderabad OTC)',
      totalValue: 14850000,
      riskLevel: 'CRITICAL',
      nodesCount: 14,
      edgesCount: 19,
      description: 'Layered dispersion routing funds through 6 newly activated mule accounts into crypto OTC brokers within 12 minutes.'
    },
    {
      id: 'ato-device-loop',
      name: 'Device Spoofing & ATO Farm (Pune-Mumbai)',
      totalValue: 6200000,
      riskLevel: 'HIGH',
      nodesCount: 9,
      edgesCount: 12,
      description: 'Single virtualized Android emulator hardware profile cycling through 8 compromised high-net-worth accounts.'
    },
    {
      id: 'circular-escrow',
      name: 'Circular Escrow Wash Ring (Delhi NCR)',
      totalValue: 3400000,
      riskLevel: 'HIGH',
      nodesCount: 8,
      edgesCount: 10,
      description: 'Circular transactions returning to origin account via shell merchant entities to inflate credit lines.'
    }
  ];

  // Build live graph nodes/edges when live-db-topology is selected
  const buildLiveGraph = () => {
    const slice = liveTxns.slice(0, 5);
    const nodeMap = new Map();
    const edges = [];

    slice.forEach((tx, idx) => {
      const yBase = 85 + idx * 95;
      const risk = tx.fraud_score || 0.85;
      const lvl = risk >= 0.85 ? 'CRITICAL' : 'HIGH';

      if (!nodeMap.has(tx.user_id)) {
        nodeMap.set(tx.user_id, {
          id: tx.user_id,
          label: tx.user_id,
          type: 'account',
          x: 150,
          y: yBase,
          risk,
          level: lvl,
          details: `Origin Account ${tx.user_id} in ${tx.location || 'India'}`
        });
      }
      if (!nodeMap.has(tx.transaction_id)) {
        nodeMap.set(tx.transaction_id, {
          id: tx.transaction_id,
          label: `${tx.transaction_id} (₹${Math.round(tx.amount).toLocaleString('en-IN')})`,
          type: 'transaction',
          x: 430,
          y: yBase,
          risk,
          level: lvl,
          details: `Status: ${tx.status} • Score: ${(risk * 100).toFixed(1)}%`
        });
      }
      const merchKey = tx.merchant_id || tx.merchant_name || `M_${idx}`;
      if (!nodeMap.has(merchKey)) {
        nodeMap.set(merchKey, {
          id: merchKey,
          label: tx.merchant_name || merchKey,
          type: 'merchant',
          x: 710,
          y: yBase,
          risk,
          level: lvl,
          details: `Recipient Merchant/Mule ${tx.merchant_name || merchKey}`
        });
      }
      if (tx.device_id && !nodeMap.has(tx.device_id)) {
        nodeMap.set(tx.device_id, {
          id: tx.device_id,
          label: tx.device_id,
          type: 'device',
          x: 290,
          y: Math.max(40, yBase - 35),
          risk: 0.78,
          level: 'HIGH',
          details: `Device Fingerprint ${tx.device_id}`
        });
      }

      edges.push({ from: tx.user_id, to: tx.transaction_id, label: `₹${Math.round(tx.amount).toLocaleString('en-IN')}` });
      edges.push({ from: tx.transaction_id, to: merchKey, label: tx.status });
      if (tx.device_id) {
        edges.push({ from: tx.device_id, to: tx.user_id, label: 'Session' });
      }
    });

    return { nodes: Array.from(nodeMap.values()), edges };
  };

  // Fallback Nodes for Ring #4
  const staticNodes = [
    // Accounts
    { id: 'acc-primary', label: 'ACC-8912 (Aarav Sharma)', type: 'account', x: 420, y: 260, risk: 0.94, level: 'CRITICAL', details: 'Origin Victim Account (ATO Compromised). ₹4.85L cleared via UPI.' },
    { id: 'acc-mule-1', label: 'ACC-3310 (Mule Node A)', type: 'account', x: 270, y: 150, risk: 0.92, level: 'CRITICAL', details: 'Mule Account opened 3 days ago. Zero historical salary credits.' },
    { id: 'acc-mule-2', label: 'ACC-5521 (Mule Node B)', type: 'account', x: 580, y: 140, risk: 0.89, level: 'CRITICAL', details: 'Mule Account receiving ₹3.2L and dispersing into 4 sub-wallets.' },
    { id: 'acc-mule-3', label: 'ACC-9904 (Mule Node C)', type: 'account', x: 260, y: 380, risk: 0.88, level: 'HIGH', details: 'Intermediate accumulator holding funds in escrow.' },
    { id: 'acc-mule-4', label: 'ACC-1108 (Mule Node D)', type: 'account', x: 570, y: 390, risk: 0.91, level: 'CRITICAL', details: 'High-frequency withdrawal point via ATM and OTC counter.' },

    // Devices
    { id: 'dev-1', label: 'DEV-OnePlus11 (Android 14)', type: 'device', x: 420, y: 120, risk: 0.86, level: 'HIGH', details: 'Device Fingerprint #F9A4-22B. Used across 5 distinct PAN records.' },
    { id: 'dev-2', label: 'DEV-MacBookPro (Relay)', type: 'device', x: 140, y: 260, risk: 0.74, level: 'HIGH', details: 'VPN-connected desktop initiating remote API sessions.' },

    // Merchants
    { id: 'merch-otc', label: 'QuickCoins Crypto OTC', type: 'merchant', x: 740, y: 200, risk: 0.96, level: 'CRITICAL', details: 'Unregistered Telegram/P2P crypto exchange desk in Bangalore.' },
    { id: 'merch-bullion', label: 'Sri Laxmi Bullion Jewellers', type: 'merchant', x: 730, y: 360, risk: 0.84, level: 'HIGH', details: 'Precious metal dealer accepting high-velocity split UPI QR payments.' },

    // Locations
    { id: 'loc-hyd', label: 'IP: Hyderabad Gateway (AS13335)', type: 'location', x: 420, y: 440, risk: 0.78, level: 'HIGH', details: 'Datacenter proxy routing traffic to evade cellular telemetry.' },
    { id: 'loc-pune', label: 'Geo: Pune Cyber Cell Flag', type: 'location', x: 130, y: 140, risk: 0.82, level: 'HIGH', details: 'Known hotspot of organized SIM-swap syndicate activities.' },

    // Transactions
    { id: 'tx-1', label: 'TXN: ₹4,85,000 (UPI)', type: 'transaction', x: 340, y: 200, risk: 0.94, level: 'CRITICAL', details: 'Instant Outward UPI transfer. Flagged by LSTM velocity model.' },
    { id: 'tx-2', label: 'TXN: ₹3,20,000 (IMPS)', type: 'transaction', x: 500, y: 190, risk: 0.91, level: 'CRITICAL', details: 'Immediate split transfer to second-tier mule account.' },
    { id: 'tx-3', label: 'TXN: ₹6,50,000 (Crypto)', type: 'transaction', x: 660, y: 170, risk: 0.98, level: 'CRITICAL', details: 'Liquidation into USDT cold wallet address.' }
  ];

  // Edges connecting nodes
  const staticEdges = [
    { from: 'acc-primary', to: 'tx-1', label: 'Outward Debit' },
    { from: 'tx-1', to: 'acc-mule-1', label: 'Layer 1 Hop' },
    { from: 'acc-primary', to: 'tx-2', label: 'Outward Debit' },
    { from: 'tx-2', to: 'acc-mule-2', label: 'Layer 1 Hop' },
    { from: 'dev-1', to: 'acc-primary', label: 'Hardware Link' },
    { from: 'dev-1', to: 'acc-mule-2', label: 'Shared Device' },
    { from: 'dev-2', to: 'acc-mule-1', label: 'Remote Session' },
    { from: 'acc-mule-1', to: 'acc-mule-3', label: 'Accumulation' },
    { from: 'acc-mule-2', to: 'tx-3', label: 'OTC Purchase' },
    { from: 'tx-3', to: 'merch-otc', label: 'Settlement' },
    { from: 'acc-mule-4', to: 'merch-bullion', label: 'Physical Gold' },
    { from: 'acc-primary', to: 'loc-hyd', label: 'Proxy Route' },
    { from: 'dev-2', to: 'loc-pune', label: 'Cellular Geo' },
    { from: 'acc-mule-3', to: 'acc-mule-4', label: 'Rapid Dispersal' }
  ];

  const liveGraph = (selectedCluster === 'live-db-topology' && liveTxns.length > 0) ? buildLiveGraph() : null;
  const allNodes = liveGraph ? liveGraph.nodes : staticNodes;
  const allEdges = liveGraph ? liveGraph.edges : staticEdges;

  // Filter nodes based on active type checkboxes
  const visibleNodes = allNodes.filter(n => filterTypes[n.type]);
  const visibleNodeIds = new Set(visibleNodes.map(n => n.id));
  const visibleEdges = allEdges.filter(e => visibleNodeIds.has(e.from) && visibleNodeIds.has(e.to));

  const getNodeColor = (type, risk) => {
    if (risk >= 0.90) return 'var(--color-danger)';
    if (risk >= 0.70) return 'var(--color-warning)';
    switch (type) {
      case 'account': return 'var(--primary-accent)';
      case 'device': return 'var(--muted-indigo)';
      case 'merchant': return 'var(--soft-lavender)';
      case 'location': return 'var(--secondary-dark-grey)';
      case 'transaction': return 'var(--color-safe)';
      default: return 'var(--muted-blue-grey)';
    }
  };

  const getNodeIcon = (type) => {
    switch (type) {
      case 'account': return 'account_balance';
      case 'device': return 'smartphone';
      case 'merchant': return 'storefront';
      case 'location': return 'location_on';
      case 'transaction': return 'currency_rupee';
      default: return 'hub';
    }
  };

  const handleAction = (actionTitle) => {
    setActionNotice(actionTitle);
    setTimeout(() => setActionNotice(null), 3000);
  };

  const activeCluster = clusters.find(c => c.id === selectedCluster) || clusters[0];

  return (
    <div className="fraud-network-graph-screen" style={{ padding: '24px 32px', maxWidth: '1440px', margin: '0 auto', color: 'var(--text-primary)' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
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
              background: 'rgba(117, 122, 169, 0.12)', 
              color: 'var(--soft-lavender)',
              border: '1px solid rgba(117, 122, 169, 0.25)',
              letterSpacing: '0.04em'
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>hub</span>
              GRAPH NEURAL NETWORK (GNN) TOPOLOGY
            </span>
            <span style={{ fontSize: '12px', color: 'var(--muted-blue-grey)', fontFamily: 'var(--font-mono)' }}>
              Heterogeneous Multi-Hop Graph v2.8
            </span>
          </div>
          <h1 style={{ fontSize: '26px', fontWeight: 700, margin: 0, letterSpacing: '-0.02em', color: '#FFFFFF' }}>
            Fraud Network & Entity Relationship Graph
          </h1>
          <p style={{ margin: '6px 0 0', fontSize: '14px', color: 'var(--muted-blue-grey)' }}>
            Map multi-hop transaction flows, shared device footprints, mule rings, and coordinated syndicate topologies.
          </p>
        </div>

        {/* Action notification banner */}
        {actionNotice && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
            borderRadius: '8px',
            background: 'rgba(94, 158, 130, 0.2)',
            color: 'var(--color-safe)',
            border: '1px solid var(--color-safe)',
            fontSize: '13px',
            fontWeight: 600
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>check_circle</span>
            {actionNotice} executed successfully.
          </div>
        )}
      </div>

      {/* Cluster Selector & Filter Strip */}
      <div style={{ 
        background: 'var(--surface-elevated)', 
        border: '1px solid var(--panel-border)', 
        borderRadius: '12px', 
        padding: '16px 20px', 
        marginBottom: '20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        {/* Cluster Tabs */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted-blue-grey)', textTransform: 'uppercase' }}>
            Flagged Cluster:
          </span>
          {clusters.map(cluster => (
            <button
              key={cluster.id}
              onClick={() => { setSelectedCluster(cluster.id); setSelectedNode(null); }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '7px 14px',
                borderRadius: '8px',
                background: selectedCluster === cluster.id ? 'var(--primary-dark)' : 'transparent',
                color: selectedCluster === cluster.id ? '#FFFFFF' : 'var(--muted-blue-grey)',
                border: selectedCluster === cluster.id ? '1px solid var(--primary-accent)' : '1px solid transparent',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: selectedCluster === cluster.id ? 600 : 500,
                transition: 'all 0.15s ease'
              }}
            >
              <span style={{ 
                width: '8px', 
                height: '8px', 
                borderRadius: '50%', 
                background: cluster.riskLevel === 'CRITICAL' ? 'var(--color-danger)' : 'var(--color-warning)' 
              }}></span>
              <span>{cluster.name.split('(')[0]}</span>
              <span style={{ fontSize: '11px', color: 'var(--muted-blue-grey)' }}>₹{(cluster.totalValue / 100000).toFixed(1)}L</span>
            </button>
          ))}
        </div>

        {/* Depth & Hop Selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '12px', color: 'var(--muted-blue-grey)' }}>Hop Depth:</span>
          {['1-hop', '2-hop', '3-deep'].map(d => (
            <button
              key={d}
              onClick={() => setDepth(d)}
              style={{
                padding: '5px 10px',
                borderRadius: '6px',
                border: depth === d ? '1px solid var(--primary-accent)' : '1px solid var(--panel-border-subtle)',
                background: depth === d ? 'var(--surface-container-high)' : 'transparent',
                color: depth === d ? '#FFFFFF' : 'var(--muted-blue-grey)',
                fontSize: '12px',
                cursor: 'pointer',
                fontFamily: 'var(--font-mono)'
              }}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Main Graph Visualization Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '20px', alignItems: 'stretch' }}>
        {/* Left: Interactive Canvas Container */}
        <div style={{ 
          background: 'var(--surface-elevated)', 
          border: '1px solid var(--panel-border)', 
          borderRadius: '12px', 
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative'
        }}>
          {/* Canvas Floating Controls */}
          <div style={{ 
            position: 'absolute', 
            top: '16px', 
            left: '16px', 
            zIndex: 10,
            display: 'flex', 
            gap: '8px',
            background: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(8px)',
            padding: '6px 10px',
            borderRadius: '8px',
            border: '1px solid var(--panel-border-subtle)'
          }}>
            {/* Entity Filter Checkboxes */}
            {Object.keys(filterTypes).map(type => (
              <label 
                key={type} 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '5px', 
                  fontSize: '11px', 
                  color: filterTypes[type] ? 'var(--text-primary)' : 'var(--muted-blue-grey)',
                  cursor: 'pointer',
                  marginRight: '6px'
                }}
              >
                <input
                  type="checkbox"
                  checked={filterTypes[type]}
                  onChange={(e) => setFilterTypes({ ...filterTypes, [type]: e.target.checked })}
                  style={{ accentColor: 'var(--primary-accent)', cursor: 'pointer' }}
                />
                <span style={{ textTransform: 'capitalize' }}>{type}</span>
              </label>
            ))}
          </div>

          {/* Zoom Controls */}
          <div style={{ 
            position: 'absolute', 
            bottom: '16px', 
            right: '16px', 
            zIndex: 10,
            display: 'flex', 
            flexDirection: 'column',
            gap: '6px'
          }}>
            <button
              onClick={() => setZoomLevel(prev => Math.min(prev + 0.15, 1.6))}
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '6px',
                background: 'var(--surface-container-high)',
                border: '1px solid var(--panel-border)',
                color: '#FFFFFF',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              title="Zoom In"
            >
              +
            </button>
            <button
              onClick={() => setZoomLevel(prev => Math.max(prev - 0.15, 0.7))}
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '6px',
                background: 'var(--surface-container-high)',
                border: '1px solid var(--panel-border)',
                color: '#FFFFFF',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              title="Zoom Out"
            >
              -
            </button>
            <button
              onClick={() => setZoomLevel(1)}
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '6px',
                background: 'var(--surface-container-high)',
                border: '1px solid var(--panel-border)',
                color: 'var(--muted-blue-grey)',
                cursor: 'pointer',
                fontSize: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              title="Reset View"
            >
              1:1
            </button>
          </div>

          {/* SVG Graph Viewport */}
          <div style={{ width: '100%', height: '560px', background: 'radial-gradient(circle at 50% 50%, #151720 0%, #0d0e14 100%)', position: 'relative' }}>
            <svg 
              width="100%" 
              height="100%" 
              viewBox="0 0 880 560" 
              style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'center center', transition: 'transform 0.2s ease' }}
            >
              <defs>
                <marker id="arrow" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="rgba(145, 150, 175, 0.4)" />
                </marker>
                <marker id="arrow-danger" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--color-danger)" />
                </marker>
              </defs>

              {/* Render Connecting Edges */}
              {visibleEdges.map((edge, idx) => {
                const source = visibleNodes.find(n => n.id === edge.from);
                const target = visibleNodes.find(n => n.id === edge.to);
                if (!source || !target) return null;

                const isConnectedToSelected = selectedNode && (selectedNode.id === edge.from || selectedNode.id === edge.to);
                const strokeColor = isConnectedToSelected ? 'var(--color-danger)' : 'rgba(145, 150, 175, 0.22)';
                const strokeWidth = isConnectedToSelected ? 2.5 : 1.5;

                return (
                  <g key={idx}>
                    <line
                      x1={source.x}
                      y1={source.y}
                      x2={target.x}
                      y2={target.y}
                      stroke={strokeColor}
                      strokeWidth={strokeWidth}
                      strokeDasharray={edge.label.includes('Layer') || edge.label.includes('Rapid') ? '4 2' : 'none'}
                      markerEnd={isConnectedToSelected ? 'url(#arrow-danger)' : 'url(#arrow)'}
                    />
                    {/* Edge Midpoint Label */}
                    <text
                      x={(source.x + target.x) / 2}
                      y={(source.y + target.y) / 2 - 4}
                      fill="var(--muted-blue-grey)"
                      fontSize="9px"
                      fontFamily="var(--font-mono)"
                      textAnchor="middle"
                      style={{ pointerEvents: 'none' }}
                    >
                      {edge.label}
                    </text>
                  </g>
                );
              })}

              {/* Render Nodes */}
              {visibleNodes.map(node => {
                const isSelected = selectedNode && selectedNode.id === node.id;
                const nodeColor = getNodeColor(node.type, node.risk);

                return (
                  <g 
                    key={node.id} 
                    transform={`translate(${node.x}, ${node.y})`}
                    onClick={() => setSelectedNode(node)}
                    style={{ cursor: 'pointer' }}
                  >
                    {/* Selected Halo / Pulse */}
                    {isSelected && (
                      <circle
                        r="24"
                        fill="none"
                        stroke={nodeColor}
                        strokeWidth="2"
                        strokeDasharray="4 2"
                        opacity="0.8"
                      />
                    )}

                    {/* Main Node Circle */}
                    <circle
                      r="16"
                      fill="var(--primary-dark)"
                      stroke={nodeColor}
                      strokeWidth={isSelected ? 3 : 2}
                    />

                    {/* Node Type Indicator */}
                    <circle
                      r="5"
                      fill={nodeColor}
                    />

                    {/* Node Label */}
                    <text
                      y="26"
                      fill={isSelected ? '#FFFFFF' : 'var(--text-primary)'}
                      fontSize="11px"
                      fontWeight={isSelected ? 700 : 500}
                      textAnchor="middle"
                      fontFamily="var(--font-body)"
                    >
                      {node.label.length > 20 ? `${node.label.substring(0, 18)}...` : node.label}
                    </text>

                    {/* Node Risk Tag */}
                    <text
                      y="38"
                      fill={node.risk >= 0.85 ? 'var(--color-danger)' : 'var(--color-warning)'}
                      fontSize="9px"
                      fontFamily="var(--font-mono)"
                      textAnchor="middle"
                    >
                      {(node.risk * 100).toFixed(0)}% Risk
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Right: Entity Inspector Panel */}
        <div style={{ 
          background: 'var(--surface-elevated)', 
          border: '1px solid var(--panel-border)', 
          borderRadius: '12px', 
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between'
        }}>
          {selectedNode ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--muted-blue-grey)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Entity Inspector
                </span>
                <span style={{ 
                  padding: '3px 8px', 
                  borderRadius: '4px', 
                  fontSize: '10px', 
                  fontWeight: 700,
                  background: selectedNode.level === 'CRITICAL' ? 'rgba(196, 107, 118, 0.15)' : 'rgba(201, 154, 91, 0.15)',
                  color: selectedNode.level === 'CRITICAL' ? 'var(--color-danger)' : 'var(--color-warning)',
                  border: `1px solid ${selectedNode.level === 'CRITICAL' ? 'rgba(196, 107, 118, 0.3)' : 'rgba(201, 154, 91, 0.3)'}`
                }}>
                  {selectedNode.level}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                <div style={{ 
                  width: '36px', 
                  height: '36px', 
                  borderRadius: '8px', 
                  background: 'var(--surface-container-high)', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  border: '1px solid var(--panel-border-subtle)' 
                }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '20px', color: getNodeColor(selectedNode.type, selectedNode.risk) }}>
                    {getNodeIcon(selectedNode.type)}
                  </span>
                </div>
                <div>
                  <h3 style={{ fontSize: '14px', fontWeight: 700, margin: 0, color: '#FFFFFF' }}>{selectedNode.label}</h3>
                  <div style={{ fontSize: '11px', color: 'var(--muted-blue-grey)', textTransform: 'capitalize' }}>
                    Type: <strong style={{ color: 'var(--soft-lavender)' }}>{selectedNode.type}</strong>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
                <div style={{ background: 'var(--surface-container-high)', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--panel-border-subtle)' }}>
                  <div style={{ fontSize: '11px', color: 'var(--muted-blue-grey)' }}>GNN RISK PROBABILITY</div>
                  <div style={{ fontSize: '20px', fontWeight: 800, color: selectedNode.risk >= 0.85 ? 'var(--color-danger)' : 'var(--color-warning)', fontFamily: 'var(--font-heading)' }}>
                    {(selectedNode.risk * 100).toFixed(1)}%
                  </div>
                </div>

                <div style={{ background: 'var(--surface-container-high)', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--panel-border-subtle)' }}>
                  <div style={{ fontSize: '11px', color: 'var(--muted-blue-grey)', marginBottom: '4px' }}>TELEMETRY & INTELLIGENCE</div>
                  <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-primary)', lineHeight: 1.4 }}>
                    {selectedNode.details}
                  </p>
                </div>

                <div style={{ background: 'var(--surface-container-high)', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--panel-border-subtle)' }}>
                  <div style={{ fontSize: '11px', color: 'var(--muted-blue-grey)', marginBottom: '4px' }}>CONNECTED DEGREE</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-primary)' }}>
                    Inflow / Outflow Links: <strong>{allEdges.filter(e => e.from === selectedNode.id || e.to === selectedNode.id).length} Active Edges</strong>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <button
                  onClick={() => handleAction(`Account / Node Freeze on ${selectedNode.label}`)}
                  style={{
                    padding: '9px 12px',
                    borderRadius: '6px',
                    background: 'var(--color-danger)',
                    color: '#FFFFFF',
                    border: 'none',
                    fontWeight: 600,
                    fontSize: '12px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>lock</span>
                  Freeze Entity & Revoke Access
                </button>

                <button
                  onClick={() => handleAction(`Cluster Isolation Request for ${activeCluster.name}`)}
                  style={{
                    padding: '8px 12px',
                    borderRadius: '6px',
                    background: 'var(--surface-container-high)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--panel-border)',
                    fontWeight: 600,
                    fontSize: '12px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>alt_route</span>
                  Isolate Entire Cluster (14 Nodes)
                </button>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 10px', color: 'var(--muted-blue-grey)' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '40px', color: 'var(--secondary-dark-grey)', marginBottom: '12px' }}>
                touch_app
              </span>
              <h4 style={{ fontSize: '14px', fontWeight: 600, margin: '0 0 6px', color: 'var(--text-primary)' }}>No Entity Selected</h4>
              <p style={{ fontSize: '12px', margin: 0, lineHeight: 1.4 }}>
                Click on any node in the graph (Account, Device, Merchant, or IP) to inspect behavioral telemetry, link metrics, and execute freeze orders.
              </p>
            </div>
          )}

          {/* Cluster Summary Footer */}
          <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--panel-border-subtle)', fontSize: '11px', color: 'var(--muted-blue-grey)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span>Cluster Value:</span>
              <strong style={{ color: '#FFFFFF' }}>₹{(activeCluster.totalValue / 100000).toFixed(2)} Lakhs</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Syndicate Nodes:</span>
              <strong style={{ color: 'var(--soft-lavender)' }}>{activeCluster.nodesCount} Identified</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
