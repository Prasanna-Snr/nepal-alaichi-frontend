'use client';
import { adminFetch } from '../../../adminFetch';
import { useState, useEffect } from 'react';
import CmsTopbar from '../../../CmsTopbar';

const API       = process.env.NEXT_PUBLIC_API_URL;
const PAGE_SIZE = 10;

const STATUS_COLORS = {
  pending:   '#f59e0b',
  confirmed: '#3b82f6',
  shipped:   '#8b5cf6',
  delivered: '#22c55e',
  cancelled: '#ef4444',
};

export default function OrdersPage() {
  const [orders,  setOrders]  = useState([]);
  const [search,  setSearch]  = useState('');
  const [status,  setStatus]  = useState('');
  const [page,    setPage]    = useState(1);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    adminFetch(`${API}/admin/orders`)
      .then((r) => r.ok ? r.json() : [])
      .then(setOrders)
      .catch(() => {});
  }, []);

  const filtered = orders.filter((o) => {
    const matchSearch =
      String(o.id).includes(search) ||
      (o.full_name ?? '').toLowerCase().includes(search.toLowerCase()) ||
      (o.phone ?? '').includes(search) ||
      o.payment_method.toLowerCase().includes(search.toLowerCase()) ||
      o.address.toLowerCase().includes(search.toLowerCase());
    const matchStatus = status ? o.status === status : true;
    return matchSearch && matchStatus;
  });

  const totalPages  = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const rows        = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function handleSearch(val) { setSearch(val); setPage(1); }

  return (
    <>
      <CmsTopbar title="Inventory — Orders" badge="inventory" />

      <main className="admin-content">
        <div className="sec">
          <div className="sec-head">Customer Orders</div>

          {/* Toolbar */}
          <div className="tbl-toolbar">
            <input className="inp" placeholder="Search by order ID, user, payment, address…"
              value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
            <select className="inp" style={{ maxWidth: 160 }} value={status}
              onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {/* Table */}
          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Delivery Address</th>
                  <th>Items</th>
                  <th>Payment</th>
                  <th>Total (NPR)</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={10} style={{ textAlign: 'center', color: 'var(--text3)', padding: 24 }}>
                      No orders found.
                    </td>
                  </tr>
                )}
                {rows.map((o) => (
                  <tr key={o.id}>
                    <td><strong>#{o.id}</strong></td>
                    <td><strong>{o.full_name ?? `User #${o.user_id}`}</strong></td>
                    <td style={{ color: 'var(--text3)' }}>{o.phone ?? '—'}</td>
                    <td style={{ color: 'var(--text2)', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{o.address}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        {o.items?.slice(0, 3).map((item, i) => (
                          item.image_url
                            // eslint-disable-next-line @next/next/no-img-element
                            ? <img key={i} src={item.image_url} alt={item.title}
                                title={item.title}
                                style={{ width: 36, height: 36, objectFit: 'cover', borderRadius: 4, border: '1px solid #eee' }}
                                onError={(e) => { e.target.style.display = 'none'; }} />
                            : <div key={i} title={item.title}
                                style={{ width: 36, height: 36, background: '#f0f0f0', borderRadius: 4, fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>
                                No img
                              </div>
                        ))}
                        {(o.items?.length ?? 0) > 3 && (
                          <div style={{ width: 36, height: 36, background: '#f0f0f0', borderRadius: 4, fontSize: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666' }}>
                            +{o.items.length - 3}
                          </div>
                        )}
                      </div>
                    </td>
                    <td style={{ textTransform: 'capitalize' }}>{o.payment_method}</td>
                    <td><strong>{o.total_price.toLocaleString()}</strong></td>
                    <td>
                      <span style={{
                        fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 12,
                        background: STATUS_COLORS[o.status] + '20',
                        color: STATUS_COLORS[o.status],
                        textTransform: 'capitalize',
                      }}>
                        {o.status}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text3)', fontSize: 12 }}>
                      {new Date(o.created_at).toLocaleDateString()}
                    </td>
                    <td>
                      <button className="btn" onClick={() => setSelected(o)} title="View">
                        <i className="ti ti-eye"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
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
      </main>

      {/* View Modal */}
      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal" style={{ maxWidth: 500 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">Order #{selected.id}</div>

            <div className="confirm-section">
              {[
                ['Order ID',   `#${selected.id}`],
                ['Customer',   selected.full_name ?? `User #${selected.user_id}`],
                ['Phone',      selected.phone ?? '—'],
                ['Address',    selected.address],
                ['Payment',    selected.payment_method],
                ['Status',     selected.status],
                ['Date',       new Date(selected.created_at).toLocaleString()],
              ].map(([lbl, val]) => (
                <p key={lbl} className="confirm-row">
                  <span>{lbl}</span><strong style={{ textTransform: 'capitalize' }}>{val}</strong>
                </p>
              ))}
            </div>

            <div className="confirm-section">
              <p className="lbl" style={{ marginBottom: 8 }}>Items</p>
              {selected.items?.map((item, i) => (
                <div key={i} className="confirm-row" style={{ alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {item.image_url
                      // eslint-disable-next-line @next/next/no-img-element
                      ? <img src={item.image_url} alt={item.title} style={{ width: 36, height: 36, objectFit: 'cover', borderRadius: 4 }} />
                      : <div style={{ width: 36, height: 36, background: '#f0f0f0', borderRadius: 4 }} />}
                    <span>{item.title ?? `Product #${item.product_id}`} × {item.quantity} kg</span>
                  </div>
                  <strong>NPR {(item.price * item.quantity).toLocaleString()}</strong>
                </div>
              ))}
              <p className="confirm-row confirm-total">
                <span>Total</span>
                <strong>NPR {selected.total_price.toLocaleString()}</strong>
              </p>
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
