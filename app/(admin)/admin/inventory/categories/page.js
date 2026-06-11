'use client';
import { adminFetch } from '../../../adminFetch';
import { useState, useEffect } from 'react';
import CmsTopbar from '../../../CmsTopbar';
import CmsToast from '../../../CmsToast';

const API = process.env.NEXT_PUBLIC_API_URL;
const PAGE_SIZE = 10;

export default function InventoryCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [search, setSearch]         = useState('');
  const [page, setPage]             = useState(1);
  const [modal, setModal]           = useState(null); // null | 'add' | 'edit' | 'view'
  const [selected, setSelected]     = useState(null);
  const [form, setForm]             = useState({ name: '', description: '' });
  const [toast, setToast]           = useState('');

  function showToast(msg) { setToast(msg); setTimeout(() => setToast(''), 2800); }

  function load() {
    fetch(`${API}/cardamom-varieties`)
      .then((r) => r.ok ? r.json() : [])
      .then(setCategories)
      .catch(() => showToast('Failed to load categories'));
  }

  useEffect(() => { load(); }, []);

  // ── Filter + paginate ──
  const filtered    = categories.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));
  const totalPages  = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const rows        = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function handleSearch(val) { setSearch(val); setPage(1); }

  // ── Modal helpers ──
  function openAdd()     { setForm({ name: '', description: '' }); setSelected(null); setModal('add'); }
  function openEdit(cat) { setForm({ name: cat.name, description: cat.description || '' }); setSelected(cat); setModal('edit'); }
  function openView(cat) { setSelected(cat); setModal('view'); }
  function closeModal()  { setModal(null); setSelected(null); }

  // ── Save ──
  async function save() {
    if (!form.name.trim()) { showToast('Name is required'); return; }
    const isEdit = modal === 'edit';
    const url    = isEdit ? `${API}/admin/cardamom-varieties/${selected.id}` : `${API}/admin/cardamom-varieties`;
    const res    = await adminFetch(url, {
      method: isEdit ? 'PUT' : 'POST',
      body:   JSON.stringify({ name: form.name.trim(), description: form.description.trim() || null }),
    });
    if (res.ok) { showToast(isEdit ? 'Category updated' : 'Category added'); load(); closeModal(); }
    else showToast('Save failed');
  }

  // ── Delete ──
  async function remove(id) {
    if (!confirm('Delete this category?')) return;
    const res = await adminFetch(`${API}/admin/cardamom-varieties/${id}`, { method: 'DELETE' });
    if (res.ok) { showToast('Category deleted'); load(); }
    else showToast('Delete failed');
  }

  return (
    <>
      <CmsTopbar icon="ti-warehouse" title="Inventory — Categories" badge="inventory" />

      <main className="admin-content">
        <div className="sec">
          <div className="sec-head"><i className="ti ti-tag"></i> Cardamom Varieties (Categories)</div>

          {/* Toolbar */}
          <div className="tbl-toolbar">
            <input className="inp" placeholder="Search categories…" value={search}
              onChange={(e) => handleSearch(e.target.value)} />
            <button className="btn btn-primary" onClick={openAdd}>
              <i className="ti ti-plus"></i> Add Category
            </button>
          </div>

          {/* Table */}
          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text3)', padding: 24 }}>
                      No categories found.
                    </td>
                  </tr>
                )}
                {rows.map((cat) => (
                  <tr key={cat.id}>
                    <td style={{ color: 'var(--text3)', width: 60 }}>#{cat.id}</td>
                    <td><strong>{cat.name}</strong></td>
                    <td style={{ color: 'var(--text2)' }}>{cat.description || '—'}</td>
                    <td>
                      <div className="tbl-actions">
                        <button className="btn" onClick={() => openView(cat)} title="View">
                          <i className="ti ti-eye"></i>
                        </button>
                        <button className="btn" onClick={() => openEdit(cat)} title="Edit">
                          <i className="ti ti-edit"></i>
                        </button>
                        <button className="btn btn-danger" onClick={() => remove(cat.id)} title="Delete">
                          <i className="ti ti-trash"></i>
                        </button>
                      </div>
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
                <button key={p} className={`pg-btn${p === currentPage ? ' active' : ''}`} onClick={() => setPage(p)}>
                  {p}
                </button>
              ))}
              <button className="pg-btn" onClick={() => setPage((p) => p + 1)} disabled={currentPage === totalPages}>
                <i className="ti ti-chevron-right"></i>
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Add / Edit Modal */}
      {(modal === 'add' || modal === 'edit') && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <i className={`ti ${modal === 'edit' ? 'ti-edit' : 'ti-plus'}`}></i>
              {modal === 'edit' ? 'Edit Category' : 'Add Category'}
            </div>
            <div className="field">
              <label className="lbl">Name</label>
              <input className="inp" placeholder="e.g. Ramsai" value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })} autoFocus />
            </div>
            <div className="field">
              <label className="lbl">Description (optional)</label>
              <textarea className="inp" rows={3} placeholder="Short description…" value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="modal-foot">
              <button className="btn" onClick={closeModal}>Cancel</button>
              <button className="btn btn-primary" onClick={save}>
                {modal === 'edit' ? 'Update' : 'Add'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Modal */}
      {modal === 'view' && selected && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head"><i className="ti ti-eye"></i> Category Details</div>
            <div className="field">
              <span className="lbl">ID</span>
              <p style={{ fontSize: 13, color: 'var(--text2)' }}>#{selected.id}</p>
            </div>
            <div className="field">
              <span className="lbl">Name</span>
              <p style={{ fontSize: 13 }}><strong>{selected.name}</strong></p>
            </div>
            <div className="field">
              <span className="lbl">Description</span>
              <p style={{ fontSize: 13, color: 'var(--text2)' }}>{selected.description || '—'}</p>
            </div>
            <div className="modal-foot">
              <button className="btn" onClick={closeModal}>Close</button>
              <button className="btn btn-primary" onClick={() => { closeModal(); openEdit(selected); }}>
                <i className="ti ti-edit"></i> Edit
              </button>
            </div>
          </div>
        </div>
      )}

      <CmsToast message={toast} />
    </>
  );
}
