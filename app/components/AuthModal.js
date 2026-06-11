'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const API = process.env.NEXT_PUBLIC_API_URL;

const LOGIN_FORM  = { phone: '', password: '' };
const SIGNUP_FORM = { full_name: '', phone: '', email: '', role: '', password: '', confirm_password: '' };

export default function AuthModal({ mode, onSwitch, onClose }) {
  const router  = useRouter();
  const isLogin = mode === 'login';

  const [form,    setForm]    = useState(isLogin ? LOGIN_FORM : SIGNUP_FORM);
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  // Lock background scroll while modal is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  // Reset form when switching tabs
  function switchMode(next) {
    setError('');
    setForm(next === 'login' ? LOGIN_FORM : SIGNUP_FORM);
    onSwitch(next);
  }

  function handleChange(e) { setForm({ ...form, [e.target.name]: e.target.value }); }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (!isLogin && form.password !== form.confirm_password) {
        setError('Passwords do not match');
        setLoading(false);
        return;
      }
      const endpoint = isLogin ? '/login' : '/register';
      const res  = await fetch(`${API}${endpoint}`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.detail || (isLogin ? 'Login failed' : 'Registration failed')); return; }

      if (isLogin) {
        localStorage.setItem('user', JSON.stringify(data));
        onClose();
        if (data.role === 'farmer') router.push('/farmer-portal');
        else if (data.role === 'buyer') router.push('/buyer-portal');
      } else {
        switchMode('login');
      }
    } catch {
      setError('Cannot connect to server.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-overlay" onClick={onClose}>
      <div className="auth-modal" onClick={(e) => e.stopPropagation()}>

        {/* Close */}
        <button className="auth-modal-close" onClick={onClose} aria-label="Close">✕</button>

        {/* Tabs */}
        <div className="auth-tabs">
          <button className={mode === 'login'  ? 'active' : ''} onClick={() => switchMode('login')}>Login</button>
          <button className={mode === 'signup' ? 'active' : ''} onClick={() => switchMode('signup')}>Register</button>
        </div>

        <h2 className="auth-modal-title">{isLogin ? 'Sign In' : 'Create Account'}</h2>
        <p className="auth-modal-sub">
          {isLogin ? 'डिजिटल अलैँची बजार पोर्टलमा लगइन गर्नुहोस्।' : 'डिजिटल अलैँची हबमा नयाँ खाता दर्ता गर्नुहोस्।'}
        </p>

        {error && <p className="auth-modal-error">{error}</p>}

        <form onSubmit={handleSubmit} className={`auth-modal-form${!isLogin ? ' auth-form-grid' : ''}`}>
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
                value={form.email} onChange={handleChange} />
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
          {!isLogin && (
            <div className="form-group">
              <label htmlFor="confirm_password">Confirm Password</label>
              <input id="confirm_password" name="confirm_password" type="password" placeholder="••••••"
                value={form.confirm_password} onChange={handleChange} required />
            </div>
          )}
          <div className={!isLogin ? 'auth-form-full' : ''}>
            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? 'Please wait…' : (isLogin ? 'Login to Portal' : 'Register Account')}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
