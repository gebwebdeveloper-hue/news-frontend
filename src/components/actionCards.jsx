import './actionCards.css';

const CONTENT = {
  bn: {
    sectionAria: 'যুক্ত হোন ও সেবা নিন',
    cards: [
      {
        id: 'submit-writing',
        title: 'লেখা পাঠান',
        description: 'আপনার লেখা পাঠিয়ে হোন আমাদের অংশ',
        cta: 'লেখা পাঠান এখনই',
        href: '#submit-writing',
      },
      {
        id: 'subscription',
        title: 'সাবস্ক্রিপশন',
        description: 'সারা বছরের জন্য সাবস্ক্রিপশন নিন',
        cta: 'সদস্য হোন',
        href: '#subscription',
      },
      {
        id: 'become-writer',
        title: 'লেখক হোন',
        description: 'আমাদের সঙ্গে যুক্ত হোন লেখক হিসেবে',
        cta: 'লেখক নিবন্ধন',
        href: '#become-writer',
      },
      {
        id: 'advertise',
        title: 'বিজ্ঞাপন দিন',
        description: 'আপনার প্রতিষ্ঠানের বিজ্ঞাপন দিন',
        cta: 'বিজ্ঞাপন করুন',
        href: '#advertise',
      },
    ],
  },
  en: {
    sectionAria: 'Get Involved',
    cards: [
      {
        id: 'submit-writing',
        title: 'Submit Writing',
        description: 'Send your piece and be part of us',
        cta: 'Submit Now',
        href: '#submit-writing',
      },
      {
        id: 'subscription',
        title: 'Subscription',
        description: 'Get an annual journal subscription',
        cta: 'Join Now',
        href: '#subscription',
      },
      {
        id: 'become-writer',
        title: 'Become a Writer',
        description: 'Join our editorial community',
        cta: 'Register',
        href: '#become-writer',
      },
      {
        id: 'advertise',
        title: 'Advertise',
        description: 'Promote your organization with us',
        cta: 'Advertise Now',
        href: '#advertise',
      },
    ],
  },
};

function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="13 6 19 12 13 18" />
    </svg>
  );
}

function ActionIcon({ id }) {
  if (id === 'submit-writing') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z" />
        <line x1="16" y1="8" x2="2" y2="22" />
        <line x1="17.5" y1="15" x2="9" y2="15" />
      </svg>
    );
  }
  if (id === 'subscription') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" />
      </svg>
    );
  }
  if (id === 'become-writer') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 11l18-5v12L3 13v-2z" />
      <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
    </svg>
  );
}

export default function ActionCards({ langCode = 'bn' }) {
  const t = CONTENT[langCode] || CONTENT.bn;

  return (
    <section id="submit-writing" className="ld-actions-section" aria-label={t.sectionAria}>
      <div id="subscription" />
      <div id="know-writers" />
      <div className="ld-container">
        <div className="ld-actions-grid">
          {t.cards.map((card) => (
            <a key={card.id} href={card.href} className="ld-action-card">
              <div className="ld-action-card-content">
                <div className="ld-action-card-header">
                  <span className="ld-action-card-icon">
                    <ActionIcon id={card.id} />
                  </span>
                  <h3 className="ld-action-card-title">{card.title}</h3>
                </div>
                <p className="ld-action-card-desc">{card.description}</p>
                <span className="ld-action-card-cta">
                  <span>{card.cta}</span>
                  <span className="ld-action-arrow">
                    <ArrowRightIcon />
                  </span>
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
