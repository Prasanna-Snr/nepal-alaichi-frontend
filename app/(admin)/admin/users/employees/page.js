'use client';
import { adminFetch } from '../../../adminFetch';
import { useState, useEffect } from 'react';
import CmsTopbar from '../../../CmsTopbar';
import CmsToast from '../../../CmsToast';

const API = process.env.NEXT_PUBLIC_API_URL;
const PAGE_SIZE = 10;
const EMPTY = { full_name: '', phone: '', email: '', password: '', role: 'admin' };

export default function EmployeesPage() {
  const [users,   setUsers]   = useState([]);
  const [search,  setSearch]  = useState('');
  const [page,    setPage]    = useState(1);
  const [modal,   setModal]   = useState(null); // null | 'add' | 'edit'
  const [selected,setSelected]= useState(null);
  const [form,    setForm]    = useState(EMPTY);
  const [toast,   setToast]   = useState('');

  function showToast(msg) { setToast(msg); setTimeout(() => setToast(''), 2800); }

  function load() {
    adminFetch(`${API}/users`)
      .then((r) => r.ok ? r.json() : null)
      .then((all) => { if (all) setUsers(all.filter((u) => u.role !== 'farmer' && u.role !== 'buyer')); })
      .catch(() => showToast('Failed to load'));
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

  function openAdd()      { setForm(EMPTY); setSelected(null); setModal('add'); }
  function openEdit(u)    { setForm({ full_name: u.full_name, phone: u.phone, email: u.email || '', password: '', role: u.role }); setSelected(u); setModal('edit'); }
  function closeModal()   { setModal(null); setSelected(null); }

  async function save() {
    if (!form.full_name.trim() || !form.phone.trim()) { showToast('Name and phone are required'); return; }
    const isEdit = modal === 'edit';
    const url    = isEdit ? `${API}/admin/employees/${selected.uid}` : `${API}/admin/employees`;
    const body   = isEdit
      ? { full_name: form.full_name, phone: form.phone, email: form.email || null, role: form.role, ...(form.password ? { password: form.password } : {}) }
      : { full_name: form.full_name, phone: form.phone, email: form.email || null, password: form.password, role: form.role };
    const res = await adminFetch(url, { method: isEdit ? 'PUT' : 'POST', body: JSON.stringify(body) });
    if (res.ok) { showToast(isEdit ? 'Employee updated' : 'Employee added'); load(); closeModal(); }
    else { const e = await res.json().catch(() => ({})); showToast(e.detail || 'Save failed'); }
  }

  async function toggleBlock(u) {
    const res = await adminFetch(`${API}/admin/employees/${u.uid}/block`, { method: 'PATCH' });
    if (res.ok) { showToast(u.is_blocked ? 'Employee unblocked' : 'Employee blocked'); load(); }
    else showToast('Action failed');
  }

  async function remove(uid) {
    if (!confirm('Delete this employee?')) return;
    const res = await adminFetch(`${API}/users/${uid}`, { method: 'DELETE' });
    if (res.ok) { showToast('Employee deleted'); load(); }
    else showToast('Delete failed');
  }

  return (
    <>
      <CmsTopbar icon="ti-users" title="Users — Employees" badge="users" />

      <main className="admin-content">
        <div className="sec">
          <div className="sec-head"><i className="ti ti-id-badge"></i> Employees</div>

          <div className="tbl-toolbar">
            <input className="inp" placeholder="Search by name, phone or email…"
              value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
            <button className="btn btn-primary" onClick={openAdd}>
              <i className="ti ti-plus"></i> Add Employee
            </button>
          </div>

          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>UID</th>
                  <th>Full Name</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 && (
                  <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text3)', padding: 24 }}>No employees found.</td></tr>
                )}
                {rows.map((u) => (
                  <tr key={u.uid}>
                    <td style={{ color: 'var(--text3)', width: 55 }}>#{u.uid}</td>
                    <td><strong>{u.full_name}</strong></td>
                    <td>{u.phone}</td>
                    <td style={{ color: 'var(--text2)', maxWidth: 160, wordBreak: 'break-all' }}>{u.email || '—'}</td>
                    <td style={{ color: 'var(--text2)', textTransform: 'capitalize' }}>
                      {u.role.replace('_', ' ')}
                    </td>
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
                        <button className="btn" onClick={() => openEdit(u)} title="Edit"><i className="ti ti-edit"></i></button>
                        <button className="btn" onClick={() => toggleBlock(u)} title={u.is_blocked ? 'Unblock' : 'Block'}
                          style={{ color: u.is_blocked ? 'var(--g)' : 'var(--a)' }}>
                          <i className={`ti ${u.is_blocked ? 'ti-lock-open' : 'ti-lock'}`}></i>
                        </button>
                        <button className="btn btn-danger" onClick={() => remove(u.uid)} title="Delete"><i className="ti ti-trash"></i></button>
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

      {/* Add / Edit Modal */}
      {modal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <i className={`ti ${modal === 'edit' ? 'ti-edit' : 'ti-plus'}`}></i>
              {modal === 'edit' ? 'Edit Employee' : 'Add Employee'}
            </div>
            <div className="field">
              <label className="lbl">Role *</label>
              <select className="inp" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} required>
                <option value="admin">Admin</option>
                <option value="inventory_manager">Inventory Manager</option>
                <option value="blog_manager">Blog Manager</option>
              </select>
            </div>
            <div className="field">
              <label className="lbl">Full Name *</label>
              <input className="inp" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} autoFocus />
            </div>
            <div className="field">
              <label className="lbl">Phone *</label>
              <input className="inp" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="field">
              <label className="lbl">Email</label>
              <input className="inp" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="field">
              <label className="lbl">{modal === 'edit' ? 'New Password (leave blank to keep)' : 'Password *'}</label>
              <input className="inp" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
            <div className="modal-foot">
              <button className="btn" onClick={closeModal}>Cancel</button>
              <button className="btn btn-primary" onClick={save}>{modal === 'edit' ? 'Update' : 'Add'}</button>
            </div>
          </div>
        </div>
      )}

      <CmsToast message={toast} />
    </>
  );
}
