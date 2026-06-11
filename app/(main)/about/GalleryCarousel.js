'use client';
import { useState, useEffect } from 'react';

export default function GalleryCarousel({ images }) {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (images.length <= 1) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % images.length), 3000);
    return () => clearInterval(t);
  }, [images.length]);

  if (!images.length) return null;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: 8, overflow: 'hidden' }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={idx}
        src={images[idx].url}
        alt={images[idx].caption || ''}
        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
      />
      {images[idx].caption && (
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(0,0,0,0.45)', color: '#fff', fontSize: 13, padding: '8px 12px' }}>
          {images[idx].caption}
        </div>
      )}
      {images.length > 1 && (
        <>
          <button onClick={() => setIdx((i) => (i - 1 + images.length) % images.length)} style={btn('left')}>‹</button>
          <button onClick={() => setIdx((i) => (i + 1) % images.length)} style={btn('right')}>›</button>
          <div style={{ position: 'absolute', bottom: 10, right: 12, display: 'flex', gap: 6 }}>
            {images.map((_, i) => (
              <span key={i} onClick={() => setIdx(i)} style={{ width: 8, height: 8, borderRadius: '50%', background: i === idx ? '#fff' : 'rgba(255,255,255,0.4)', cursor: 'pointer', display: 'inline-block' }} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

const btn = (side) => ({
  position: 'absolute', top: '50%', [side]: 10, transform: 'translateY(-50%)',
  background: 'rgba(0,0,0,0.4)', color: '#fff', border: 'none', borderRadius: '50%',
  width: 32, height: 32, fontSize: 20, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
});
