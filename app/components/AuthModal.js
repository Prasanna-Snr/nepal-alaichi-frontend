'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ForgotPassword from './ForgotPassword';

const API = process.env.NEXT_PUBLIC_API_URL;

const LOGIN_FORM  = { phone: '', password: '' };
const SIGNUP_FORM = { full_name: '', phone: '', email: '', role: '', password: '', confirm_password: '' };

export default function AuthModal({ mode, onSwitch, onClose }) {
  const router  = useRouter();
  const isLogin = mode === 'login';

  const [form,       setForm]       = useState(isLogin ? LOGIN_FORM : SIGNUP_FORM);
  const [error,      setError]      = useState('');
  const [loading,    setLoading]    = useState(false);
  const [forgot,     setForgot]     = useState(false);
  const [otpStep,    setOtpStep]    = useState(false);  // show OTP input after signup form
  const [otp,        setOtp]        = useState('');

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  function switchMode(next) {
    setError(''); setOtpStep(false); setOtp('');
    setForm(next === 'login' ? LOGIN_FORM : SIGNUP_FORM);
    onSwitch(next);
  }

  function handleChange(e) { setForm({ ...form, [e.target.name]: e.target.value }); }

  // Step 1 — signup form submitted: send OTP to email
  async function handleSignupSubmit(e) {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm_password) { setError('Passwords do not match'); return; }
    if (!form.email) { setError('Email is required for verification'); return; }
    setLoading(true);
    try {
      const res  = await fetch(`${API}/auth/send-signup-otp`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.detail || 'Failed to send OTP'); return; }
      setOtpStep(true);
    } catch { setError('Cannot connect to server.'); }
    finally   { setLoading(false); }
  }

  // Step 2 — OTP submitted: verify then register and login
  async function handleOtpSubmit(e) {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      // Verify OTP
      const verRes = await fetch(`${API}/auth/verify-signup-otp`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email, otp }),
      });
      const verData = await verRes.json();
      if (!verRes.ok) { setError(verData.detail || 'Invalid OTP'); return; }

      // Register
      const regRes = await fetch(`${API}/register`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const regData = await regRes.json();
      if (!regRes.ok) { setError(regData.detail || 'Registration failed'); return; }

      // Auto-login
      const loginRes = await fetch(`${API}/login`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: form.phone, password: form.password }),
      });
      const loginData = await loginRes.json();
      if (loginRes.ok) {
        localStorage.setItem('user', JSON.stringify(loginData));
        onClose();
        if (loginData.role === 'farmer') router.push('/farmer-portal');
        else if (loginData.role === 'buyer') router.push('/buyer-portal');
      } else {
        switchMode('login'); // fallback: go to login
      }
    } catch { setError('Cannot connect to server.'); }
    finally   { setLoading(false); }
  }

  // Login submit
  async function handleLoginSubmit(e) {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const res  = await fetch(`${API}/login`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.detail || 'Login failed'); return; }
      localStorage.setItem('user', JSON.stringify(data));
      onClose();
      if (data.role === 'farmer') router.push('/farmer-portal');
      else if (data.role === 'buyer') router.push('/buyer-portal');
    } catch { setError('Cannot connect to server.'); }
    finally   { setLoading(false); }
  }

  return (
    <div className="auth-overlay" onClick={onClose}>
      <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
        <button className="auth-modal-close" onClick={onClose} aria-label="Close">✕</button>

        {forgot ? (
          <ForgotPassword onBack={() => setForgot(false)} />
        ) : otpStep ? (
          /* ── OTP verification step ── */
          <>
            <h2 className="auth-modal-title">Verify Email</h2>
            <p className="auth-modal-sub">An OTP has been sent to {form.email}. Enter it below to complete registration.</p>
            {error && <p className="auth-modal-error">{error}</p>}
            <form onSubmit={handleOtpSubmit} className="auth-modal-form">
              <div className="form-group">
                <label>OTP Code</label>
                <input type="text" placeholder="6-digit code" maxLength={6} required
                  value={otp} onChange={(e) => setOtp(e.target.value)} autoFocus />
              </div>
              <button type="submit" className="btn-submit" disabled={loading}>
                {loading ? 'Verifying…' : 'Verify & Register'}
              </button>
              <button type="button" onClick={() => setOtpStep(false)}
                style={{ marginTop: 8, background: 'none', border: 'none', cursor: 'pointer', color: '#666', fontSize: 13, width: '100%' }}>
                Back
              </button>
            </form>
          </>
        ) : (
          /* ── Login / Signup form ── */
          <>
            <div className="auth-tabs">
              <button className={mode === 'login'  ? 'active' : ''} onClick={() => switchMode('login')}>Login</button>
              <button className={mode === 'signup' ? 'active' : ''} onClick={() => switchMode('signup')}>Register</button>
            </div>
            <h2 className="auth-modal-title">{isLogin ? 'Sign In' : 'Create Account'}</h2>
            <p className="auth-modal-sub">
              {isLogin ? 'डिजिटल अलैँची बजार पोर्टलमा लगइन गर्नुहोस्।' : 'डिजिटल अलैँची हबमा नयाँ खाता दर्ता गर्नुहोस्।'}
            </p>
            {error && <p className="auth-modal-error">{error}</p>}

            <form onSubmit={isLogin ? handleLoginSubmit : handleSignupSubmit}
              className={`auth-modal-form${!isLogin ? ' auth-form-grid' : ''}`}>
              {!isLogin && (
                <div className="form-group">
                  <label htmlFor="full_name">Full Name</label>
                  <input id="full_name" name="full_name" type="text" placeholder="Your full name"
                    value={form.full_name} onChange={handleChange} required />
                </div>
              )}
              <div className="form-group">
                <label htmlFor="phone">Phone Number</label>
                <input id="phone" name="phone" type="tel" placeholder="98XXXXXXXX"
                  value={form.phone} onChange={handleChange} required />
              </div>
              {!isLogin && (
                <div className="form-group">
                  <label htmlFor="email">Email Address</label>
                  <input id="email" name="email" type="email" placeholder="name@gmail.com"
                    value={form.email} onChange={handleChange} required />
                </div>
              )}
              {!isLogin && (
                <div className="form-group">
                  <label htmlFor="role">I am a</label>
                  <select id="role" name="role" value={form.role} onChange={handleChange} required>
                    <option value="" disabled>Select your role</option>
                    <option value="farmer">Farmer (कृषक)</option>
                    <option value="buyer">Buyer (व्यापारी)</option>
                  </select>
                </div>
              )}
              <div className="form-group">
                <label htmlFor="password">Password</label>
                <input id="password" name="password" type="password" placeholder="••••••"
                  value={form.password} onChange={handleChange} required />
              </div>
              {isLogin && (
                <div style={{ textAlign: 'right', marginTop: -8, marginBottom: 8 }}>
                  <button type="button" onClick={() => setForgot(true)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#2d6a4f', fontSize: 12, fontWeight: 600 }}>
                    Forgot password?
                  </button>
                </div>
              )}
              {!isLogin && (
                <div className="form-group">
                  <label htmlFor="confirm_password">Confirm Password</label>
                  <input id="confirm_password" name="confirm_password" type="password" placeholder="••••••"
                    value={form.confirm_password} onChange={handleChange} required />
                </div>
              )}
              <div className={!isLogin ? 'auth-form-full' : ''}>
                <button type="submit" className="btn-submit" disabled={loading}>
                  {loading ? 'Please wait…' : (isLogin ? 'Login to Portal' : 'Send Verification OTP')}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
