'use client';
import { useState } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL;

export default function ForgotPassword({ onBack }) {
  const [step,     setStep]     = useState('email');  // 'email' | 'otp' | 'done'
  const [email,    setEmail]    = useState('');
  const [otp,      setOtp]      = useState('');
  const [password, setPassword] = useState('');
  const [confirm,  setConfirm]  = useState('');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  async function sendOtp(e) {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await fetch(`${API}/auth/forgot-password`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      setStep('otp'); // always advance — backend doesn't reveal if email exists
    } catch { setError('Cannot connect to server.'); }
    finally  { setLoading(false); }
  }

  async function resetPassword(e) {
    e.preventDefault();
    if (password !== confirm) { setError('Passwords do not match.'); return; }
    setLoading(true); setError('');
    try {
      const res  = await fetch(`${API}/auth/reset-password`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, new_password: password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.detail || 'Reset failed.'); return; }
      setStep('done');
    } catch { setError('Cannot connect to server.'); }
    finally  { setLoading(false); }
  }

  return (
    <div>
      <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#2d6a4f', fontWeight: 600, fontSize: 13, padding: 0, marginBottom: 16 }}>
        Back to Login
      </button>
      <h3 style={{ marginBottom: 4, fontSize: 16 }}>Reset Password</h3>
      {error && <p style={{ color: '#e53e3e', fontSize: 13, marginBottom: 12 }}>{error}</p>}

      {step === 'email' && (
        <form onSubmit={sendOtp}>
          <p style={{ fontSize: 13, color: '#666', marginBottom: 14 }}>Enter your registered email. An OTP will be sent.</p>
          <div className="form-group">
            <label>Email Address</label>
            <input type="email" placeholder="name@gmail.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <button type="submit" className="btn-submit" style={{ width: '100%', marginTop: 8 }} disabled={loading}>
            {loading ? 'Sending…' : 'Send OTP'}
          </button>
        </form>
      )}

      {step === 'otp' && (
        <form onSubmit={resetPassword}>
          <p style={{ fontSize: 13, color: '#666', marginBottom: 14 }}>Check {email} for the OTP (valid 10 min).</p>
          <div className="form-group">
            <label>OTP Code</label>
            <input type="text" placeholder="6-digit code" required maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value)} autoFocus />
          </div>
          <div className="form-group">
            <label>New Password</label>
            <input type="password" placeholder="New password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Confirm Password</label>
            <input type="password" placeholder="Confirm password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          </div>
          <button type="submit" className="btn-submit" style={{ width: '100%', marginTop: 8 }} disabled={loading}>
            {loading ? 'Resetting…' : 'Reset Password'}
          </button>
        </form>
      )}

      {step === 'done' && (
        <>
          <p style={{ color: '#166534', background: '#f0fdf4', padding: '12px 14px', borderRadius: 8, fontSize: 14, marginBottom: 16 }}>
            Password reset successful. You can now log in.
          </p>
          <button className="btn-submit" style={{ width: '100%' }} onClick={onBack}>Back to Login</button>
        </>
      )}
    </div>
  );
}
