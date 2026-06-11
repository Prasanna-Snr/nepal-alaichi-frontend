import GalleryCarousel from './GalleryCarousel';

export const metadata = {
  title: 'About Us',
  description:
    'Learn the story behind Alaichi Nepal — how we connect Himalayan black cardamom farmers directly to global markets and eliminate unfair middlemen.',
};

const DEFAULT = {
  banner: { headline: '', subtext: '' },
  story: { headline: '', paragraphs: [] },
  gallery: [],
  visionHeadline: '',
  buyerCard: { headline: '', desc: '', points: [] },
  farmerCard: { headline: '', desc: '', points: [] },
  teamHeadline: '',
  team: [],
};

async function getCmsData() {
  try {
    const res = await fetch(`${process.env.API_URL}/cms/cms_about`, { next: { revalidate: 30 } });
    if (!res.ok) return DEFAULT;
    const json = await res.json();
    return json.content;
  } catch {
    return DEFAULT;
  }
}

export default async function AboutPage() {
  const d = await getCmsData();

  return (
    <>
      {/* BANNER */}
      <div className="page-banner">
        <h1>{d.banner.headline}</h1>
        <p>{d.banner.subtext}</p>
      </div>

      {/* STORY */}
      <section className="about-section">
        <div className="grid-2">
          <div className="about-text">
            <h2>{d.story.headline}</h2>
            {(d.story.paragraphs || []).map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
          <div className="visual-box">
            {d.gallery && d.gallery.length > 0
              ? <GalleryCarousel images={d.gallery} />
              : <span style={{ color: 'var(--text3)', fontSize: 13 }}>No gallery images yet.</span>
            }
          </div>
        </div>
      </section>

      {/* DUAL VISION */}
      <section className="values-section">
        <h2>{d.visionHeadline}</h2>
        <div className="grid-2">
          {[['buyerCard', ''], ['farmerCard', 'green']].map(([card, cls]) => (
            <div key={card} className={`value-card ${cls}`.trim()}>
              <h3>{d[card].headline}</h3>
              <p>{d[card].desc}</p>
              <ul>{d[card].points.map((pt, i) => <li key={i}>{pt}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      {/* TEAM */}
      <section className="about-section">
        <h2 style={{ textAlign: 'center', marginBottom: 32 }}>{d.teamHeadline}</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, justifyContent: 'center' }}>
          {d.team.map((m, i) => (
            <div key={i} className="card" style={{ width: 240, textAlign: 'center', padding: 24, flexShrink: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
                {m.image_url
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={m.image_url} alt={m.name} style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover' }} />
                  : <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--bg2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>👤</div>
                }
              </div>
              <h3 style={{ margin: '0 0 4px' }}>{m.name}</h3>
              <div style={{ fontSize: 13, color: 'var(--secondary)', marginBottom: 8 }}>{m.role}</div>
              <p style={{ fontSize: 13, color: 'var(--text2)' }}>{m.bio}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
