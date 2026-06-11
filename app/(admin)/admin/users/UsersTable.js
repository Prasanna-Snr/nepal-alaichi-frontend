'use client';
import { adminFetch } from '../../adminFetch';
import { useState, useEffect } from 'react';
import CmsTopbar from '../../CmsTopbar';
import CmsToast from '../../CmsToast';

const API = process.env.NEXT_PUBLIC_API_URL;
const PAGE_SIZE = 10;

export default function UsersTable({ role, title }) {
  const [users,   setUsers]   = useState([]);
  const [search,  setSearch]  = useState('');
  const [page,    setPage]    = useState(1);
  const [toast,   setToast]   = useState('');

  function showToast(msg) { setToast(msg); setTimeout(() => setToast(''), 2800); }

  function load() {
    adminFetch(`${API}/users`)
      .then((r) => r.ok ? r.json() : null)
      .then((all) => { if (all) setUsers(all.filter((u) => u.role === role)); })
      .catch(() => showToast('Failed to load users'));
  }

  useEffect(() => { load(); }, []);

  const filtered    = users.filter((u) =>
    u.full_name.toLowerCase().includes(search.toLowerCase()) ||
    u.phone.includes(search) ||
    (u.email || '').toLowerCase().includes(search.toLowerCase())
  );
  const totalPages  = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const rows        = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function handleSearch(val) { setSearch(val); setPage(1); }

  async function toggleBlock(u) {
    const res = await adminFetch(`${API}/admin/employees/${u.uid}/block`, { method: 'PATCH' });
    if (res.ok) { showToast(u.is_blocked ? 'Unblocked' : 'Blocked'); load(); }
    else showToast('Action failed');
  }

  async function remove(uid) {
    if (!confirm('Delete this user?')) return;
    const res = await adminFetch(`${API}/users/${uid}`, { method: 'DELETE' });
    if (res.ok) { showToast('User deleted'); load(); }
    else showToast('Delete failed');
  }

  return (
    <>
      <CmsTopbar icon="ti-users" title={`Users — ${title}`} badge="users" />

      <main className="admin-content">
        <div className="sec">
          <div className="sec-head"><i className="ti ti-user"></i> {title}</div>

          <div className="tbl-toolbar">
            <input className="inp" placeholder="Search by name, phone or email…"
              value={search} onChange={(e) => handleSearch(e.target.value)} />
            <span style={{ fontSize: 12, color: 'var(--text3)', marginLeft: 'auto' }}>
              {filtered.length} user{filtered.length !== 1 ? 's' : ''}
            </span>
          </div>

          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>UID</th>
                  <th>Full Name</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text3)', padding: 24 }}>
                      No {title.toLowerCase()} found.
                    </td>
                  </tr>
                )}
                {rows.map((u) => (
                  <tr key={u.uid}>
                    <td style={{ color: 'var(--text3)', width: 55 }}>#{u.uid}</td>
                    <td><strong>{u.full_name}</strong></td>
                    <td>{u.phone}</td>
                    <td style={{ color: 'var(--text2)', maxWidth: 160, wordBreak: 'break-all' }}>{u.email || '—'}</td>
                    <td>
                      <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 20,
                        background: u.is_blocked ? 'var(--redl)' : 'var(--gl)',
                        color: u.is_blocked ? 'var(--red)' : 'var(--g)' }}>
                        {u.is_blocked ? 'Blocked' : 'Active'}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text2)', whiteSpace: 'nowrap' }}>
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>
                    <td>
                      <div className="tbl-actions">
                        <button className="btn" onClick={() => toggleBlock(u)} title={u.is_blocked ? 'Unblock' : 'Block'}
                          style={{ color: u.is_blocked ? 'var(--g)' : 'var(--a)' }}>
                          <i className={`ti ${u.is_blocked ? 'ti-lock-open' : 'ti-lock'}`}></i>
                        </button>
                        <button className="btn btn-danger" onClick={() => remove(u.uid)} title="Delete">
                          <i className="ti ti-trash"></i>
                        </button>
                      </div>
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
      </main>

      <CmsToast message={toast} />
    </>
  );
}
