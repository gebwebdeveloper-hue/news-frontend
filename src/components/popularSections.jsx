import './popularSections.css';

const CONTENT = {
  bn: {
    sectionAria: 'জনপ্রিয় বিভাগ',
    headerTitle: 'জনপ্রিয় বিভাগ',
    viewAll: 'সকল বিভাগ',
    readMore: 'পড়ুন',
    cards: [
      {
        id: 'stories',
        numeral: '০১',
        title: 'গল্প',
        subtitle: 'জীবন ও কল্পনার বুনন',
        href: '#stories',
      },
      {
        id: 'poetry',
        numeral: '০২',
        title: 'কবিতা',
        subtitle: 'ছন্দ ও অনুভবের দর্পণ',
        href: '#poetry',
      },
      {
        id: 'essays',
        numeral: '০৩',
        title: 'প্রবন্ধ',
        subtitle: 'চিন্তা ও বিশ্লেষণের ধারা',
        href: '#essays',
      },
      {
        id: 'criticism',
        numeral: '০৪',
        title: 'সমালোচনা',
        subtitle: 'সাহিত্য ও সমাজের মূল্যায়ন',
        href: '#criticism',
      },
    ],
  },
  en: {
    sectionAria: 'Popular Sections',
    headerTitle: 'Popular Sections',
    viewAll: 'All Sections',
    readMore: 'Read',
    cards: [
      {
        id: 'stories',
        numeral: '01',
        title: 'Stories',
        subtitle: 'Fiction & human narratives',
        href: '#stories',
      },
      {
        id: 'poetry',
        numeral: '02',
        title: 'Poetry',
        subtitle: 'Verse, rhythm & reflection',
        href: '#poetry',
      },
      {
        id: 'essays',
        numeral: '03',
        title: 'Essays',
        subtitle: 'Thoughtful prose & commentary',
        href: '#essays',
      },
      {
        id: 'criticism',
        numeral: '04',
        title: 'Criticism',
        subtitle: 'Literary & cultural reviews',
        href: '#criticism',
      },
    ],
  },
};

function StarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2.5l2.85 5.78 6.38.93-4.61 4.5 1.09 6.35L12 17.06l-5.71 3 1.09-6.35-4.61-4.5 6.38-.93L12 2.5z" />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="13 6 19 12 13 18" />
    </svg>
  );
}

function SectionIcon({ id }) {
  if (id === 'stories') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H12v16.5H4.5A2.5 2.5 0 0 0 2 22V5.5z" />
        <path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H12v16.5h7.5A2.5 2.5 0 0 1 22 22V5.5z" />
      </svg>
    );
  }
  if (id === 'poetry') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z" />
        <line x1="16" y1="8" x2="2" y2="22" />
        <line x1="17.5" y1="15" x2="9" y2="15" />
      </svg>
    );
  }
  if (id === 'essays') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="8" y1="13" x2="16" y2="13" />
        <line x1="8" y1="17" x2="13" y2="17" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <line x1="20" y1="20" x2="16.2" y2="16.2" />
      <line x1="8" y1="11" x2="14" y2="11" />
    </svg>
  );
}

function FlourishDivider() {
  return (
    <div className="ld-pop-divider" aria-hidden="true">
      <span className="ld-pop-divider-line" />
      <span className="ld-pop-divider-gem" />
      <span className="ld-pop-divider-line" />
    </div>
  );
}

export default function PopularSections({ langCode = 'bn' }) {
  const t = CONTENT[langCode] || CONTENT.bn;

  return (
    <section className="ld-popular-section" aria-label={t.sectionAria}>
      <div className="ld-container">
        <div className="ld-popular-panel">
          <header className="ld-popular-header">
            <div className="ld-popular-title-wrap">
              <span className="ld-popular-star">
                <StarIcon />
              </span>
              <h2 className="ld-popular-heading">{t.headerTitle}</h2>
            </div>

            <a href="#all-sections" className="ld-popular-all-link">
              <span>{t.viewAll}</span>
              <span className="ld-popular-arrow">
                <ArrowRightIcon />
              </span>
            </a>
          </header>

          <div className="ld-popular-grid">
            {t.cards.map((card) => (
              <a key={card.id} href={card.href} className="ld-popular-card">
                <div className="ld-popular-card-top">
                  <span className="ld-popular-card-numeral">{card.numeral}</span>
                  <span className="ld-popular-card-icon">
                    <SectionIcon id={card.id} />
                  </span>
                </div>

                <div className="ld-popular-card-body">
                  <h3 className="ld-popular-card-title">{card.title}</h3>
                  <p className="ld-popular-card-subtitle">{card.subtitle}</p>
                  <FlourishDivider />
                  <span className="ld-popular-card-cta">
                    <span>{t.readMore}</span>
                    <span className="ld-popular-arrow">
                      <ArrowRightIcon />
                    </span>
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
