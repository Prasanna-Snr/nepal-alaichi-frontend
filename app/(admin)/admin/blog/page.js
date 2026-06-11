'use client';
import { adminFetch } from '../../adminFetch';
import { useState, useEffect } from 'react';
import CmsTopbar from '../../CmsTopbar';
import CmsToast from '../../CmsToast';

const API = process.env.NEXT_PUBLIC_API_URL;
const EMPTY = { title: '', category_id: '', paragraphs: [], image_url: '' };

export default function BlogCMSPage() {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState('');

  function showToast(msg) { setToast(msg); setTimeout(() => setToast(''), 2800); }

  useEffect(() => { loadPosts(); loadCategories(); }, []);

  function loadPosts() {
    fetch(`${API}/blogs`)
      .then((r) => r.ok ? r.json() : [])
      .then(setPosts)
      .catch(() => {});
  }

  function loadCategories() {
    fetch(`${API}/blog-categories`)
      .then((r) => r.ok ? r.json() : [])
      .then(setCategories)
      .catch(() => {});
  }

  async function addCategory() {
    if (!newCatName.trim()) return;
    const res = await adminFetch(`${API}/admin/blog-categories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newCatName.trim() }),
    });
    if (res.ok) { setNewCatName(''); loadCategories(); showToast('Category added'); }
    else showToast('Failed to add category');
  }

  async function deleteCategory(id) {
    if (!confirm('Delete this category?')) return;
    const res = await adminFetch(`${API}/admin/blog-categories/${id}`, { method: 'DELETE' });
    if (res.ok) { loadCategories(); showToast('Category deleted'); }
    else showToast('Delete failed');
  }
  async function handleImageUpload(file) {
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('image', file);
    try {
      const res = await adminFetch(`${API}/cms/upload-image`, { method: 'POST', body: fd });
      if (!res.ok) throw new Error();
      const { url } = await res.json();
      setForm((f) => ({ ...f, image_url: `${API}${url}` }));
    } catch {
      showToast('Image upload failed');
    } finally {
      setUploading(false);
    }
  }

  async function savePost() {
    if (!form.title || !form.category_id || form.paragraphs.length === 0) {
      showToast('Title, category and at least one paragraph required');
      return;
    }
    // join paragraphs with double newline for storage
    const description = form.paragraphs.join('\n\n');
    const method = editId ? 'PUT' : 'POST';
    const url = editId ? `${API}/blogs/${editId}` : `${API}/blogs`;
    const res = await adminFetch(url, {
      method,
      body: JSON.stringify({ title: form.title, category_id: Number(form.category_id), description, image_url: form.image_url || null }),
    });
    if (res.ok) {
      showToast(editId ? 'Post updated' : 'Post added');
      loadPosts();
      setShowForm(false);
      setForm(EMPTY);
      setEditId(null);
    } else {
      showToast('Save failed');
    }
  }

  async function deletePost(id) {
    if (!confirm('Delete this post?')) return;
    const res = await adminFetch(`${API}/blogs/${id}`, { method: 'DELETE' });
    if (res.ok) { loadPosts(); showToast('Post deleted'); }
    else showToast('Delete failed');
  }

  function openEdit(post) {
    // split stored description back into paragraphs array
    const paragraphs = (post.description || '').split('\n\n').filter((p) => p.trim());
    setForm({ title: post.title, category_id: post.category_id, paragraphs, image_url: post.image_url || '' });
    setEditId(post.id);
    setShowForm(true);
  }

  return (
    <>
      <CmsTopbar icon="ti-article" title="Blog Manager" badge="blogs" />

      <main className="admin-content">

        {/* CATEGORY MANAGER */}
        <div className="sec">
          <div className="sec-head"><i className="ti ti-tag"></i> Blog Categories</div>
          <div className="repeat-item">
            <input className="inp" placeholder="New category name" value={newCatName} onChange={(e) => setNewCatName(e.target.value)} />
            <button className="btn btn-primary" onClick={addCategory}><i className="ti ti-plus"></i> Add</button>
          </div>
          <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {categories.map((c) => (
              <span key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '4px 10px', borderRadius: 20, background: 'var(--bg2)', fontSize: 13 }}>
                {c.name}
                <button onClick={() => deleteCategory(c.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text3)', fontSize: 12, padding: 0, lineHeight: 1 }}>✕</button>
              </span>
            ))}
          </div>
        </div>

        {/* POST FORM */}
        {showForm && (
          <div className="sec">
            <div className="sec-head"><i className="ti ti-pencil"></i> {editId ? 'Edit Post' : 'New Post'}</div>

            <div className="field">
              <label className="lbl">Post Title</label>
              <input className="inp" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>

            <div className="field">
              <label className="lbl">Category</label>
              <select className="inp" value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
                <option value="">-- Select category --</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>

            <div className="field">
              <label className="lbl">Description</label>
              {(form.paragraphs || []).map((para, i) => (
                <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginBottom: 8 }}>
                  <textarea
                    className="inp"
                    rows={3}
                    style={{ flex: 1 }}
                    value={para}
                    placeholder={`Paragraph ${i + 1}`}
                    onChange={(e) => {
                      const paras = [...form.paragraphs];
                      paras[i] = e.target.value;
                      setForm({ ...form, paragraphs: paras });
                    }}
                  />
                  <button
                    className="btn btn-danger"
                    style={{ padding: '6px 9px', marginTop: 2 }}
                    onClick={() => setForm({ ...form, paragraphs: form.paragraphs.filter((_, j) => j !== i) })}
                  >
                    <i className="ti ti-x"></i>
                  </button>
                </div>
              ))}
              <button
                className="add-btn"
                onClick={() => setForm({ ...form, paragraphs: [...(form.paragraphs || []), ''] })}
              >
                <i className="ti ti-plus"></i> Add paragraph
              </button>
            </div>

            <div className="field">
              <label className="lbl">Image</label>
              <input type="file" accept="image/*" className="inp" onChange={(e) => handleImageUpload(e.target.files[0])} />
              {uploading && <p style={{ fontSize: 12, color: 'var(--text3)', marginTop: 4 }}>Uploading…</p>}
              {form.image_url && !uploading && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={form.image_url} alt="preview" style={{ marginTop: 8, height: 80, borderRadius: 6, objectFit: 'cover' }} />
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button className="btn" onClick={() => { setShowForm(false); setForm(EMPTY); setEditId(null); }}>Cancel</button>
              <button className="btn btn-primary" onClick={savePost} disabled={uploading}>Save Post</button>
            </div>
          </div>
        )}

        {!showForm && (
          <div style={{ marginBottom: 12 }}>
            <button className="btn" onClick={() => { setForm(EMPTY); setEditId(null); setShowForm(true); }}>
              <i className="ti ti-plus"></i> New Post
            </button>
          </div>
        )}

        {/* POST LIST */}
        <div className="sec">
          <div className="sec-head"><i className="ti ti-list"></i> Published Blog Posts</div>
          {posts.length === 0 && <p style={{ color: 'var(--text3)', fontSize: 13 }}>No posts yet.</p>}
          {posts.map((post) => {
            const catName = categories.find((c) => c.id === post.category_id)?.name ?? '';
            return (
              <div key={post.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, border: '0.5px solid var(--border)', borderRadius: 10, marginBottom: 10, background: 'var(--bg)' }}>
                {post.image_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={post.image_url} alt="" style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: 6, flexShrink: 0 }} onError={(e) => { e.target.style.display = 'none'; }} />
                )}
                <div style={{ flex: 1 }}>
                  <strong style={{ fontSize: 14 }}>{post.title}</strong>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>{catName}</div>
                  <p style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>{post.description}</p>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="btn" onClick={() => openEdit(post)}><i className="ti ti-edit"></i></button>
                  <button className="btn btn-danger" onClick={() => deletePost(post.id)}><i className="ti ti-trash"></i></button>
                </div>
              </div>
            );
          })}
        </div>
      </main>
      <CmsToast message={toast} />
    </>
  );
}
