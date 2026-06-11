'use client';
import { adminFetch } from '../../../adminFetch';
import { useState, useEffect } from 'react';
import CmsTopbar from '../../../CmsTopbar';
import CmsToast from '../../../CmsToast';

const API = process.env.NEXT_PUBLIC_API_URL;
const PAGE_SIZE = 10;
const EMPTY = { variety_id: '', title: '', description: '', price: '', quantity: '', image_url: '' };

export default function InventoryProductsPage() {
  const [products,   setProducts]   = useState([]);
  const [varieties,  setVarieties]  = useState([]);
  const [search,     setSearch]     = useState('');
  const [filterVar,  setFilterVar]  = useState('');
  const [page,       setPage]       = useState(1);
  const [modal,      setModal]      = useState(null); // null | 'add' | 'edit' | 'view'
  const [selected,   setSelected]   = useState(null);
  const [form,       setForm]       = useState(EMPTY);
  const [uploading,  setUploading]  = useState(false);
  const [toast,      setToast]      = useState('');

  function showToast(msg) { setToast(msg); setTimeout(() => setToast(''), 2800); }

  function loadProducts()  { fetch(`${API}/products`).then((r) => r.ok ? r.json() : []).then(setProducts).catch(() => {}); }
  function loadVarieties() { fetch(`${API}/cardamom-varieties`).then((r) => r.ok ? r.json() : []).then(setVarieties).catch(() => {}); }

  useEffect(() => { loadProducts(); loadVarieties(); }, []);

  function varName(id) { return varieties.find((v) => v.id === id)?.name ?? '—'; }

  // ── Filter + paginate ──
  const filtered = products.filter((p) => {
    const matchSearch = p.title.toLowerCase().includes(search.toLowerCase());
    const matchVar    = filterVar ? p.variety_id === Number(filterVar) : true;
    return matchSearch && matchVar;
  });
  const totalPages  = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const rows        = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function handleSearch(val) { setSearch(val); setPage(1); }
  function handleFilter(val) { setFilterVar(val); setPage(1); }

  // ── Modal helpers ──
  function openAdd()     { setForm(EMPTY); setSelected(null); setModal('add'); }
  function openEdit(p)   { setForm({ variety_id: p.variety_id ?? '', title: p.title, description: p.description ?? '', price: p.price, quantity: p.quantity, image_url: p.image_url ?? '' }); setSelected(p); setModal('edit'); }
  function openView(p)   { setSelected(p); setModal('view'); }
  function closeModal()  { setModal(null); setSelected(null); setForm(EMPTY); }

  // ── Image upload ──
  async function uploadImage(file) {
    if (!file) return;
    setUploading(true);
    const fd = new FormData(); fd.append('image', file);
    const res = await adminFetch(`${API}/cms/upload-image`, { method: 'POST', body: fd });
    if (res.ok) { const { url } = await res.json(); setForm((f) => ({ ...f, image_url: `${API}${url}` })); }
    else showToast('Image upload failed');
    setUploading(false);
  }

  // ── Save ──
  async function save() {
    if (!form.title.trim() || !form.price || !form.quantity) { showToast('Title, price and quantity are required'); return; }
    const isEdit = modal === 'edit';
    const url    = isEdit ? `${API}/admin/products/${selected.id}` : `${API}/admin/products`;
    const res    = await adminFetch(url, {
      method:  isEdit ? 'PUT' : 'POST',
      body: JSON.stringify({
        variety_id:  form.variety_id ? Number(form.variety_id) : null,
        title:       form.title.trim(),
        description: form.description.trim() || null,
        price:       Number(form.price),
        quantity:    Number(form.quantity),
        image_url:   form.image_url || null,
      }),
    });
    if (res.ok) { showToast(isEdit ? 'Product updated' : 'Product added'); loadProducts(); closeModal(); }
    else showToast('Save failed');
  }

  // ── Delete ──
  async function remove(id) {
    if (!confirm('Delete this product?')) return;
    const res = await adminFetch(`${API}/admin/products/${id}`, { method: 'DELETE' });
    if (res.ok) { showToast('Product deleted'); loadProducts(); }
    else showToast('Delete failed');
  }

  return (
    <>
      <CmsTopbar icon="ti-warehouse" title="Inventory — Products" badge="inventory" />

      <main className="admin-content">
        <div className="sec">
          <div className="sec-head"><i className="ti ti-box"></i> Products</div>

          {/* Toolbar */}
          <div className="tbl-toolbar">
            <input className="inp" placeholder="Search by title…" value={search}
              onChange={(e) => handleSearch(e.target.value)} />
            <select className="inp" style={{ maxWidth: 200 }} value={filterVar}
              onChange={(e) => handleFilter(e.target.value)}>
              <option value="">All Varieties</option>
              {varieties.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
            </select>
            <button className="btn btn-primary" onClick={openAdd}>
              <i className="ti ti-plus"></i> Add Product
            </button>
          </div>

          {/* Table */}
          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Image</th>
                  <th>Title</th>
                  <th>Variety</th>
                  <th>Stock (kg)</th>
                  <th>Price (NPR)</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text3)', padding: 24 }}>
                      No products found.
                    </td>
                  </tr>
                )}
                {rows.map((p) => (
                  <tr key={p.id}>
                    <td style={{ color: 'var(--text3)', width: 55 }}>#{p.id}</td>
                    <td style={{ width: 52 }}>
                      {p.image_url
                        // eslint-disable-next-line @next/next/no-img-element
                        ? <img src={p.image_url} alt="" style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 6 }} onError={(e) => { e.target.style.display = 'none'; }} />
                        : <span style={{ fontSize: 11, color: 'var(--text3)' }}>—</span>}
                    </td>
                    <td><strong>{p.title}</strong></td>
                    <td style={{ color: 'var(--text2)' }}>{varName(p.variety_id)}</td>
                    <td>{p.quantity} kg</td>
                    <td>NPR {p.price}</td>
                    <td>
                      <div className="tbl-actions">
                        <button className="btn" onClick={() => openView(p)} title="View"><i className="ti ti-eye"></i></button>
                        <button className="btn" onClick={() => openEdit(p)} title="Edit"><i className="ti ti-edit"></i></button>
                        <button className="btn btn-danger" onClick={() => remove(p.id)} title="Delete"><i className="ti ti-trash"></i></button>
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
      {(modal === 'add' || modal === 'edit') && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" style={{ maxWidth: 520 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <i className={`ti ${modal === 'edit' ? 'ti-edit' : 'ti-plus'}`}></i>
              {modal === 'edit' ? 'Edit Product' : 'Add Product'}
            </div>

            <div className="grid-2">
              <div className="field">
                <label className="lbl">Title *</label>
                <input className="inp" placeholder="Product name" value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })} autoFocus />
              </div>
              <div className="field">
                <label className="lbl">Variety</label>
                <select className="inp" value={form.variety_id}
                  onChange={(e) => setForm({ ...form, variety_id: e.target.value })}>
                  <option value="">— None —</option>
                  {varieties.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
                </select>
              </div>
              <div className="field">
                <label className="lbl">Price (NPR) *</label>
                <input className="inp" type="number" min="0" placeholder="0" value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })} />
              </div>
              <div className="field">
                <label className="lbl">Quantity (kg) *</label>
                <input className="inp" type="number" min="0" placeholder="0" value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
              </div>
            </div>

            <div className="field">
              <label className="lbl">Description</label>
              <textarea className="inp" rows={2} value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>

            <div className="field">
              <label className="lbl">Image</label>
              <input type="file" accept="image/*" className="inp"
                onChange={(e) => uploadImage(e.target.files[0])} />
              {uploading && <p style={{ fontSize: 12, color: 'var(--text3)', marginTop: 4 }}>Uploading…</p>}
              {form.image_url && !uploading && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={form.image_url} alt="preview"
                  style={{ marginTop: 8, height: 70, borderRadius: 6, objectFit: 'cover' }} />
              )}
            </div>

            <div className="modal-foot">
              <button className="btn" onClick={closeModal}>Cancel</button>
              <button className="btn btn-primary" onClick={save} disabled={uploading}>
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
            <div className="modal-head"><i className="ti ti-eye"></i> Product Details</div>
            {selected.image_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={selected.image_url} alt=""
                style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 8, marginBottom: 14 }}
                onError={(e) => { e.target.style.display = 'none'; }} />
            )}
            {[
              ['ID',          `#${selected.id}`],
              ['Title',       selected.title],
              ['Variety',     varName(selected.variety_id)],
              ['Price',       `NPR ${selected.price}`],
              ['Stock',       `${selected.quantity} kg`],
              ['Status',      selected.status],
              ['Description', selected.description || '—'],
              ['Created',     new Date(selected.created_at).toLocaleString()],
            ].map(([lbl, val]) => (
              <div className="field" key={lbl}>
                <span className="lbl">{lbl}</span>
                <p style={{ fontSize: 13, color: 'var(--text2)' }}>{val}</p>
              </div>
            ))}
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
