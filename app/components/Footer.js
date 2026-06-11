import Link from 'next/link';

async function getContact() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/cms/cms_contact`, {
      next: { revalidate: 0 },
    });
    if (!res.ok) return null;
    return (await res.json()).content;
  } catch {
    return null;
  }
}

export default async function Footer() {
  const contact = await getContact();

  return (
    <footer>
      <div className="footer-grid">
        <div>
          <h4>Alaichi Nepal Portal</h4>
          <p style={{ fontSize: '13px', opacity: 0.8 }}>
            Connecting Himalayan growers to global spice importers.
          </p>
        </div>

        <div>
          <h4>For Importers</h4>
          <ul>
            <li><Link href="/buyer-portal">Request B2B Sample</Link></li>
            <li><Link href="/our-alaichi">Lab Certifications</Link></li>
            <li><Link href="/live-prices">Export Pricing</Link></li>
          </ul>
        </div>

        <div>
          <h4>For Farmers</h4>
          <ul>
            <li><Link href="/live-prices">Daily Market Prices</Link></li>
            <li><Link href="/our-alaichi">Disease Identification</Link></li>
            <li><Link href="/farmer-portal">Sell Your Harvest</Link></li>
          </ul>
        </div>

        {contact && (
          <div>
            <h4>Contact Us</h4>
            <div style={{ fontSize: '13px', opacity: 0.85, lineHeight: '1.8' }}>
              {contact.phones?.map((p, i) => (
                <div key={i}>📞 {p.label && <strong>{p.label}:</strong>} {p.number}</div>
              ))}
              {contact.emails?.map((e, i) => (
                <div key={i}>✉️ {e.label && <strong>{e.label}:</strong>} {e.address}</div>
              ))}
              {contact.offices?.map((o, i) => (
                <div key={i}>📍 {o.name && <strong>{o.name}:</strong>} {o.address}</div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="footer-bottom">
        <p>&copy; 2026 Alaichi Nepal Cooperative Alliance. All Rights Reserved.</p>
      </div>
    </footer>
  );
}
