'use client';
import { useCMS } from '../../useCMS';
import CmsTopbar from '../../CmsTopbar';
import CmsToast from '../../CmsToast';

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

export default function HomeCMSPage() {
  const { data, setData, toast, showToast, save } = useCMS('cms_home', DEFAULT);

  // ── helpers ──
  function updTicker(i, k, v) {
    const t = [...data.tickerItems];
    t[i] = { ...t[i], [k]: v };
    setData({ ...data, tickerItems: t });
  }
  function addTicker() { setData({ ...data, tickerItems: [...data.tickerItems, { label: '', value: '', trend: 'stable' }] }); }
  function remTicker(i) { setData({ ...data, tickerItems: data.tickerItems.filter((_, j) => j !== i) }); }

  function updFeature(i, k, v) {
    const f = [...data.features]; f[i] = { ...f[i], [k]: v }; setData({ ...data, features: f });
  }

  function updWorkshop(i, k, v) {
    const w = [...data.workshops]; w[i] = { ...w[i], [k]: v }; setData({ ...data, workshops: w });
  }
  function addWorkshop() { setData({ ...data, workshops: [...data.workshops, { date: '', title: '', location: '' }] }); }
  function remWorkshop(i) { setData({ ...data, workshops: data.workshops.filter((_, j) => j !== i) }); }

  function updHero(k, v) { setData({ ...data, hero: { ...data.hero, [k]: v } }); }

  return (
    <>
      <CmsTopbar icon="ti-home" title="Home Page" badge="home" previewUrl="/" onSave={save} />

      <main className="admin-content">
        <div className="lang-tabs">
          <button className="lang-tab active">English</button>
          <button className="lang-tab" onClick={() => showToast('Nepali translation — coming soon')}>नेपाली</button>
        </div>

        {/* 1. PRICE TICKER */}
        <div className="sec">
          <div className="sec-head"><i className="ti ti-chart-line"></i> Live Price Ticker</div>
          {data.tickerItems.map((item, i) => (
            <div className="repeat-item" key={i}>
              <input className="inp" placeholder="Label" value={item.label} onChange={(e) => updTicker(i, 'label', e.target.value)} />
              <input className="inp" placeholder="Value" value={item.value} onChange={(e) => updTicker(i, 'value', e.target.value)} />
              <select className="inp" style={{ width: 110 }} value={item.trend} onChange={(e) => updTicker(i, 'trend', e.target.value)}>
                <option value="up">▲ (बढ्यो)</option>
                <option value="down">▼ (घट्यो)</option>
                <option value="stable">➖ (स्थिर)</option>
              </select>
              <button className="btn btn-danger" style={{ padding: '6px 9px' }} onClick={() => remTicker(i)}><i className="ti ti-x"></i></button>
            </div>
          ))}
          <button className="add-btn" onClick={addTicker}><i className="ti ti-plus"></i> Add ticker item</button>
        </div>

        {/* 2. SPLIT HERO */}
        <div className="sec">
          <div className="sec-head"><i className="ti ti-layout-2"></i> Split Hero (Buyer / Farmer)</div>
          <div className="grid-2">
            {[
              ['buyerHeadline','buyerDesc','buyerBtnText','buyerBtnLink','Buyer'],
              ['farmerHeadline','farmerDesc','farmerBtnText','farmerBtnLink','Farmer'],
            ].map(([hk,dk,btk,blk,label]) => (
              <div key={label}>
                {[
                  [hk, `${label} headline`],
                  [btk, 'Button text'],
                  [blk, 'Button link'],
                ].map(([k, lbl]) => (
                  <div className="field" key={k}>
                    <label className="lbl">{lbl}</label>
                    <input className="inp" value={data.hero[k]} onChange={(e) => updHero(k, e.target.value)} />
                  </div>
                ))}
                <div className="field">
                  <label className="lbl">{label} description</label>
                  <textarea className="inp" rows={2} value={data.hero[dk]} onChange={(e) => updHero(dk, e.target.value)} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. FEATURE CARDS */}
        <div className="sec">
          <div className="sec-head"><i className="ti ti-cards"></i> Feature Cards</div>
          {data.features.map((f, i) => (
            <div key={i} className="sec" style={{ border: '1px dashed var(--border)', marginBottom: 12 }}>
              <div className="grid-2">
                {[['title','Title'],['linkText','Link text'],['linkUrl','Link URL']].map(([k,lbl]) => (
                  <div className="field" key={k}>
                    <label className="lbl">{lbl}</label>
                    <input className="inp" value={f[k]} onChange={(e) => updFeature(i, k, e.target.value)} />
                  </div>
                ))}
              </div>
              <div className="field">
                <label className="lbl">Description</label>
                <textarea className="inp" rows={2} value={f.desc} onChange={(e) => updFeature(i, 'desc', e.target.value)} />
              </div>
            </div>
          ))}
        </div>

        {/* 4. INFO + WORKSHOPS */}
        <div className="sec">
          <div className="sec-head"><i className="ti ti-info-circle"></i> Supply Chain & Workshops</div>
          <div className="grid-2">
            <div>
              {[['infoLeftHeadline','Left headline']].map(([k,lbl]) => (
                <div className="field" key={k}>
                  <label className="lbl">{lbl}</label>
                  <input className="inp" value={data[k]} onChange={(e) => setData({ ...data, [k]: e.target.value })} />
                </div>
              ))}
              <div className="field">
                <label className="lbl">Supply Chain Image</label>
                <input type="file" accept="image/*" className="inp" onChange={async (e) => {
                  const file = e.target.files[0]; if (!file) return;
                  const fd = new FormData(); fd.append('image', file);
                  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/cms/upload-image`, { method: 'POST', body: fd });
                  if (res.ok) { const { url } = await res.json(); setData({ ...data, infoMapPlaceholder: `${process.env.NEXT_PUBLIC_API_URL}${url}` }); }
                }} />
                {data.infoMapPlaceholder?.startsWith('http') && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={data.infoMapPlaceholder} alt="preview" style={{ marginTop: 8, width: '100%', borderRadius: 6, objectFit: 'cover' }} />
                )}
              </div>
              <div className="field">
                <label className="lbl">Left description</label>
                <textarea className="inp" rows={3} value={data.infoLeftDesc} onChange={(e) => setData({ ...data, infoLeftDesc: e.target.value })} />
              </div>
            </div>
            <div>
              <div className="field">
                <label className="lbl">Workshops headline</label>
                <input className="inp" value={data.workshopsHeadline} onChange={(e) => setData({ ...data, workshopsHeadline: e.target.value })} />
              </div>
              {data.workshops.map((w, i) => (
                <div key={i} className="repeat-item" style={{ flexWrap: 'wrap' }}>
                  {[['date','Date'],['title','Title'],['location','Location']].map(([k,ph]) => (
                    <input key={k} className="inp" placeholder={ph} value={w[k]} onChange={(e) => updWorkshop(i, k, e.target.value)} />
                  ))}
                  <button className="btn btn-danger" style={{ padding: '6px 9px' }} onClick={() => remWorkshop(i)}><i className="ti ti-x"></i></button>
                </div>
              ))}
              <button className="add-btn" onClick={addWorkshop}><i className="ti ti-plus"></i> Add workshop</button>
            </div>
          </div>
        </div>

        {/* 5. BLOG SECTION */}
        <div className="sec">
          <div className="sec-head"><i className="ti ti-article"></i> Blog Section</div>
          <div className="field">
            <label className="lbl">Section headline</label>
            <input className="inp" value={data.blogSectionTitle} onChange={(e) => setData({ ...data, blogSectionTitle: e.target.value })} />
          </div>
          <p style={{ fontSize: 12, color: 'var(--text3)', marginTop: 4 }}>Blog cards are managed in the Blog CMS.</p>
        </div>
      </main>

      <CmsToast message={toast} />
    </>
  );
}
