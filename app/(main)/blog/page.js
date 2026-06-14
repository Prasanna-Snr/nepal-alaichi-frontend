'use client';
import { useState, useEffect } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL;

export default function BlogPage() {
  const [posts,      setPosts]      = useState([]);
  const [categories, setCategories] = useState([]);
  const [catFilter,  setCatFilter]  = useState('');
  const [sortOrder,  setSortOrder]  = useState('newest');

  useEffect(() => {
    Promise.all([
      fetch(`${API}/blogs`).then((r) => r.ok ? r.json() : []),
      fetch(`${API}/blog-categories`).then((r) => r.ok ? r.json() : []),
    ]).then(([b, c]) => { setPosts(b); setCategories(c); });
  }, []);

  const catMap = Object.fromEntries(categories.map((c) => [c.id, c.name]));

  const filtered = posts
    .filter((p) => catFilter ? p.category_id === Number(catFilter) : true)
    .sort((a, b) => sortOrder === 'newest'
      ? new Date(b.created_at) - new Date(a.created_at)
      : new Date(a.created_at) - new Date(b.created_at)
    );

  return (
    <>
      <div className="page-banner">
        <h1>Blog & News</h1>
        <p>Latest articles, farming guides, and market updates from Alaichi Nepal.</p>
      </div>

      <div className="blog-page-wrap">
        {/* Filters */}
        <div className="blog-filters">
          <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#888', padding: '40px 0' }}>No articles found.</p>
        ) : (
          <div className="blog-grid">
            {filtered.map((post) => (
              <a href={`/blog/${post.id}`} className="blog-card" key={post.id} style={{ textDecoration: 'none', color: 'inherit' }}>
                {post.image_url && (
                  <div className="blog-img" style={{ backgroundImage: `url('${post.image_url}')` }} />
                )}
                <div className="blog-content">
                  <div className="blog-meta">
                    {catMap[post.category_id] ?? ''}
                    <span style={{ marginLeft: 8, opacity: 0.6 }}>
                      {new Date(post.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                  <h3 className="blog-title">{post.title}</h3>
                  <p className="blog-desc">{post.description}</p>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
