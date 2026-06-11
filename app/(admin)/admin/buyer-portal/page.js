'use client';
import { useCMS } from '../../useCMS';
import CmsTopbar from '../../CmsTopbar';
import CmsToast from '../../CmsToast';

const DEFAULT = {
  banner:   { headline: '', desc: '' },
  benefits: { title: '', items: [] },
  rfq:      {
    headline: '', desc: '',
    labels: { name: '', company: '', email: '', country: '', grade: '', quantity: '', additional: '' },
    btnText: '',
    gradeOptions: [],
  },
};

export default function BuyerPortalCMSPage() {
  const { data, setData, toast, save } = useCMS('cms_buyer_portal', DEFAULT);

  function updBenefit(i, k, v) {
    const items = [...data.benefits.items];
    items[i] = { ...items[i], [k]: v };
    setData({ ...data, benefits: { ...data.benefits, items } });
  }
  function addBenefit()  { setData({ ...data, benefits: { ...data.benefits, items: [...data.benefits.items, { title: '', desc: '' }] } }); }
  function remBenefit(i) {
    if (!confirm('Remove?')) return;
    setData({ ...data, benefits: { ...data.benefits, items: data.benefits.items.filter((_, j) => j !== i) } });
  }

  return (
    <>
      <CmsTopbar icon="ti-building-store" title="Buyer Portal Page" badge="buyer-portal" previewUrl="/buyer-portal" onSave={save} />

      <main className="admin-content">

        {/* BANNER */}
        <div className="sec">
          <div className="sec-head">Page Banner</div>
          {[['headline','Headline'], ['desc','Subtext']].map(([k, lbl]) => (
            <div className="field" key={k}>
              <label className="lbl">{lbl}</label>
              {k === 'desc'
                ? <textarea className="inp" rows={2} value={data.banner[k]} onChange={(e) => setData({ ...data, banner: { ...data.banner, [k]: e.target.value } })} />
                : <input className="inp" value={data.banner[k]} onChange={(e) => setData({ ...data, banner: { ...data.banner, [k]: e.target.value } })} />
              }
            </div>
          ))}
        </div>

        {/* BENEFITS */}
        <div className="sec">
          <div className="sec-head">Why Source With Us?</div>
          <div className="field">
            <label className="lbl">Section title</label>
            <input className="inp" value={data.benefits.title}
              onChange={(e) => setData({ ...data, benefits: { ...data.benefits, title: e.target.value } })} />
          </div>
          <div className="divider"></div>
          {data.benefits.items.map((b, i) => (
            <div key={i} className="sec" style={{ border: '1px dashed var(--border)', marginBottom: 12 }}>
              <div className="field">
                <label className="lbl">Title</label>
                <input className="inp" value={b.title} onChange={(e) => updBenefit(i, 'title', e.target.value)} />
              </div>
              <div className="field">
                <label className="lbl">Description</label>
                <textarea className="inp" rows={2} value={b.desc} onChange={(e) => updBenefit(i, 'desc', e.target.value)} />
              </div>
              <div style={{ textAlign: 'right' }}>
                <button className="btn btn-danger" onClick={() => remBenefit(i)}><i className="ti ti-trash"></i> Remove</button>
              </div>
            </div>
          ))}
          <button className="add-btn" onClick={addBenefit}><i className="ti ti-plus"></i> Add benefit</button>
        </div>

        {/* RFQ */}
        <div className="sec">
          <div className="sec-head">RFQ Block</div>
          {[['headline','Headline'], ['desc','Description']].map(([k, lbl]) => (
            <div className="field" key={k}>
              <label className="lbl">{lbl}</label>
              {k === 'desc'
                ? <textarea className="inp" rows={2} value={data.rfq[k]} onChange={(e) => setData({ ...data, rfq: { ...data.rfq, [k]: e.target.value } })} />
                : <input className="inp" value={data.rfq[k]} onChange={(e) => setData({ ...data, rfq: { ...data.rfq, [k]: e.target.value } })} />
              }
            </div>
          ))}
          <div className="divider"></div>
          <div className="grid-2">
            {Object.entries(data.rfq.labels).map(([k, val]) => (
              <div className="field" key={k}>
                <label className="lbl">{k} label</label>
                <input className="inp" value={val}
                  onChange={(e) => setData({ ...data, rfq: { ...data.rfq, labels: { ...data.rfq.labels, [k]: e.target.value } } })} />
              </div>
            ))}
            <div className="field">
              <label className="lbl">Submit button text</label>
              <input className="inp" value={data.rfq.btnText}
                onChange={(e) => setData({ ...data, rfq: { ...data.rfq, btnText: e.target.value } })} />
            </div>
            <div className="field">
              <label className="lbl">Grade options (one per line)</label>
              <textarea className="inp" rows={4} value={data.rfq.gradeOptions.join('\n')}
                onChange={(e) => setData({ ...data, rfq: { ...data.rfq, gradeOptions: e.target.value.split('\n').filter((s) => s.trim()) } })} />
            </div>
          </div>
        </div>

      </main>
      <CmsToast message={toast} />
    </>
  );
}
