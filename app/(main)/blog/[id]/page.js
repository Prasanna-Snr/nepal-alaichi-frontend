import Link from 'next/link';

const API = process.env.NEXT_PUBLIC_API_URL;

async function getBlog(id) {
  const res = await fetch(`${API}/blogs/${id}`, { next: { revalidate: 0 } });
  return res.ok ? res.json() : null;
}

async function getAllBlogs() {
  const res = await fetch(`${API}/blogs`, { next: { revalidate: 0 } });
  return res.ok ? res.json() : [];
}

async function getCategories() {
  const res = await fetch(`${API}/blog-categories`, { next: { revalidate: 0 } });
  return res.ok ? res.json() : [];
}

export default async function BlogDetailPage({ params }) {
  const { id } = await params;
  const [post, allBlogs, categories] = await Promise.all([getBlog(id), getAllBlogs(), getCategories()]);

  if (!post) return <div style={{ padding: '80px 5%', textAlign: 'center' }}>Blog post not found.</div>;

  const catMap   = Object.fromEntries(categories.map((c) => [c.id, c.name]));
  const related  = allBlogs
    .filter((b) => b.id !== post.id && b.category_id === post.category_id)
    .slice(0, 6);
  const others   = related.length < 3
    ? [...related, ...allBlogs.filter((b) => b.id !== post.id && b.category_id !== post.category_id)]
        .slice(0, 6)
    : related;

  return (
    <div className="blog-detail-wrap">

      {/* MAIN CONTENT */}
      <article className="blog-detail-main">
        {post.image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.image_url} alt={post.title} className="blog-detail-hero" />
        )}
        <div className="blog-detail-meta">
          <span>{new Date(post.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </div>
        <h1 className="blog-detail-title">{post.title}</h1>
        <div className="blog-detail-body">
          {post.description.split('\n').map((para, i) => (
            para.trim() ? <p key={i}>{para}</p> : null
          ))}
        </div>
        <Link href="/blog" className="blog-detail-back">← Back to all articles</Link>
      </article>

      {/* SIDEBAR — related posts */}
      <aside className="blog-detail-sidebar">
        <h3 className="sidebar-title">Related Articles</h3>
        {others.length === 0 && <p style={{ fontSize: 13, color: '#888' }}>No related articles yet.</p>}
        {others.map((b) => (
          <Link href={`/blog/${b.id}`} key={b.id} className="related-card">
            {b.image_url
              ? <div className="related-img" style={{ backgroundImage: `url('${b.image_url}')` }} />
              : <div className="related-img related-img-placeholder" />
            }
            <div className="related-info">
              <p className="related-cat">{catMap[b.category_id] ?? ''}</p>
              <p className="related-title">{b.title}</p>
              <p className="related-date">
                {new Date(b.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </p>
            </div>
          </Link>
        ))}
      </aside>

    </div>
  );
}
