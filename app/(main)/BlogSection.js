'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';

const DESKTOP_LIMIT = 4;
const MOBILE_LIMIT  = 4;

export default function BlogSection({ blogs, catMap }) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    setIsMobile(mq.matches);
    const handler = (e) => setIsMobile(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const limit   = isMobile ? MOBILE_LIMIT : DESKTOP_LIMIT;
  const visible = blogs.slice(0, limit);
  const hasMore = blogs.length > limit;

  return (
    <>
      <div className="blog-grid">
        {visible.map((post) => (
          <Link href={`/blog/${post.id}`} key={post.id} className="blog-card" style={{ textDecoration: 'none', color: 'inherit' }}>
            {post.image_url && (
              <div className="blog-img" style={{ backgroundImage: `url('${post.image_url}')` }} />
            )}
            <div className="blog-content">
              <div className="blog-meta">{catMap[post.category_id] ?? ''}</div>
              <h3 className="blog-title">{post.title}</h3>
              <p className="blog-desc">{post.description}</p>
            </div>
          </Link>
        ))}
      </div>

      {hasMore && (
        <div style={{ textAlign: 'center', marginTop: 28 }}>
          <Link href="/blog" className="btn-read-more">Read More Articles →</Link>
        </div>
      )}
    </>
  );
}
