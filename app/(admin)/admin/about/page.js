'use client';
import { useState } from 'react';
import { useCMS } from '../../useCMS';
import CmsTopbar from '../../CmsTopbar';
import CmsToast from '../../CmsToast';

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

export default function AboutCMSPage() {
  const { data, setData, toast, save } = useCMS('cms_about', DEFAULT);
  const [uploading, setUploading] = useState(false);

  // Update a simple field inside a nested object (e.g. banner.headline)
  function updSection(section, k, v) {
    setData({ ...data, [section]: { ...data[section], [k]: v } });
  }

  // --- Paragraphs (dynamic array) ---
  function updParagraph(i, v) {
    const paras = [...(data.story.paragraphs || [])];
    paras[i] = v;
    setData({ ...data, story: { ...data.story, paragraphs: paras } });
  }
  function addParagraph() {
    setData({ ...data, story: { ...data.story, paragraphs: [...(data.story.paragraphs || []), ''] } });
  }
  function remParagraph(i) {
    setData({ ...data, story: { ...data.story, paragraphs: (data.story.paragraphs || []).filter((_, j) => j !== i) } });
  }

  // --- Bullet points inside buyer/farmer cards ---
  function updPoint(card, i, v) {
    const pts = [...data[card].points];
    pts[i] = v;
    setData({ ...data, [card]: { ...data[card], points: pts } });
  }
  function addPoint(card) {
    setData({ ...data, [card]: { ...data[card], points: [...data[card].points, ''] } });
  }
  function remPoint(card, i) {
    setData({ ...data, [card]: { ...data[card], points: data[card].points.filter((_, j) => j !== i) } });
  }

  // --- Team members ---
  function updTeam(i, k, v) {
    const t = [...data.team];
    t[i] = { ...t[i], [k]: v };
    setData({ ...data, team: t });
  }
  function addTeam() {
    setData({ ...data, team: [...data.team, { name: '', role: '', bio: '', image_url: '' }] });
  }
  function remTeam(i) {
    setData({ ...data, team: data.team.filter((_, j) => j !== i) });
  }

  // --- Image upload helper ---
  async function uploadImg(file, onSuccess) {
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('image', file);
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/cms/upload-image`, { method: 'POST', body: fd });
    if (res.ok) {
      const { url } = await res.json();
      onSuccess(`${process.env.NEXT_PUBLIC_API_URL}${url}`);
    }
    setUploading(false);
  }

  function uploadTeamImage(i, file) {
    uploadImg(file, (url) => updTeam(i, 'image_url', url));
  }
  function addGalleryImage(file) {
    uploadImg(file, (url) => setData((d) => ({ ...d, gallery: [...(d.gallery || []), { url, caption: '' }] })));
  }
  function updGalleryCaption(i, v) {
    const g = [...data.gallery];
    g[i] = { ...g[i], caption: v };
    setData({ ...data, gallery: g });
  }
  function remGalleryImage(i) {
    setData({ ...data, gallery: data.gallery.filter((_, j) => j !== i) });
  }

  return (
    <>
      <CmsTopbar icon="ti-info-circle" title="About Page" badge="about" previewUrl="/about" onSave={save} />

      <main className="admin-content">

        {/* BANNER */}
        <div className="sec">
          <div className="sec-head"><i className="ti ti-photo"></i> Page Banner</div>
          {[['headline', 'Headline'], ['subtext', 'Subtext']].map(([k, lbl]) => (
            <div className="field" key={k}>
              <label className="lbl">{lbl}</label>
              <input className="inp" value={data.banner[k]} onChange={(e) => updSection('banner', k, e.target.value)} />
            </div>
          ))}
        </div>

        {/* STORY */}
        <div className="sec">
          <div className="sec-head"><i className="ti ti-book"></i> Our Story</div>
          <div className="field">
            <label className="lbl">Headline</label>
            <input className="inp" value={data.story.headline} onChange={(e) => updSection('story', 'headline', e.target.value)} />
          </div>

          {/* Dynamic paragraphs - add as many as needed */}
          <label className="lbl" style={{ marginTop: 12, display: 'block' }}>Paragraphs</label>
          {(data.story.paragraphs || []).map((para, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginBottom: 8 }}>
              <textarea
                className="inp"
                rows={3}
                style={{ flex: 1 }}
                value={para}
                placeholder={`Paragraph ${i + 1}`}
                onChange={(e) => updParagraph(i, e.target.value)}
              />
              <button className="btn btn-danger" style={{ padding: '6px 9px', marginTop: 2 }} onClick={() => remParagraph(i)}>
                <i className="ti ti-x"></i>
              </button>
            </div>
          ))}
          <button className="add-btn" onClick={addParagraph}>
            <i className="ti ti-plus"></i> Add paragraph
          </button>
        </div>

        {/* GALLERY */}
        <div className="sec">
          <div className="sec-head"><i className="ti ti-photo-plus"></i> Story Gallery</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
            {(data.gallery || []).map((img, i) => (
              <div key={i} style={{ position: 'relative', width: 120 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.url} alt="" style={{ width: 120, height: 80, objectFit: 'cover', borderRadius: 6 }} />
                <input
                  className="inp"
                  placeholder="Caption"
                  value={img.caption}
                  onChange={(e) => updGalleryCaption(i, e.target.value)}
                  style={{ marginTop: 4, fontSize: 11, padding: '3px 6px' }}
                />
                <button
                  className="btn btn-danger"
                  style={{ position: 'absolute', top: 4, right: 4, padding: '2px 6px', fontSize: 11 }}
                  onClick={() => remGalleryImage(i)}
                >
                  x
                </button>
              </div>
            ))}
          </div>
          <div className="field">
            <label className="lbl">Upload image</label>
            <input type="file" accept="image/*" className="inp" disabled={uploading} onChange={(e) => addGalleryImage(e.target.files[0])} />
            {uploading && <p style={{ fontSize: 12, color: 'var(--text3)', marginTop: 4 }}>Uploading...</p>}
          </div>
        </div>

        {/* DUAL VISION */}
        <div className="sec">
          <div className="sec-head"><i className="ti ti-users"></i> Dual Vision</div>
          <div className="field">
            <label className="lbl">Section headline</label>
            <input className="inp" value={data.visionHeadline} onChange={(e) => setData({ ...data, visionHeadline: e.target.value })} />
          </div>
          <div className="grid-2">
            {['buyerCard', 'farmerCard'].map((card) => (
              <div key={card} className="sec" style={{ border: '1px dashed var(--border)' }}>
                {[['headline', 'Headline'], ['desc', 'Description']].map(([k, lbl]) => (
                  <div className="field" key={k}>
                    <label className="lbl">{lbl}</label>
                    <input className="inp" value={data[card][k]} onChange={(e) => updSection(card, k, e.target.value)} />
                  </div>
                ))}
                <label className="lbl">Bullet points</label>
                {data[card].points.map((pt, i) => (
                  <div className="repeat-item" key={i}>
                    <input className="inp" value={pt} onChange={(e) => updPoint(card, i, e.target.value)} />
                    <button className="btn btn-danger" style={{ padding: '6px 9px' }} onClick={() => remPoint(card, i)}>
                      <i className="ti ti-x"></i>
                    </button>
                  </div>
                ))}
                <button className="add-btn" onClick={() => addPoint(card)}>
                  <i className="ti ti-plus"></i> Add point
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* TEAM */}
        <div className="sec">
          <div className="sec-head"><i className="ti ti-id-badge"></i> Team Members</div>
          <div className="field">
            <label className="lbl">Section headline</label>
            <input className="inp" value={data.teamHeadline} onChange={(e) => setData({ ...data, teamHeadline: e.target.value })} />
          </div>
          {data.team.map((m, i) => (
            <div key={i} className="sec" style={{ border: '1px dashed var(--border)', marginBottom: 12 }}>
              <div className="grid-2">
                {[['name', 'Name'], ['role', 'Role']].map(([k, lbl]) => (
                  <div className="field" key={k}>
                    <label className="lbl">{lbl}</label>
                    <input className="inp" value={m[k]} onChange={(e) => updTeam(i, k, e.target.value)} />
                  </div>
                ))}
              </div>
              <div className="field">
                <label className="lbl">Bio</label>
                <textarea className="inp" rows={2} value={m.bio} onChange={(e) => updTeam(i, 'bio', e.target.value)} />
              </div>
              <div className="field">
                <label className="lbl">Photo</label>
                <input type="file" accept="image/*" className="inp" onChange={(e) => uploadTeamImage(i, e.target.files[0])} />
                {m.image_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.image_url} alt="preview" style={{ marginTop: 8, width: 60, height: 60, borderRadius: '50%', objectFit: 'cover' }} />
                )}
              </div>
              <div style={{ textAlign: 'right' }}>
                <button className="btn btn-danger" onClick={() => remTeam(i)}>
                  <i className="ti ti-trash"></i> Remove
                </button>
              </div>
            </div>
          ))}
          <button className="add-btn" onClick={addTeam}>
            <i className="ti ti-plus"></i> Add team member
          </button>
        </div>

      </main>
      <CmsToast message={toast} />
    </>
  );
}
