'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm]       = useState({ full_name: '', phone: '', email: '', role: '', password: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        // Show the error message from the backend (e.g. "Phone number already registered")
        setError(data.detail || 'Registration failed');
        return;
      }

      // Registration successful — go to login
      router.push('/login');

    } catch {
      setError('Cannot connect to server. Make sure the API is running.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="popup-box wide">
        <div className="card">
          <div>
            <h2 className="section-title" style={{ margin: '0 0 20px 0', textAlign: 'left' }}>
              Create Account
            </h2>
            <p style={{ marginBottom: '25px' }}>
              डिजिटल अलैँची हबमा आफ्नो नयाँ खाता दर्ता गर्नुहोस्।
            </p>

            {error && (
              <p style={{ color: 'var(--red)', fontSize: '14px', marginBottom: '15px' }}>
                {error}
              </p>
            )}

            <form onSubmit={handleSubmit} className="form-grid">
              <div className="form-group">
                <label htmlFor="full_name">Full Name</label>
                <input
                  id="full_name"
                  name="full_name"
                  type="text"
                  placeholder="Your full name "
                  value={form.full_name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="phone">Phone Number</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="97XXXXXXXX"
                  value={form.phone}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="name@gmail.com"
                  value={form.email}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label htmlFor="role">I am a (मेरो भूमिका)</label>
                <select
                  id="role"
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                  required
                >
                  <option value="" disabled>Select your role</option>
                  <option value="farmer">Farmer (कृषक / सहकारी)</option>
                  <option value="buyer">Buyer (व्यापारी / Importer)</option>
                </select>
              </div>
              <div className="form-group full">
                <label htmlFor="password">Create Password</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="Min. 6 characters"
                  value={form.password}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group full" style={{ marginTop: '10px' }}>
                <button type="submit" className="btn-submit" disabled={loading}>
                  {loading ? 'Registering...' : 'Register Account'}
                </button>
              </div>
            </form>

            <div style={{ textAlign: 'center', marginTop: '25px', fontSize: '14px' }}>
              <span style={{ color: 'var(--muted-text)' }}>पहिले नै खाता छ?</span>
              <Link href="/login" className="card-link" style={{ marginLeft: '5px' }}>
                लगइन गर्नुहोस्
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
