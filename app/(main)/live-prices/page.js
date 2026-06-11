export const metadata = {
  title: 'Live Prices',
  description:
    'Real-time black cardamom wholesale prices from Nepal. Daily market rates from Birtamode, Ilam, Taplejung, and Sankhuwasabha.',
};

const DEFAULT = {
  banner: {
    headline: 'Real-Time Cardamom Price Board',
    desc: 'Daily wholesale market rates across all major Nepal trading hubs. Trade with absolute confidence.',
  },
  table: {
    heading: "Today's Wholesale Rates per KG",
    updateNote: 'Last updated: June 2026 | Source: Federation of Cardamom Entrepreneurs of Nepal',
    rows: [
      { hub: 'Birtamode (Main Hub)', jumbo: 'NPR 1,250', standard: 'NPR 1,050', chhoti: 'NPR 850', change: '+ NPR 20', trend: 'up' },
      { hub: 'Ilam Bazaar', jumbo: 'NPR 1,220', standard: 'NPR 1,030', chhoti: 'NPR 840', change: '+ NPR 15', trend: 'up' },
      { hub: 'Taplejung Bazaar', jumbo: 'NPR 1,200', standard: 'NPR 1,000', chhoti: 'NPR 820', change: '- NPR 10', trend: 'down' },
      { hub: 'Sankhuwasabha', jumbo: 'NPR 1,210', standard: 'NPR 1,010', chhoti: 'NPR 830', change: '0 Stable', trend: 'stable' },
    ],
  },
  explainer: {
    headline: 'Why do Alaichi prices change every day?',
    body: 'Prices are not fixed. They shift based on how much crop is available in our mountain villages and how much international buyers (from India, UAE, Europe) need at that time.',
    farmerTip: 'If Birtamode prices are rising rapidly, buyers are desperate for stock. Use this to negotiate a better deal instead of accepting a low offer.',
    buyerTip: 'Tracking local rates tells you the raw farm-gate cost. This helps you verify if your export partner is charging a fair CIF/FOB quote.',
  },
  sidebar: {
    summaryHeadline: 'Market Summary This Week',
    summaryText: 'The market is showing strong positive signs. Demand from overseas spice blenders has increased, pushing Jumbo Bold rates steadily upward.',
    proTip: 'Post-harvest months (Oct–Jan) usually bring higher supply, which can temporarily lower prices. Plan your sales accordingly!',
    historyHeadline: 'Last 4 Weeks — Jumbo Bold Average',
    history: [
      { label: 'Week 4 (Current)', price: 'NPR 1,250 / kg', trend: 'up' },
      { label: 'Week 3', price: 'NPR 1,230 / kg', trend: 'stable' },
      { label: 'Week 2', price: 'NPR 1,210 / kg', trend: 'stable' },
      { label: 'Week 1', price: 'NPR 1,190 / kg', trend: 'down' },
    ],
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

export default async function LivePricesPage() {
  const data = await getCmsData('cms_live_prices', DEFAULT);

  return (
    <>
      {/* --- PAGE BANNER --- */}
      <div className="page-banner">
        <h1>{data.banner.headline}</h1>
        <p>{data.banner.desc}</p>
      </div>

      <div className="main-layout">

        {/* LEFT: Price table + explanation */}
        <div>
          <h2 className="content-heading">{data.table.heading}</h2>
          <span className="update-note">{data.table.updateNote}</span>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Trading Hub</th>
                  <th>Jumbo Bold (SD)</th>
                  <th>Standard Medium</th>
                  <th>Chhoti (Small)</th>
                  <th>Daily Change</th>
                </tr>
              </thead>
              <tbody>
                {data.table.rows.map((row, i) => (
                  <tr key={i}>
                    <td><b>{row.hub}</b></td>
                    <td>{row.jumbo}</td>
                    <td>{row.standard}</td>
                    <td>{row.chhoti}</td>
                    <td className={row.trend === 'up' ? 'price-up' : row.trend === 'down' ? 'price-down' : ''}>
                      {row.change}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="info-card">
            <h3>{data.explainer.headline}</h3>
            <p>{data.explainer.body}</p>
            <div className="use-case">
              <strong>For Farmers:</strong> {data.explainer.farmerTip}
            </div>
            <div className="use-case" style={{ borderColor: 'var(--secondary)' }}>
              <strong>For International Buyers:</strong> {data.explainer.buyerTip}
            </div>
          </div>
        </div>

        {/* RIGHT: Sidebar */}
        <div>
          <div className="sidebar-block">
            <h3>{data.sidebar.summaryHeadline}</h3>
            <p>{data.sidebar.summaryText}</p>
            <div className="pro-tip">
              <strong>Pro Tip:</strong> {data.sidebar.proTip}
            </div>
          </div>

          <div className="sidebar-block">
            <h3>{data.sidebar.historyHeadline}</h3>
            <ul className="history-list">
              {data.sidebar.history.map((h, i) => (
                <li key={i} className="history-item">
                  <span className="history-date">{h.label}</span>
                  <span className={h.trend === 'up' ? 'price-up' : h.trend === 'down' ? 'price-down' : ''}>
                    {h.price}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

      </div>
    </>
  );
}
