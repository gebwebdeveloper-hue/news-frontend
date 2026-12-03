import './discussionCenter.css';

const CONTENT = {
  bn: {
    sectionAria: 'আলোচনার কেন্দ্র',
    headerTitle: 'আলোচনার কেন্দ্র',
    viewAll: 'সকল আলোচনা',
    articleTitle: 'ত্রিপুরার ইতিহাসে রাজবংশীয় প্রশাসনিকতা',
    articleExcerpt:
      'উত্তর-পূর্ব ভারতের ইতিহাসে ত্রিপুরার রাজবংশের এক অনন্য অধ্যায়, যার প্রশাসনিক বৈশিষ্ট্য আজও গবেষণার বিষয় হয়ে আছে।',
    cta: 'বিস্তারিত পড়ুন',
    imageAlt: 'উজ্জয়ন্ত প্রাসাদ, আগরতলা',
  },
  en: {
    sectionAria: 'Discussion Center',
    headerTitle: 'Discussion Center',
    viewAll: 'All Discussions',
    articleTitle: 'Dynastic Administration in the History of Tripura',
    articleExcerpt:
      'A remarkable chapter in Northeast Indian history, the royal administration of Tripura remains a subject of deep scholarly research today.',
    cta: 'Read Details',
    imageAlt: 'Ujjayanta Palace in bloom, Agartala',
  },
};

function BookmarkIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" />
    </svg>
  );
}

function OpenBookIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H12v16.5H4.5A2.5 2.5 0 0 0 2 22V5.5z" />
      <path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H12v16.5h7.5A2.5 2.5 0 0 1 22 22V5.5z" />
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

export default function DiscussionCenter({ langCode = 'bn' }) {
  const t = CONTENT[langCode] || CONTENT.bn;

  return (
    <section className="ld-discussion-section" aria-label={t.sectionAria}>
      <div className="ld-container">
        <div className="ld-discussion-card">
          <header className="ld-discussion-header">
            <div className="ld-discussion-title-wrap">
              <span className="ld-discussion-bookmark">
                <BookmarkIcon />
              </span>
              <h2 className="ld-discussion-heading">{t.headerTitle}</h2>
            </div>

            <a href="#all-discussions" className="ld-discussion-all-link">
              <span>{t.viewAll}</span>
              <span className="ld-discussion-arrow">
                <ArrowRightIcon />
              </span>
            </a>
          </header>

          <div className="ld-discussion-body">
            <div className="ld-discussion-media">
              <img
                src="/Ujjayanta Palace in Bloom.png"
                alt={t.imageAlt}
                className="ld-discussion-img"
              />
            </div>

            <div className="ld-discussion-content">
              <h3 className="ld-discussion-article-title">{t.articleTitle}</h3>

              <div className="ld-discussion-divider" aria-hidden="true">
                <span className="ld-discussion-divider-line" />
                <span className="ld-discussion-divider-icon">
                  <OpenBookIcon />
                </span>
                <span className="ld-discussion-divider-line" />
              </div>

              <p className="ld-discussion-excerpt">{t.articleExcerpt}</p>

              <a href="#discussion-detail" className="ld-discussion-cta">
                <span>{t.cta}</span>
                <span className="ld-discussion-arrow">
                  <ArrowRightIcon />
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
