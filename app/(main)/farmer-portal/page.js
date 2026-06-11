export const metadata = {
  title: 'Farmer Portal',
  description:
    'Nepali cardamom farmers: check daily market prices, learn farming techniques, and sell your harvest directly to the cooperative.',
};

const DEFAULT = {
  banner: {
    headline: 'Farmer Empowerment Hub',
    desc: 'Check daily market prices, learn modern farming methods, and sell your harvest directly to the cooperative.',
  },
  prices: {
    title: "Today's Local Market Prices",
    desc: "Example: If you have 100 KG of Jumbo Bold ready, check Birtamode's price before calling any local broker.",
    rows: [
      { market: 'Birtamode (Main Hub)', jumbo: 'NPR 1,250 / kg', standard: 'NPR 1,050 / kg', chhoti: 'NPR 850 / kg', trend: '▲ Rising' },
      { market: 'Ilam Bazaar', jumbo: 'NPR 1,220 / kg', standard: 'NPR 1,030 / kg', chhoti: 'NPR 840 / kg', trend: '▲ Rising' },
      { market: 'Taplejung', jumbo: 'NPR 1,200 / kg', standard: 'NPR 1,000 / kg', chhoti: 'NPR 820 / kg', trend: '▼ Slight Drop' },
    ],
  },
  guides: {
    title: 'Learn How to Grow & Prepare for Sale',
    desc: 'Simple day-to-day guides to protect your plants and get a higher price when you sell.',
    items: [
      { title: '🌱 Planting & Shade', body: 'Cardamom needs cool weather, moisture, and shade. Never plant in direct hot sunlight.', tip: 'Plant "Uttis" (Alder) trees nearby for perfect filtered shade.' },
      { title: '✂️ When to Harvest', body: 'Wait until pods turn dark brown or slightly black on the plant.', tip: 'Green pods shrink too much when dried — buyers pay less.' },
      { title: '🔥 Drying in the Bhatti', body: "Dry slowly over indirect heat so it doesn't smell like burnt wood.", tip: 'Use an "Improved Bhatti" — pipes carry smoke away. Keeps colour beautiful.' },
      { title: '🔪 Tail Cutting for Export', body: "International buyers don't want the long stem. Removing it upgrades your grade instantly.", tip: 'Clean round pods grade as "Jumbo Bold" and sell for much more.' },
    ],
  },
  sell: {
    headline: 'Sell Your Harvest to Us',
    desc: "Finished drying your cardamom? Fill this form and we'll call you to arrange a direct purchase.",
    btnText: 'Notify the Cooperative to Buy',
  },
};

async function getCmsData(pageKey, fallback) {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/cms/${pageKey}`, {
      next: { revalidate: 0 },
    });
    if (!res.ok) return fallback;
    const json = await res.json();
    return { ...fallback, ...json.content };
  } catch {
    return fallback;
  }
}

export default async function FarmerPortalPage() {
  const data = await getCmsData('cms_farmer_portal', DEFAULT);

  return (
    <>
      {/* --- PAGE BANNER --- */}
      <div className="page-banner">
        <h1>{data.banner.headline}</h1>
        <p>{data.banner.desc}</p>
      </div>

      <div className="content-area">

        {/* --- TODAY'S PRICES --- */}
        <h2 className="section-title">{data.prices.title}</h2>
        <p className="section-desc">{data.prices.desc}</p>

        <div className="table-wrap" style={{ marginBottom: '50px' }}>
          <table>
            <thead>
              <tr>
                <th>Market Hub</th>
                <th>Jumbo Bold (SD)</th>
                <th>Standard Medium</th>
                <th>Chhoti (Small)</th>
                <th>Trend</th>
              </tr>
            </thead>
            <tbody>
              {data.prices.rows.map((row, i) => (
                <tr key={i}>
                  <td><strong>{row.market}</strong></td>
                  <td>{row.jumbo}</td>
                  <td>{row.standard}</td>
                  <td>{row.chhoti}</td>
                  <td className={row.trend.includes('Rising') || row.trend.includes('▲') ? 'trend-up' : row.trend.includes('Drop') || row.trend.includes('▼') ? 'trend-down' : ''}>
                    {row.trend}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* --- FARMING GUIDES --- */}
        <h2 className="section-title">{data.guides.title}</h2>
        <p className="section-desc">{data.guides.desc}</p>

        <div className="grid-3" style={{ marginBottom: '40px' }}>
          {data.guides.items.map((g, i) => (
            <div className="guide-card" key={i}>
              <h3>{g.title}</h3>
              <p>{g.body}</p>
              <div className="example-box">
                <strong>Tip:</strong> {g.tip}
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* --- SELL YOUR HARVEST FORM --- */}
      <section className="sell-section">
        <div className="sell-box">
          <h3>{data.sell.headline}</h3>
          <p>{data.sell.desc}</p>

          <form action="#" method="POST">
            <div className="form-grid">
              <div className="form-group">
                <label>Your Full Name</label>
                <input type="text" placeholder="Ram Bahadur Rai" required />
              </div>
              <div className="form-group">
                <label>Phone Number</label>
                <input type="tel" placeholder="98XXXXXXXX" required />
              </div>
              <div className="form-group">
                <label>District / Village</label>
                <input type="text" placeholder="Taplejung, Phungling" required />
              </div>
              <div className="form-group">
                <label>What Grade Do You Have?</label>
                <select required defaultValue="">
                  <option value="" disabled>Select Grade...</option>
                  <option>Jumbo Bold (Tail Cut)</option>
                  <option>Standard Medium</option>
                  <option>Mixed (Unsorted)</option>
                </select>
              </div>
              <div className="form-group full">
                <label>Total Quantity Ready to Sell (KG)</label>
                <input type="number" placeholder="Example: 150" required />
              </div>
              <div className="form-group full">
                <button type="submit" className="btn-submit">{data.sell.btnText}</button>
              </div>
            </div>
          </form>
        </div>
      </section>
    </>
  );
}
