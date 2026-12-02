import React, { useState, useEffect } from 'react';

const ROLE_DEMO_CREDS = {
  'Bank Admin': { email: 'admin@omnitrace.com', password: 'admin123', backendRole: 'Admin' },
  'Bank Administrator': { email: 'admin@omnitrace.com', password: 'admin123', backendRole: 'Admin' },
  'Fraud Investigator': { email: 'investigator@omnitrace.com', password: 'inv123', backendRole: 'Investigator' },
  'Customer': { email: 'customer@omnitrace.com', password: 'cust123', backendRole: 'Customer' }
};

export default function AuthModal({
  isOpen,
  onClose,
  onLoginSuccess,
  initialRole = 'Fraud Investigator',
  apiBase = '/api',
  onApiBaseChange
}) {
  const [selectedRole, setSelectedRole] = useState(initialRole || 'Fraud Investigator');
  const [email, setEmail] = useState('investigator@omnitrace.com');
  const [password, setPassword] = useState('inv123');
  const [showPassword, setShowPassword] = useState(false);
  const [isSignup, setIsSignup] = useState(false);
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [backendStatus, setBackendStatus] = useState('checking'); // 'checking' | 'online' | 'offline'
  const [showGatewayConfig, setShowGatewayConfig] = useState(false);
  const [gatewayDraft, setGatewayDraft] = useState(apiBase);

  useEffect(() => {
    setGatewayDraft(apiBase);
  }, [apiBase]);

  useEffect(() => {
    if (!isOpen) return;
    const mappedRole = initialRole === 'Bank Administrator' ? 'Bank Admin' : (initialRole || 'Fraud Investigator');
    setSelectedRole(mappedRole);
    const creds = ROLE_DEMO_CREDS[mappedRole] || ROLE_DEMO_CREDS['Fraud Investigator'];
    setEmail(creds.email);
    setPassword(creds.password);
    setErrorMsg('');
  }, [isOpen, initialRole]);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setBackendStatus('checking');
    fetch(`${apiBase}/healthz`)
      .then(res => (res.ok ? res.json() : Promise.reject(new Error('Unhealthy'))))
      .then(() => {
        if (active) setBackendStatus('online');
      })
      .catch(() => {
        if (active) setBackendStatus('offline');
      });
    return () => {
      active = false;
    };
  }, [isOpen, apiBase]);

  if (!isOpen) return null;

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setErrorMsg('');
    const creds = ROLE_DEMO_CREDS[role] || ROLE_DEMO_CREDS['Fraud Investigator'];
    setEmail(creds.email);
    setPassword(creds.password);
  };

  const loginWithForm = async (username, pwd) => {
    const formBody = new URLSearchParams();
    formBody.append('username', username);
    formBody.append('password', pwd);

    const res = await fetch(`${apiBase}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formBody.toString()
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.detail || data.message || 'Authentication failed. Please verify credentials.');
    }
    return data;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const roleInfo = ROLE_DEMO_CREDS[selectedRole] || ROLE_DEMO_CREDS['Fraud Investigator'];

      if (isSignup) {
        const regRes = await fetch(`${apiBase}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email,
            password,
            full_name: fullName || (selectedRole === 'Customer' ? 'Arjun Singhania' : 'OmniTrace Specialist'),
            role: roleInfo.backendRole
          })
        });
        const regData = await regRes.json().catch(() => ({}));
        if (!regRes.ok) {
          throw new Error(regData.detail || regData.message || 'Registration failed.');
        }
      }

      const data = await loginWithForm(email, password);
      const userObj = {
        email: data.username || email,
        username: data.username || email,
        full_name: data.full_name || fullName || (selectedRole === 'Customer' ? 'Arjun Singhania' : 'OmniTrace Specialist'),
        role: data.role || roleInfo.backendRole
      };

      localStorage.setItem('token', data.access_token);
      localStorage.setItem('user', JSON.stringify(userObj));

      onLoginSuccess(userObj, data.access_token);
      onClose();
    } catch (err) {
      const msg = err.message === 'Failed to fetch'
        ? `Cannot reach backend at ${apiBase}. Make sure FastAPI is running on port 8000.`
        : err.message;
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveGateway = () => {
    const cleaned = gatewayDraft.trim().replace(/\/+$/, '');
    if (cleaned && onApiBaseChange) {
      onApiBaseChange(cleaned);
    }
    setShowGatewayConfig(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 100 }}>
      <div 
        className="modal-card" 
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: '460px',
          width: '100%',
          background: 'var(--surface-charcoal)',
          border: '1px solid var(--panel-border)',
          borderRadius: '16px',
          padding: '32px',
          position: 'relative',
          boxShadow: 'var(--glass-shadow)'
        }}
      >
        {/* Close button */}
        <button 
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            background: 'transparent',
            border: 'none',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            padding: '4px'
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>close</span>
        </button>

        {/* Brand Header */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'var(--surface-elevated)',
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

          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '4px' }}>
            {isSignup ? 'Create Security Account' : 'Secure Enterprise Access'}
          </h2>
          <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
            Select your operational role to authenticate into the neural risk console.
          </p>
        </div>

        {/* Role Selection Pills */}
        <div style={{ marginBottom: '20px' }}>
          <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: '8px' }}>
            OPERATIONAL ROLE
          </span>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '6px',
            background: 'var(--surface-container-lowest)',
            padding: '4px',
            borderRadius: '10px',
            border: '1px solid var(--panel-border-subtle)'
          }}>
            {[
              { id: 'Bank Admin', label: 'Bank Admin' },
              { id: 'Fraud Investigator', label: 'Investigator' },
              { id: 'Customer', label: 'Customer' }
            ].map((role) => (
              <button
                key={role.id}
                type="button"
                onClick={() => handleRoleSelect(role.id)}
                style={{
                  padding: '8px 4px',
                  borderRadius: '7px',
                  border: 'none',
                  fontSize: '0.78rem',
                  fontWeight: selectedRole === role.id ? 600 : 500,
                  background: selectedRole === role.id ? 'var(--primary-accent)' : 'transparent',
                  color: selectedRole === role.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  textAlign: 'center'
                }}
              >
                {role.label}
              </button>
            ))}
          </div>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div style={{
            background: 'rgba(196, 107, 118, 0.15)',
            border: '1px solid rgba(196, 107, 118, 0.3)',
            borderRadius: '8px',
            padding: '10px 14px',
            color: 'var(--color-danger)',
            fontSize: '0.825rem',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>error</span>
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {isSignup && (
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Full Name
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <span className="material-symbols-outlined" style={{ position: 'absolute', left: '12px', color: 'var(--text-secondary)', fontSize: '18px' }}>
                  person
                </span>
                <input
                  type="text"
                  required
                  placeholder="e.g. Vikramaditya Sharma"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="form-input"
                  style={{ paddingLeft: '38px' }}
                />
              </div>
            </div>
          )}

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
              Work Email
            </label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <span className="material-symbols-outlined" style={{ position: 'absolute', left: '12px', color: 'var(--text-secondary)', fontSize: '18px' }}>
                mail
              </span>
              <input
                type="email"
                required
                placeholder="investigator@omnitrace.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="form-input"
                style={{ paddingLeft: '38px' }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
              Password
            </label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <span className="material-symbols-outlined" style={{ position: 'absolute', left: '12px', color: 'var(--text-secondary)', fontSize: '18px' }}>
                lock
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="form-input"
                style={{ paddingLeft: '38px', paddingRight: '38px' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: '8px',
              background: 'var(--primary-accent)',
              color: 'var(--text-primary)',
              border: '1px solid rgba(185, 191, 243, 0.3)',
              padding: '12px',
              borderRadius: '8px',
              fontSize: '0.9rem',
              fontWeight: 600,
              cursor: loading ? 'wait' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              transition: 'background 0.15s ease'
            }}
          >
            {loading ? (
              <span>Authenticating...</span>
            ) : (
              <>
                <span>{isSignup ? 'Register & Sign In' : 'Sign In to OMNITRACE'}</span>
                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>arrow_forward</span>
              </>
            )}
          </button>
        </form>

        {/* Toggle sign in / sign up */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '20px', fontSize: '0.8rem', color: 'var(--text-secondary)', gap: '6px' }}>
          <span>{isSignup ? 'Already have credentials?' : "Don't have an enterprise account?"}</span>
          <button
            type="button"
            onClick={() => {
              setIsSignup(!isSignup);
              setErrorMsg('');
            }}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--soft-lavender)',
              fontWeight: 600,
              cursor: 'pointer',
              textDecoration: 'underline'
            }}
          >
            {isSignup ? 'Sign In' : 'Register Here'}
          </button>
        </div>

        {/* SSO & Backend Gateway Status */}
        <div style={{
          marginTop: '20px',
          padding: '10px 14px',
          borderRadius: '8px',
          background: 'var(--surface-elevated)',
          fontSize: '0.75rem',
          color: 'var(--text-secondary)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: backendStatus === 'online' ? 'var(--color-safe)' : (backendStatus === 'checking' ? 'var(--color-warning)' : 'var(--color-danger)')
                }}
              />
              <span>
                {backendStatus === 'online' ? 'Backend Online' : (backendStatus === 'checking' ? 'Checking Backend...' : 'Backend Offline')}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowGatewayConfig(!showGatewayConfig)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--soft-lavender)',
                fontSize: '0.72rem',
                fontWeight: 600,
                cursor: 'pointer',
                textDecoration: 'underline'
              }}
            >
              {showGatewayConfig ? 'Hide Gateway' : 'API Gateway'}
            </button>
          </div>

          {showGatewayConfig && (
            <div style={{ marginTop: '10px', display: 'flex', gap: '6px' }}>
              <input
                type="text"
                value={gatewayDraft}
                onChange={(e) => setGatewayDraft(e.target.value)}
                placeholder="http://127.0.0.1:8000/api"
                className="form-input"
                style={{ fontSize: '0.75rem', padding: '6px 10px', flex: 1 }}
              />
              <button
                type="button"
                onClick={handleSaveGateway}
                style={{
                  padding: '6px 12px',
                  borderRadius: '6px',
                  background: 'var(--primary-accent)',
                  color: '#FFFFFF',
                  border: 'none',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Apply
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
