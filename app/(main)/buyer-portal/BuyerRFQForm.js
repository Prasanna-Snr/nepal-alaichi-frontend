'use client';
import { useState, useEffect } from 'react';
import AuthModal from '../../components/AuthModal';

const API = process.env.NEXT_PUBLIC_API_URL;
const EMPTY = {
  quantity_kg: '',
  country: '', state: '', city: '', street: '',
  notes: '',
};

export default function BuyerRFQForm() {
  const [form,    setForm]    = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error,   setError]   = useState('');
  const [user,    setUser]    = useState(null);
  const [modal,     setModal]     = useState(false);
  const [modalMode, setModalMode] = useState('login');

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) setUser(JSON.parse(stored));
  }, []);

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  function handleLoginSuccess() {
    const stored = localStorage.getItem('user');
    if (stored) setUser(JSON.parse(stored));
    setModal(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    // Check login
    if (!user) { setModal(true); setModalMode('login'); return; }

    // Only buyers
    if (user.role !== 'buyer') {
      setError('Only registered buyers can submit an RFQ.');
      return;
    }

    setLoading(true); setError('');
    try {
      const res = await fetch(`${API}/rfq`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          buyer_id:    user.user_id,
          buyer_name:  user.full_name,
          phone:       user.phone,
          email:       user.email || `${user.phone}@noemail.com`,
          grade:       '',
          quantity_kg: Number(form.quantity_kg),
          address: {
            country: form.country,
            state:   form.state || null,
            city:    form.city,
            street:  form.street || null,
          },
          notes: form.notes || null,
        }),
      });
      const data = await res.json();
      if (res.ok) { setSuccess(true); setForm(EMPTY); }
      else setError(data.detail || 'Submission failed.');
    } catch { setError('Cannot connect to server.'); }
    finally  { setLoading(false); }
  }

  return (
    <>
      <div className="rfq-box">
        <h3>Request a Bulk Quotation (RFQ)</h3>
        <p>Fill in your requirements. Our export team will reply within 24 hours.</p>

        {success && (
          <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 8, padding: '14px 18px', marginBottom: 20, color: '#166534', fontWeight: 600 }}>
            Your RFQ has been submitted. We'll contact you within 24 hours.
          </div>
        )}
        {error && <p style={{ color: '#e53e3e', marginBottom: 14 }}>{error}</p>}

        <form onSubmit={handleSubmit}>
          <div className="form-grid">

            <div className="form-group">
              <label>Quantity (kg)</label>
              <input type="number" placeholder="e.g. 500" min="1" required
                value={form.quantity_kg} onChange={(e) => set('quantity_kg', e.target.value)} />
            </div>

            <div className="form-group">
              <label>Country</label>
              <input type="text" placeholder="e.g. United Arab Emirates" required
                value={form.country} onChange={(e) => set('country', e.target.value)} />
            </div>

            <div className="form-group">
              <label>State / Province</label>
              <input type="text" placeholder="e.g. Dubai"
                value={form.state} onChange={(e) => set('state', e.target.value)} />
            </div>

            <div className="form-group">
              <label>City</label>
              <input type="text" placeholder="e.g. Dubai City" required
                value={form.city} onChange={(e) => set('city', e.target.value)} />
            </div>

            <div className="form-group">
              <label>Street Address</label>
              <input type="text" placeholder="e.g. Warehouse 12, Port Jebel Ali"
                value={form.street} onChange={(e) => set('street', e.target.value)} />
            </div>

            <div className="form-group full">
              <label>Additional Notes</label>
              <textarea placeholder="CIF pricing, samples, specific packaging…"
                value={form.notes} onChange={(e) => set('notes', e.target.value)} />
            </div>

            <div className="form-group full">
              <button type="submit" className="btn-submit" disabled={loading}>
                {loading ? 'Submitting…' : (user ? 'Submit Request for Quotation' : 'Login to Submit RFQ')}
              </button>
            </div>

          </div>
        </form>
      </div>

      {modal && <AuthModal mode={modalMode} onSwitch={setModalMode} onClose={handleLoginSuccess} />}
    </>
  );
}
