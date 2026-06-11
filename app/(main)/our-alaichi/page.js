import Link from 'next/link';

export const metadata = {
  title: 'Our Alaichi',
  description: 'Explore Alaichi Nepal cardamom varieties, export grades, retail packages, and crop disease guides for Nepali farmers.',
};

const DEFAULT_HERO = {
  headline: 'Our Cardamom Varieties & Grades',
  subtext: 'Export grade standards, local retail shop, and crop health guides.',
};

async function getCmsHero() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/cms/cms_our_alaichi`, { next: { revalidate: 0 } });
    if (!res.ok) return DEFAULT_HERO;
    const json = await res.json();
    return { ...DEFAULT_HERO, ...json.content?.hero };
  } catch { return DEFAULT_HERO; }
}

export default async function OurAlaichiPage() {
  const [hero, products] = await Promise.all([
    getCmsHero(),
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/products`, { next: { revalidate: 0 } })
      .then((r) => r.ok ? r.json() : []).catch(() => []),
  ]);

  return (
    <>
      <div className="page-banner">
        <h1>{hero.headline}</h1>
        <p>{hero.subtext}</p>
      </div>

      <div className="content-area">
        <div className="grid-5">
          {products.length === 0 && <p style={{ color: 'var(--text3)', fontSize: 14 }}>No products available yet.</p>}
          {products.map((p) => (
            <Link key={p.id} href={`/our-alaichi/${p.id}`} className="product-card" style={{ textDecoration: 'none', display: 'block' }}>
              {p.image_url
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={p.image_url} alt={p.title} className="product-img" style={{ objectFit: 'cover', width: '100%' }} />
                : <div className="product-img" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text3)', fontSize: 12 }}>No image</div>
              }
              <div className="product-title">{p.title}</div>
              {p.description && <div style={{ fontSize: 12, color: 'var(--text2)', padding: '0 10px', textAlign: 'left', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{p.description}</div>}
              <div className="product-price">NPR {p.price}</div>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
