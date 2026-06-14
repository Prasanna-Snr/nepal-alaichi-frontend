'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import ForgotPassword from '../components/ForgotPassword';

const API         = process.env.NEXT_PUBLIC_API_URL;
const ADMIN_ROLES = ['admin', 'inventory_manager', 'blog_manager'];

const boxStyle = {
  background: '#fff', borderRadius: 12, padding: '40px 36px',
  width: 360, boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
};
const inputStyle = {
  width: '100%', padding: '9px 12px', border: '1px solid #ddd',
  borderRadius: 6, fontSize: 14, boxSizing: 'border-box',
};
const labelStyle = { fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 };

export default function AdminLoginPage() {
  const router = useRouter();
  const [form,    setForm]    = useState({ phone: '', password: '' });
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const [forgot,  setForgot]  = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const res  = await fetch(`${API}/login`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.detail || 'Login failed'); return; }
      if (!ADMIN_ROLES.includes(data.role)) { setError('You do not have admin access.'); return; }
      localStorage.setItem('user', JSON.stringify(data));
      if (data.role === 'inventory_manager') router.replace('/admin/inventory/categories');
      else if (data.role === 'blog_manager') router.replace('/admin/blog');
      else router.replace('/admin');
    } catch { setError('Cannot connect to server.'); }
    finally   { setLoading(false); }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f4f5f7' }}>
      <div style={boxStyle}>
        {forgot ? (
          <ForgotPassword onBack={() => setForgot(false)} />
        ) : (
          <>
            <h2 style={{ marginBottom: 4, fontSize: 20 }}>Admin Login</h2>
            <p style={{ color: '#888', fontSize: 13, marginBottom: 24 }}>Alaichi Nepal CMS</p>

            {error && <p style={{ color: '#e53e3e', fontSize: 13, marginBottom: 14 }}>{error}</p>}

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: 14 }}>
                <label style={labelStyle}>Phone</label>
                <input style={inputStyle} type="tel" placeholder="98XXXXXXXX" required
                  value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div style={{ marginBottom: 8 }}>
                <label style={labelStyle}>Password</label>
                <input style={inputStyle} type="password" placeholder="Password" required
                  value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              </div>
              <div style={{ textAlign: 'right', marginBottom: 20 }}>
                <button type="button" onClick={() => setForgot(true)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#2d6a4f', fontSize: 12, fontWeight: 600 }}>
                  Forgot password?
                </button>
              </div>
              <button type="submit" disabled={loading}
                style={{ width: '100%', padding: '10px', background: '#2d6a4f', color: '#fff', border: 'none', borderRadius: 6, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
                {loading ? 'Signing in…' : 'Sign In'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
