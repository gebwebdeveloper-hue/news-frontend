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
        image: '/Vintage Quill and Antique Books on Parchment.png',
        href: '#submit-writing',
      },
      {
        id: 'subscription',
        title: 'সাবস্ক্রিপশন',
        description: 'সারা বছরের জন্য সাবস্ক্রিপশন নিন',
        cta: 'সদস্য হোন',
        image: '/Vintage Books and Parchment Subscription Card.png',
        href: '#subscription',
      },
      {
        id: 'become-writer',
        title: 'লেখক হোন',
        description: 'আমাদের সঙ্গে যুক্ত হোন লেখক হিসেবে',
        cta: 'লেখক নিবন্ধন',
        image: '/Vintage Sepia Writer’s Desk with Quill and Books.png',
        href: '#become-writer',
      },
      {
        id: 'advertise',
        title: 'বিজ্ঞাপন দিন',
        description: 'আপনার প্রতিষ্ঠানের বিজ্ঞাপন দিন',
        cta: 'বিজ্ঞাপন করুন',
        image: '/Vintage Bengali Advertising Parchment Layout.png',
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
        image: '/Vintage Quill and Antique Books on Parchment.png',
        href: '#submit-writing',
      },
      {
        id: 'subscription',
        title: 'Subscription',
        description: 'Get an annual journal subscription',
        cta: 'Join Now',
        image: '/Vintage Books and Parchment Subscription Card.png',
        href: '#subscription',
      },
      {
        id: 'become-writer',
        title: 'Become a Writer',
        description: 'Join our editorial community',
        cta: 'Register',
        image: '/Vintage Sepia Writer’s Desk with Quill and Books.png',
        href: '#become-writer',
      },
      {
        id: 'advertise',
        title: 'Advertise',
        description: 'Promote your organization with us',
        cta: 'Advertise Now',
        image: '/Vintage Bengali Advertising Parchment Layout.png',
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

export default function ActionCards({ langCode = 'bn' }) {
  const t = CONTENT[langCode] || CONTENT.bn;

  return (
    <section id="submit-writing" className="ld-actions-section" aria-label={t.sectionAria}>
      <div id="subscription" />
      <div id="know-writers" />
      <div className="ld-container">
        <div className="ld-actions-grid">
          {t.cards.map((card) => (
            <a
              key={card.id}
              href={card.href}
              className="ld-action-card"
              style={{ backgroundImage: `url("${card.image}")` }}
            >
              <div className="ld-action-card-content">
                <h3 className="ld-action-card-title">{card.title}</h3>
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
