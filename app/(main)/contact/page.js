export const metadata = {
  title: 'Contact Us',
  description:
    'Get in touch with Alaichi Nepal. Separate desks for international buyers and local farmers.',
};

const DEFAULT = {
  banner: {
    headline: 'Get In Touch With Us',
    desc: "Whether you're an international buyer or a local farmer, our team is ready to help you right away.",
  },
  info: {
    headline: 'Direct Communication Channels',
    desc: 'We have separate desks so you speak to the right expert instantly — no waiting in queues.',
    cards: [
      {
        icon: '💼',
        title: 'International B2B Export Desk',
        details: 'Email: trade@alaichinepal.com\nPhone: +977-1-4400000',
        note: "Use this if you're a spice distributor in Dubai or Mumbai and need to confirm container shipping timelines.",
      },
      {
        icon: '🌾',
        title: 'Local Farmer Support Office',
        details: 'WhatsApp / Call: +977-9800000000\nLocation: Birtamode Office, Jhapa',
        note: 'Use this if you have dried cardamom ready in your village and want a cooperative agent to visit for a quality check.',
      },
    ],
  },
  form: {
    headline: 'Send Us a Message',
    labels: {
      name: 'Your Name / Company Name',
      contact: 'Email Address or Phone Number',
      role: 'Who are you?',
      message: 'Your Message',
    },
    btnText: 'Send Message',
    roleOptions: ['I am an International Spice Buyer', 'I am a Local Cardamom Farmer', 'Other Inquiry'],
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

export default async function ContactPage() {
  const data = await getCmsData('cms_contact', DEFAULT);

  return (
    <>
      {/* --- PAGE BANNER --- */}
      <div className="page-banner">
        <h1>{data.banner.headline}</h1>
        <p>{data.banner.desc}</p>
      </div>

      <div className="contact-layout">

        {/* LEFT: Contact info cards */}
        <div className="info-side">
          <h2>{data.info.headline}</h2>
          <p>{data.info.desc}</p>

          {data.info.cards.map((card, i) => (
            <div key={i} className={i === 1 ? 'contact-card gold' : 'contact-card'}>
              <h3>{card.icon} {card.title}</h3>
              <p style={{ whiteSpace: 'pre-line' }}>{card.details}</p>
              <span className="note">
                <strong>Use Case:</strong> {card.note}
              </span>
            </div>
          ))}
        </div>

        {/* RIGHT: Contact form */}
        <div className="form-box">
          <h3>{data.form.headline}</h3>

          <form action="#" method="POST">
            <div className="form-group">
              <label>{data.form.labels.name}</label>
              <input type="text" placeholder="e.g. Ram Bahadur or Alpine Spices Ltd" required />
            </div>
            <div className="form-group">
              <label>{data.form.labels.contact}</label>
              <input type="text" placeholder="name@email.com or 98XXXXXXXX" required />
            </div>
            <div className="form-group">
              <label>{data.form.labels.role}</label>
              <select required defaultValue="">
                <option value="" disabled>Please select your role...</option>
                {data.form.roleOptions.map((opt, i) => (
                  <option key={i} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>{data.form.labels.message}</label>
              <textarea placeholder="Write what you need help with. The right team will call or email you back..." />
            </div>
            <button type="submit" className="btn-submit">{data.form.btnText}</button>
          </form>
        </div>

      </div>
    </>
  );
}
