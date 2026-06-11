import Link from 'next/link';

export const metadata = {
  title: 'Home — Premium Himalayan Black Cardamom',
  description:
    'Alaichi Nepal — directly sourced black cardamom from Eastern Nepal. Live prices, buyer portal, and farmer empowerment tools.',
};

// default data used when no CMS content is saved yet
const DEFAULT = {
  tickerItems: [
    { label: 'Jumbo Bold (SD)', value: 'NPR 1,250 ▲', trend: 'up' },
    { label: 'Standard', value: 'NPR 1,180 ▼', trend: 'down' },
    { label: 'Grade D', value: 'NPR 1,050 ▲', trend: 'up' },
    { label: 'Chhoti', value: 'NPR 850 (Stable)', trend: 'stable' },
  ],
  hero: {
    buyerHeadline: 'PREMIUM HIMALAYAN<br>BLACK CARDAMOM',
    buyerDesc: 'Directly sourced from the hills of Eastern Nepal. Lab-certified and ready for global export.',
    buyerBtnText: 'Buy Direct From Nepal',
    buyerBtnLink: '/buyer-portal',
    farmerHeadline: 'EMPOWERING<br>NEPALI FARMERS',
    farmerDesc: 'Check daily prices, learn modern farming techniques, and get better income for your harvest.',
    farmerBtnText: 'Join The Cooperative',
    farmerBtnLink: '/farmer-portal',
  },
  features: [
    { icon: '🌱', title: 'Cultivation & Disease', desc: 'Step-by-step guides to protect your plants from Chirkey/Furkey viral infections and boost yield.', linkText: 'Learn Crop Management →', linkUrl: '/our-alaichi' },
    { icon: '📊', title: 'Quality & Grades', desc: 'Understand export grades — Jumbo Bold (SD), Standard, and Chhoti — and what buyers look for.', linkText: 'Explore Export Grades →', linkUrl: '/our-alaichi' },
    { icon: '🔥', title: 'Clean Smoke Processing', desc: 'Learn how to use an Improved Bhatti for drying cardamom without the bitter burnt smell.', linkText: 'Read Curing Guides →', linkUrl: '/farmer-portal' },
  ],
  infoLeftHeadline: 'Our Supply Chain Journey',
  infoLeftDesc: 'We track cardamom from mountain harvests in Taplejung and Ilam, through testing centers, straight to global ports.',
  infoMapPlaceholder: '[ Interactive Supply Chain Map ]',
  workshopsHeadline: 'Upcoming Workshops',
  workshops: [
    { date: 'Jan 24', title: 'Modern Drying Bhatti', location: 'Ilam Hub' },
    { date: 'Feb 11', title: 'Export Negotiation Training', location: 'Birtamode' },
    { date: 'Feb 28', title: 'Organic Bio-Pesticide Class', location: 'Taplejung' },
  ],
  blogSectionTitle: 'अलैंची ज्ञान केन्द्र र समाचार',
};

const DEFAULT_BLOGS = [];

// fetch CMS content from backend, merge with fallback so missing keys never crash
async function getCmsData(pageKey, fallback) {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/cms/${pageKey}`, {
      next: { revalidate: 0 },
    });
    if (!res.ok) return fallback;
    const json = await res.json();
    // shallow merge: saved content overrides fallback keys, but missing keys stay from fallback
    return { ...fallback, ...json.content };
  } catch {
    return fallback;
  }
}

export default async function HomePage() {
  const data = await getCmsData('cms_home', DEFAULT);
  const [blogs, categories] = await Promise.all([
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/blogs`, { next: { revalidate: 0 } }).then((r) => r.ok ? r.json() : []).catch(() => []),
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/blog-categories`, { next: { revalidate: 0 } }).then((r) => r.ok ? r.json() : []).catch(() => []),
  ]);
  const catMap = Object.fromEntries(categories.map((c) => [c.id, c.name]));

  return (
    <>
      {/* --- LIVE PRICE TICKER --- */}
      <div className="ticker-bar">
        <span>LIVE PRICES (NPR/KG):</span>
        {data.tickerItems.map((item, i) => (
          <span key={i}>
            {item.label}:{' '}
            <b className={item.trend === 'up' ? 'price-up' : item.trend === 'down' ? 'price-down' : ''}>
              {item.value}
            </b>
          </span>
        ))}
      </div>

      {/* --- SPLIT HERO SECTION --- */}
      <div className="hero-split">
        <div className="hero-side buyer-side">
          <h1 dangerouslySetInnerHTML={{ __html: data.hero.buyerHeadline }} />
          <p>{data.hero.buyerDesc}</p>
          <Link href={data.hero.buyerBtnLink} className="hero-btn">{data.hero.buyerBtnText}</Link>
        </div>
        <div className="hero-side farmer-side">
          <h1 dangerouslySetInnerHTML={{ __html: data.hero.farmerHeadline }} />
          <p>{data.hero.farmerDesc}</p>
          <Link href={data.hero.farmerBtnLink} className="hero-btn">{data.hero.farmerBtnText}</Link>
        </div>
      </div>

      {/* --- 3-COLUMN FEATURE CARDS --- */}
      <section style={{ padding: '60px 5%' }}>
        <div className="grid-3">
          {data.features.map((f, i) => (
            <div className="card" key={i}>
              <div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
              <Link href={f.linkUrl} className="card-link">{f.linkText}</Link>
            </div>
          ))}
        </div>
      </section>

      {/* --- INFO GRID: MAP + WORKSHOPS --- */}
      <section className="info-section">
        <div className="info-grid">
          <div>
            <h3>{data.infoLeftHeadline}</h3>
            <p>{data.infoLeftDesc}</p>
            <div className="placeholder-box" style={{ padding: data.infoMapPlaceholder?.startsWith('http') ? 0 : undefined, overflow: 'hidden' }}>
              {data.infoMapPlaceholder?.startsWith('http')
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={data.infoMapPlaceholder} alt="Supply chain" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                : data.infoMapPlaceholder
              }
            </div>
          </div>
          <div>
            <h3>{data.workshopsHeadline}</h3>
            <ul className="workshop-list">
              {data.workshops.map((w, i) => (
                <li key={i} className="workshop-item">
                  <strong>{w.date}:</strong> {w.title} — <i>{w.location}</i>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* --- BLOG / KNOWLEDGE HUB SECTION --- */}
      <section className="blog-section">
        <h2 className="section-title">{data.blogSectionTitle}</h2>
        <div className="blog-grid">
          {blogs.map((post) => (
            <div className="blog-card" key={post.id}>
              {post.image_url && (
                <div className="blog-img" style={{ backgroundImage: `url('${post.image_url}')` }} />
              )}
              <div className="blog-content">
                <div className="blog-meta">{catMap[post.category_id] ?? ''}</div>
                <h3 className="blog-title">{post.title}</h3>
                <p className="blog-desc" style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{post.description}</p>
                <a href="#" className="blog-link">पूरा लेख पढ्नुहोस् →</a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
