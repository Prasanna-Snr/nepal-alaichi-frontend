'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm]     = useState({ phone: '', password: '' });
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        // Show the error message from the backend (e.g. "Incorrect password")
        setError(data.detail || 'Login failed');
        return;
      }

      // Save user info in localStorage until JWT is added
      localStorage.setItem('user', JSON.stringify(data));

      // Redirect based on role
      if (data.role === 'farmer') router.push('/farmer-portal');
      else if (data.role === 'buyer') router.push('/buyer-portal');
      else router.push('/');

    } catch {
      setError('Cannot connect to server. Make sure the API is running.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="popup-box">
        <div className="card">
          <div>
            <h2 className="section-title" style={{ margin: '0 0 20px 0', textAlign: 'left' }}>
              Sign In
            </h2>
            <p style={{ marginBottom: '25px' }}>
              डिजिटल अलैँची बजार पोर्टलमा लगइन गर्नुहोस्।
            </p>

            {error && (
              <p style={{ color: 'var(--red)', fontSize: '14px', marginBottom: '15px' }}>
                {error}
              </p>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="phone">Phone Number</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="98XXXXXXXX"
                  value={form.phone}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="******"
                  value={form.password}
                  onChange={handleChange}
                  required
                />
              </div>
              <button type="submit" className="btn-submit" style={{ marginTop: '15px' }} disabled={loading}>
                {loading ? 'Logging in...' : 'Login to Portal'}
              </button>
            </form>

            <div style={{ textAlign: 'center', marginTop: '25px', fontSize: '14px' }}>
              <span style={{ color: 'var(--muted-text)' }}>नयाँ अकाउन्ट चाहिन्छ?</span>
              <Link href="/signup" className="card-link" style={{ marginLeft: '5px' }}>
                यहाँ दर्ता गर्नुहोस्
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
