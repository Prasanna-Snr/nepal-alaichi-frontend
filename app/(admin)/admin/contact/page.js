'use client';
import { useCMS } from '../../useCMS';
import CmsTopbar from '../../CmsTopbar';
import CmsToast from '../../CmsToast';

const DEFAULT = { phones: [], emails: [], offices: [] };

export default function ContactCMSPage() {
  const { data, setData, toast, save } = useCMS('cms_contact', DEFAULT);

  // ── generic helpers ──
  function add(key, item)     { setData({ ...data, [key]: [...(data[key] || []), item] }); }
  function remove(key, i)     { setData({ ...data, [key]: data[key].filter((_, j) => j !== i) }); }
  function update(key, i, v)  {
    const arr = [...data[key]];
    arr[i] = v;
    setData({ ...data, [key]: arr });
  }

  return (
    <>
      <CmsTopbar icon="ti-map-pin" title="Contact Page" badge="contact" onSave={save} />

      <main className="admin-content">

        {/* PHONE NUMBERS */}
        <div className="sec">
          <div className="sec-head"><i className="ti ti-phone"></i> Phone Numbers</div>
          {(data.phones || []).map((phone, i) => (
            <div className="repeat-item" key={i}>
              <input className="inp" placeholder="Label (e.g. B2B Export Desk)" value={phone.label}
                onChange={(e) => update('phones', i, { ...phone, label: e.target.value })} />
              <input className="inp" placeholder="+977-XXXXXXXXX" value={phone.number}
                onChange={(e) => update('phones', i, { ...phone, number: e.target.value })} />
              <button className="btn btn-danger" style={{ padding: '6px 9px' }} onClick={() => remove('phones', i)}>
                <i className="ti ti-x"></i>
              </button>
            </div>
          ))}
          <button className="add-btn" onClick={() => add('phones', { label: '', number: '' })}>
            <i className="ti ti-plus"></i> Add phone number
          </button>
        </div>

        {/* EMAIL ADDRESSES */}
        <div className="sec">
          <div className="sec-head"><i className="ti ti-mail"></i> Email Addresses</div>
          {(data.emails || []).map((email, i) => (
            <div className="repeat-item" key={i}>
              <input className="inp" placeholder="Label (e.g. Trade Enquiries)" value={email.label}
                onChange={(e) => update('emails', i, { ...email, label: e.target.value })} />
              <input className="inp" placeholder="email@example.com" value={email.address}
                onChange={(e) => update('emails', i, { ...email, address: e.target.value })} />
              <button className="btn btn-danger" style={{ padding: '6px 9px' }} onClick={() => remove('emails', i)}>
                <i className="ti ti-x"></i>
              </button>
            </div>
          ))}
          <button className="add-btn" onClick={() => add('emails', { label: '', address: '' })}>
            <i className="ti ti-plus"></i> Add email address
          </button>
        </div>

        {/* OFFICE LOCATIONS */}
        <div className="sec">
          <div className="sec-head"><i className="ti ti-building"></i> Office Locations</div>
          {(data.offices || []).map((office, i) => (
            <div className="repeat-item" key={i}>
              <input className="inp" placeholder="Office name" value={office.name}
                onChange={(e) => update('offices', i, { ...office, name: e.target.value })} />
              <input className="inp" placeholder="Address / Location" value={office.address}
                onChange={(e) => update('offices', i, { ...office, address: e.target.value })} />
              <button className="btn btn-danger" style={{ padding: '6px 9px' }} onClick={() => remove('offices', i)}>
                <i className="ti ti-x"></i>
              </button>
            </div>
          ))}
          <button className="add-btn" onClick={() => add('offices', { name: '', address: '' })}>
            <i className="ti ti-plus"></i> Add office
          </button>
        </div>

      </main>
      <CmsToast message={toast} />
    </>
  );
}
