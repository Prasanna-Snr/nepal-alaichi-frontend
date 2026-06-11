'use client';
import { useCMS } from '../../useCMS';
import CmsTopbar from '../../CmsTopbar';
import CmsToast from '../../CmsToast';

const DEFAULT = {
  hero: {
    headline: 'Know Our Cardamom — The Himalayan Spice',
    subtext: "Explore varieties, export standards, and traditional cultivation practices of Nepal's most valuable cash crop.",
  },
};

export default function OurAlaichiCMSPage() {
  const { data, setData, toast, save } = useCMS('cms_our_alaichi', DEFAULT);

  return (
    <>
      <CmsTopbar icon="ti-plant" title="Our Cardamom Page" badge="our-alaichi" previewUrl="/our-alaichi" onSave={save} />

      <main className="admin-content">
        <div className="sec">
          <div className="sec-head"><i className="ti ti-photo"></i> Page Hero</div>
          {[['headline', 'Headline'], ['subtext', 'Subtext']].map(([k, lbl]) => (
            <div className="field" key={k}>
              <label className="lbl">{lbl}</label>
              {k === 'subtext'
                ? <textarea className="inp" rows={2} value={data.hero[k]} onChange={(e) => setData({ ...data, hero: { ...data.hero, [k]: e.target.value } })} />
                : <input className="inp" value={data.hero[k]} onChange={(e) => setData({ ...data, hero: { ...data.hero, [k]: e.target.value } })} />
              }
            </div>
          ))}
        </div>
      </main>

      <CmsToast message={toast} />
    </>
  );
}
