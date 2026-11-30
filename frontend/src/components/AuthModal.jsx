import React, { useState } from 'react';

export default function AuthModal({
  isOpen,
  onClose,
  onLoginSuccess,
  apiBase = '/api'
}) {
  const [selectedRole, setSelectedRole] = useState('Fraud Investigator');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSignup, setIsSignup] = useState(false);
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setErrorMsg('');
    // Auto-fill demo credentials for seamless testing
    if (role === 'Bank Administrator' || role === 'Bank Admin') {
      setEmail('admin@omnitrace.io');
      setPassword('admin123');
    } else if (role === 'Fraud Investigator') {
      setEmail('analyst@omnitrace.io');
      setPassword('investigator123');
    } else {
      setEmail('customer@omnitrace.io');
      setPassword('customer123');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const endpoint = isSignup ? `${apiBase}/auth/register` : `${apiBase}/auth/login`;
      const payload = isSignup ? {
        email,
        password,
        full_name: fullName || (selectedRole === 'Customer' ? 'Arjun Singhania' : 'OmniTrace Specialist'),
        role: selectedRole === 'Bank Admin' ? 'Admin' : (selectedRole === 'Fraud Investigator' ? 'Investigator' : 'Customer')
      } : {
        email,
        password
      };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || data.message || 'Authentication failed. Please verify credentials.');
      }

      // Store in localStorage
      localStorage.setItem('token', data.access_token || 'demo-token');
      const userObj = {
        email: data.email || email,
        username: data.username || email.split('@')[0],
        full_name: data.full_name || fullName || (selectedRole === 'Customer' ? 'Arjun Singhania' : 'OmniTrace Specialist'),
        role: data.role || (selectedRole === 'Bank Admin' ? 'Admin' : (selectedRole === 'Fraud Investigator' ? 'Investigator' : 'Customer'))
      };
      localStorage.setItem('user', JSON.stringify(userObj));

      onLoginSuccess(data.access_token || 'demo-token', userObj);
      onClose();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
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
                placeholder="analyst@omnitrace.io"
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

        {/* SSO & Hardware Key badge */}
        <div style={{
          marginTop: '20px',
          padding: '10px 14px',
          borderRadius: '8px',
          background: 'var(--surface-elevated)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '0.75rem',
          color: 'var(--text-secondary)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span className="material-symbols-outlined" style={{ color: 'var(--color-safe)', fontSize: '16px' }}>
              verified_user
            </span>
            <span>Hardware Token / SSO Protected</span>
          </div>
          <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>key</span>
        </div>
      </div>
    </div>
  );
}
