'use client';
import { useState, useEffect } from 'react';
import { adminFetch } from '../../../adminFetch';

const API       = process.env.NEXT_PUBLIC_API_URL;
const PAGE_SIZE = 10;

export default function RFQsPage() {
  const [rfqs,     setRfqs]     = useState([]);
  const [search,   setSearch]   = useState('');
  const [page,     setPage]     = useState(1);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    adminFetch(`${API}/admin/rfqs`)
      .then((r) => r.ok ? r.json() : [])
      .then(setRfqs)
      .catch(() => {});
  }, []);

  const filtered = rfqs.filter((r) =>
    r.buyer_name.toLowerCase().includes(search.toLowerCase()) ||
    r.phone.includes(search) ||
    (r.email ?? '').toLowerCase().includes(search.toLowerCase())
  );
  const totalPages  = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const rows        = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function formatAddress(addr) {
    return [addr.street, addr.city, addr.state, addr.country].filter(Boolean).join(', ');
  }

  return (
    <>
      <div className="sec">
        <div className="sec-head">Buyer RFQs</div>

        <div className="tbl-toolbar">
          <input className="inp" placeholder="Search by name, phone or email…"
            value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>

        <div className="tbl-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th>ID</th>
                <th>Buyer Name</th>
                <th>Quantity (kg)</th>
                <th>Address</th>
                <th>Contact</th>
                <th>Status</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr><td colSpan={8} style={{ textAlign: 'center', color: 'var(--text3)', padding: 24 }}>No RFQs found.</td></tr>
              )}
              {rows.map((r) => (
                <tr key={r.id}>
                  <td><strong>#{r.id}</strong></td>
                  <td><strong>{r.buyer_name}</strong></td>
                  <td>{r.quantity_kg} kg</td>
                  <td style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text2)' }}>
                    {formatAddress(r.address)}
                  </td>
                  <td style={{ color: 'var(--text2)' }}>
                    <div>{r.phone}</div>
                    <div style={{ fontSize: 11, color: 'var(--text3)' }}>{r.email}</div>
                  </td>
                  <td>
                    <span style={{
                      fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 12,
                      background: r.status === 'open' ? '#dbeafe' : '#dcfce7',
                      color:      r.status === 'open' ? '#1d4ed8' : '#15803d',
                      textTransform: 'capitalize',
                    }}>{r.status}</span>
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--text3)' }}>
                    {new Date(r.created_at).toLocaleDateString()}
                  </td>
                  <td>
                    <button className="btn" onClick={() => setSelected(r)} title="View">
                      <i className="ti ti-eye"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="pagination">
            <button className="pg-btn" onClick={() => setPage((p) => p - 1)} disabled={currentPage === 1}>
              <i className="ti ti-chevron-left"></i>
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button key={p} className={`pg-btn${p === currentPage ? ' active' : ''}`} onClick={() => setPage(p)}>{p}</button>
            ))}
            <button className="pg-btn" onClick={() => setPage((p) => p + 1)} disabled={currentPage === totalPages}>
              <i className="ti ti-chevron-right"></i>
            </button>
          </div>
        )}
      </div>

      {/* View Modal */}
      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">RFQ #{selected.id}</div>
            <div className="confirm-section">
              {[
                ['Buyer',    selected.buyer_name],
                ['Phone',    selected.phone],
                ['Email',    selected.email || '—'],
                ['Quantity', `${selected.quantity_kg} kg`],
                ['Address',  formatAddress(selected.address)],
                ['Notes',    selected.notes || '—'],
                ['Status',   selected.status],
                ['Date',     new Date(selected.created_at).toLocaleString()],
              ].map(([lbl, val]) => (
                <p key={lbl} className="confirm-row">
                  <span>{lbl}</span><strong style={{ textTransform: 'capitalize' }}>{val}</strong>
                </p>
              ))}
            </div>
            <div className="modal-foot">
              <button className="btn" onClick={() => setSelected(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
