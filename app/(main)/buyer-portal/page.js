import BuyerRFQForm from './BuyerRFQForm';

export const metadata = {
  title: 'Buyer Portal',
  description: 'Source premium, lab-certified black cardamom directly from Nepal.',
};

const API = process.env.NEXT_PUBLIC_API_URL;

async function getCms() {
  try {
    const res = await fetch(`${API}/cms/cms_buyer_portal`, { next: { revalidate: 0 } });
    if (!res.ok) return null;
    return (await res.json()).content;
  } catch { return null; }
}

export default async function BuyerPortalPage() {
  const cms = await getCms();

  const banner = cms?.banner ?? {
    headline: 'Global Importer Gateway',
    desc: "Bypass middlemen. Source premium, lab-certified black cardamom directly from Nepal's mountain cooperatives.",
  };

  const benefits = cms?.benefits ?? {
    title: 'Why Source Directly With Us?',
    items: [
      { title: 'Direct Farm-Gate Pricing',  desc: 'No broker layers. Competitive bulk pricing.' },
      { title: 'Guaranteed Compliance',     desc: 'Phytosanitary certificate, Certificate of Origin, full lab testing.' },
      { title: 'Custom Export Packaging',   desc: '25 KG and 50 KG jute bags with moisture-proof liners.' },
    ],
  };

  return (
    <>
      {/* BANNER */}
      <div className="page-banner">
        <h1>{banner.headline}</h1>
        <p>{banner.desc}</p>
      </div>

      {/* WHY US */}
      <section className="benefits-section">
        <h2 className="section-title">{benefits.title}</h2>
        <div className="grid-3">
          {benefits.items.map((b, i) => (
            <div className="benefit-card" key={i}>
              <h3>{String(b.title ?? '')}</h3>
              <p>{String(b.desc ?? '')}</p>
            </div>
          ))}
        </div>
      </section>

      {/* RFQ FORM — client component */}
      <BuyerRFQForm />
    </>
  );
}
