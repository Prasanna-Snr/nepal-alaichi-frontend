'use client';
import { useCMS } from '../../useCMS';
import CmsTopbar from '../../CmsTopbar';
import CmsToast from '../../CmsToast';

const DEFAULT = {
  banner: { headline: 'Farmer Empowerment Hub', desc: 'Check daily market prices, learn modern farming methods, and sell your harvest directly to the cooperative.' },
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
      { title: '🔥 Drying in the Bhatti', body: 'Dry slowly over indirect heat so it doesn\'t smell like burnt wood.', tip: 'Use an "Improved Bhatti" — pipes carry smoke away. Keeps colour beautiful.' },
      { title: '🔪 Tail Cutting for Export', body: 'International buyers don\'t want the long stem. Removing it upgrades your grade instantly.', tip: 'Clean round pods grade as "Jumbo Bold" and sell for much more.' },
    ],
  },
  sell: { headline: 'Sell Your Harvest to Us', desc: 'Finished drying your cardamom? Fill this form and we\'ll call you to arrange a direct purchase.', btnText: 'Notify the Cooperative to Buy' },
};

export default function FarmerPortalCMSPage() {
  const { data, setData, toast, save } = useCMS('cms_farmer_portal', DEFAULT);

  function updRow(i, k, v) {
    const rows = [...data.prices.rows]; rows[i] = { ...rows[i], [k]: v };
    setData({ ...data, prices: { ...data.prices, rows } });
  }
  function addRow() { setData({ ...data, prices: { ...data.prices, rows: [...data.prices.rows, { market: '', jumbo: '', standard: '', chhoti: '', trend: '' }] } }); }
  function remRow(i) { if (!confirm('Remove row?')) return; setData({ ...data, prices: { ...data.prices, rows: data.prices.rows.filter((_, j) => j !== i) } }); }

  function updGuide(i, k, v) {
    const items = [...data.guides.items]; items[i] = { ...items[i], [k]: v };
    setData({ ...data, guides: { ...data.guides, items } });
  }
  function addGuide() { setData({ ...data, guides: { ...data.guides, items: [...data.guides.items, { title: '', body: '', tip: '' }] } }); }
  function remGuide(i) { if (!confirm('Remove guide?')) return; setData({ ...data, guides: { ...data.guides, items: data.guides.items.filter((_, j) => j !== i) } }); }

  return (
    <>
      <CmsTopbar icon="ti-seeding" title="Farmer Portal Page" badge="farmer-portal" previewUrl="/farmer-portal" onSave={save} />

      <main className="admin-content">
        <div className="lang-tabs">
          <button className="lang-tab active">English</button>
          <button className="lang-tab">नेपाली</button>
        </div>

        {/* BANNER */}
        <div className="sec">
          <div className="sec-head"><i className="ti ti-photo"></i> Page Banner</div>
          {[['headline','Headline'],['desc','Description']].map(([k,lbl]) => (
            <div className="field" key={k}><label className="lbl">{lbl}</label>
              {k === 'desc'
                ? <textarea className="inp" rows={2} value={data.banner[k]} onChange={(e) => setData({ ...data, banner: { ...data.banner, [k]: e.target.value } })} />
                : <input className="inp" value={data.banner[k]} onChange={(e) => setData({ ...data, banner: { ...data.banner, [k]: e.target.value } })} />
              }
            </div>
          ))}
        </div>

        {/* PRICES TABLE */}
        <div className="sec">
          <div className="sec-head"><i className="ti ti-chart-bar"></i> Market Prices Table</div>
          {[['title','Section title'],['desc','Description']].map(([k,lbl]) => (
            <div className="field" key={k}><label className="lbl">{lbl}</label>
              {k === 'desc'
                ? <textarea className="inp" rows={2} value={data.prices[k]} onChange={(e) => setData({ ...data, prices: { ...data.prices, [k]: e.target.value } })} />
                : <input className="inp" value={data.prices[k]} onChange={(e) => setData({ ...data, prices: { ...data.prices, [k]: e.target.value } })} />
              }
            </div>
          ))}
          <div className="divider"></div>
          {data.prices.rows.map((row, i) => (
            <div key={i} className="repeat-item" style={{ flexWrap: 'wrap', gap: 6 }}>
              {[['market','Market hub'],['jumbo','Jumbo Bold'],['standard','Standard'],['chhoti','Chhoti'],['trend','Trend']].map(([k,ph]) => (
                <input key={k} className="inp" style={{ flex: 1, minWidth: 80 }} placeholder={ph} value={row[k]} onChange={(e) => updRow(i, k, e.target.value)} />
              ))}
              <button className="btn btn-danger" style={{ padding: '6px 9px' }} onClick={() => remRow(i)}><i className="ti ti-x"></i></button>
            </div>
          ))}
          <button className="add-btn" onClick={addRow}><i className="ti ti-plus"></i> Add price row</button>
        </div>

        {/* FARMING GUIDES */}
        <div className="sec">
          <div className="sec-head"><i className="ti ti-books"></i> Farming Guides</div>
          {[['title','Section title'],['desc','Description']].map(([k,lbl]) => (
            <div className="field" key={k}><label className="lbl">{lbl}</label>
              {k === 'desc'
                ? <textarea className="inp" rows={2} value={data.guides[k]} onChange={(e) => setData({ ...data, guides: { ...data.guides, [k]: e.target.value } })} />
                : <input className="inp" value={data.guides[k]} onChange={(e) => setData({ ...data, guides: { ...data.guides, [k]: e.target.value } })} />
              }
            </div>
          ))}
          <div className="divider"></div>
          {data.guides.items.map((g, i) => (
            <div key={i} className="sec" style={{ border: '1px dashed var(--border)', marginBottom: 12 }}>
              <div className="field"><label className="lbl">Card title</label>
                <input className="inp" value={g.title} onChange={(e) => updGuide(i, 'title', e.target.value)} />
              </div>
              {[['body','Card body'],['tip','Tip / example']].map(([k,lbl]) => (
                <div className="field" key={k}><label className="lbl">{lbl}</label>
                  <textarea className="inp" rows={2} value={g[k]} onChange={(e) => updGuide(i, k, e.target.value)} />
                </div>
              ))}
              <div style={{ textAlign: 'right' }}>
                <button className="btn btn-danger" onClick={() => remGuide(i)}><i className="ti ti-trash"></i> Remove</button>
              </div>
            </div>
          ))}
          <button className="add-btn" onClick={addGuide}><i className="ti ti-plus"></i> Add guide card</button>
        </div>

        {/* SELL YOUR HARVEST */}
        <div className="sec">
          <div className="sec-head"><i className="ti ti-truck-delivery"></i> Sell Your Harvest CTA</div>
          {[['headline','Headline'],['desc','Description'],['btnText','Button text']].map(([k,lbl]) => (
            <div className="field" key={k}><label className="lbl">{lbl}</label>
              {k === 'desc'
                ? <textarea className="inp" rows={2} value={data.sell[k]} onChange={(e) => setData({ ...data, sell: { ...data.sell, [k]: e.target.value } })} />
                : <input className="inp" value={data.sell[k]} onChange={(e) => setData({ ...data, sell: { ...data.sell, [k]: e.target.value } })} />
              }
            </div>
          ))}
        </div>
      </main>
      <CmsToast message={toast} />
    </>
  );
}
