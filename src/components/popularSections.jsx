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
        title: 'গল্প',
        image: '/Sunlit Vintage Literary Still Life.png',
        imageAlt: 'গল্প বিভাগ',
        href: '#stories',
      },
      {
        id: 'poetry',
        title: 'কবিতা',
        image: '/Bengali Poetry in Golden Light.png',
        imageAlt: 'কবিতা বিভাগ',
        href: '#poetry',
      },
      {
        id: 'essays',
        title: 'প্রবন্ধ',
        image: '/Sunset Reading Under the Tree.png',
        imageAlt: 'প্রবন্ধ বিভাগ',
        href: '#essays',
      },
      {
        id: 'criticism',
        title: 'সমালোচনা',
        image: '/সমালোচনা_ Vintage Library Still Life.png',
        imageAlt: 'সমালোচনা বিভাগ',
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
        title: 'Stories',
        image: '/Sunlit Vintage Literary Still Life.png',
        imageAlt: 'Stories section',
        href: '#stories',
      },
      {
        id: 'poetry',
        title: 'Poetry',
        image: '/Bengali Poetry in Golden Light.png',
        imageAlt: 'Poetry section',
        href: '#poetry',
      },
      {
        id: 'essays',
        title: 'Essays',
        image: '/Sunset Reading Under the Tree.png',
        imageAlt: 'Essays section',
        href: '#essays',
      },
      {
        id: 'criticism',
        title: 'Criticism',
        image: '/সমালোচনা_ Vintage Library Still Life.png',
        imageAlt: 'Criticism section',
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
                <div className="ld-popular-card-media">
                  <img
                    src={card.image}
                    alt={card.imageAlt}
                    className="ld-popular-card-img"
                  />
                </div>

                <div className="ld-popular-card-body">
                  <h3 className="ld-popular-card-title">{card.title}</h3>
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
