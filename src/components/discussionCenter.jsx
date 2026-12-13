import { useEffect, useState } from 'react';
import './discussionCenter.css';

const CONTENT = {
  bn: {
    sectionAria: 'আমাদের ত্রিপুরার অজানা তথ্য',
    headerTitle: 'আমাদের ত্রিপুরার অজানা তথ্য',
    viewAll: 'আমাদের প্রকাশনা দেখুন',
    articleTitle: 'ত্রিপুরার অজানা তথ্য',
    articleExcerpt:
      'উত্তর-পূর্ব ভারতের ইতিহাসে ত্রিপুরার রাজবংশের এক অনন্য অধ্যায়, যার প্রশাসনিক বৈশিষ্ট্য আজও গবেষণার বিষয় হয়ে আছে।',
    cta: 'বিস্তারিত পড়ুন',
    imageAlt: 'উজ্জয়ন্ত প্রাসাদ, আগরতলা',
    issueAria: 'মাসিক পত্রিকা — সাম্প্রতিক সংখ্যা',
    issueHeaderTitle: 'বই প্রকাশনা',
    issueLogoAlt: 'লেখক দর্পণ',
    issueTagline: 'লেখক ত্রিপুরা পাবলিশার্স নিবেদিত',
    issueMonth: 'নভেম্বর ২০২৫',
    issueNumber: 'সংখ্যা: ১২৮',
    issueCallout: 'লেখক ত্রিপুরা পাবলিশার্সের সাথে বইয়ে আপনার গল্প প্রকাশ করুন',
    issueCta: 'বই প্রকাশ করুন',
  },
  en: {
    sectionAria: 'Unknown Facts of Our Tripura',
    headerTitle: 'Unknown Facts of Our Tripura',
    viewAll: 'Click here for our publications',
    articleTitle: 'Unknown facts about Tripura',
    articleExcerpt:
      'A remarkable chapter in Northeast Indian history, the royal administration of Tripura remains a subject of deep scholarly research today.',
    cta: 'Read Details',
    imageAlt: 'Ujjayanta Palace in bloom, Agartala',
    issueAria: 'Monthly Magazine — Recent Issue',
    issueHeaderTitle: 'Book Publishing',
    issueLogoAlt: 'Lekhak Darpan',
    issueTagline: 'Lekhok Tripura Publishers Presents',
    issueMonth: 'November 2025',
    issueNumber: 'Issue: 128',
    issueCallout: 'Publish your story in Book with Lekhok Tripura Publishers',
    issueCta: 'Publish Your Book',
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

function FeatherIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z" />
      <line x1="16" y1="8" x2="2" y2="22" />
      <line x1="17.5" y1="15" x2="9" y2="15" />
    </svg>
  );
}

function RiverBoatIllustration() {
  return (
    <svg viewBox="0 0 240 150" className="ld-issue-cover-svg" aria-hidden="true">
      <defs>
        <linearGradient id="ldSepiaSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f5e7cb" />
          <stop offset="65%" stopColor="#e8d0a7" />
          <stop offset="100%" stopColor="#d7b685" />
        </linearGradient>
        <linearGradient id="ldSepiaWater" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#dec193" />
          <stop offset="50%" stopColor="#c9a571" />
          <stop offset="100%" stopColor="#ad824d" />
        </linearGradient>
      </defs>
      <rect width="240" height="86" fill="url(#ldSepiaSky)" />
      <circle cx="152" cy="54" r="16" fill="#fff5df" opacity="0.7" />
      <path d="M0 84 Q55 72 110 82 T240 80 L240 88 L0 88 Z" fill="#9a7247" opacity="0.55" />
      <path d="M128 82 Q155 62 182 78 Q208 66 240 76 L240 86 L128 86 Z" fill="#7c5630" opacity="0.65" />
      <rect y="85" width="240" height="65" fill="url(#ldSepiaWater)" />
      <ellipse cx="152" cy="108" rx="22" ry="3" fill="#fff3d6" opacity="0.45" />
      <ellipse cx="150" cy="118" rx="14" ry="2" fill="#fff3d6" opacity="0.35" />
      <path d="M90 107 Q118 118 148 106 L142 112 Q118 121 96 112 Z" fill="#4f3219" />
      <path d="M114 108 L119 96 L124 108 Z" fill="#6b4626" />
      <line x1="126" y1="109" x2="136" y2="117" stroke="#4f3219" strokeWidth="1.6" />
      <path d="M0 150 L0 36 Q18 42 22 68 Q26 95 40 116 L40 150 Z" fill="#5b3b1e" opacity="0.85" />
      <path d="M12 52 Q36 22 70 30 Q84 36 74 52 Q52 46 34 64 Z" fill="#4f3319" opacity="0.75" />
      <path d="M4 34 Q28 10 60 18 Q72 26 56 38 Q36 34 18 46 Z" fill="#6b4726" opacity="0.65" />
      <path d="M0 118 Q38 110 72 132 L0 150 Z" fill="#4a2f17" opacity="0.8" />
    </svg>
  );
}

export default function DiscussionCenter({ langCode = 'bn' }) {
  const t = CONTENT[langCode] || CONTENT.bn;
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(timer);
  }, []);

  const locale = langCode === 'bn' ? 'bn-IN' : 'en-IN';
  const currentMonth = now.toLocaleDateString(locale, {
    month: 'long',
    year: 'numeric',
  });
  const currentTime = now.toLocaleTimeString(locale, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  return (
    <section className="ld-discussion-section" aria-label={t.sectionAria}>
      <div className="ld-container">
        <div className="ld-discussion-grid">
          <div className="ld-discussion-card">
            <header className="ld-discussion-header">
              <div className="ld-discussion-title-wrap">
                <span className="ld-discussion-bookmark">
                  <BookmarkIcon />
                </span>
                <h2 className="ld-discussion-heading">{t.headerTitle}</h2>
              </div>

              <a
                href="https://lekhoktripura.in"
                target="_blank"
                rel="noopener noreferrer"
                className="ld-discussion-all-link"
              >
                <span>{t.viewAll}</span>
                <span className="ld-discussion-arrow">
                  <ArrowRightIcon />
                </span>
              </a>
            </header>

            <div className="ld-discussion-body">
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

          <aside id="monthly-magazine" className="ld-issue-card" aria-label={t.issueAria}>
            <header className="ld-discussion-header ld-issue-header">
              <span className="ld-issue-header-icon">
                <FeatherIcon />
              </span>
              <h2 className="ld-discussion-heading ld-issue-heading">{t.issueHeaderTitle}</h2>
            </header>

            <div className="ld-issue-body">
              <a
                href="https://www.lekhoktripura.in/reader"
                target="_blank"
                rel="noopener noreferrer"
                className="ld-issue-cover"
                aria-label={t.issueAria}
              >
                <div className="ld-issue-cover-top">
                  <img
                    src="/Bengali Author Mirror Logo.png"
                    alt={t.issueLogoAlt}
                    className="ld-issue-cover-logo"
                  />
                  <span className="ld-issue-cover-sub">{t.issueTagline}</span>
                </div>

                <div className="ld-issue-cover-art">
                  <img
                    src="/Web.jpeg"
                    alt="Lekhok Tripura Publishers"
                    className="ld-issue-cover-art-img"
                  />
                </div>

                <div className="ld-issue-cover-meta">
                  <span>{currentMonth}</span>
                  <span>{currentTime}</span>
                </div>
              </a>

              <p className="ld-issue-callout">{t.issueCallout}</p>

              <a
                href="https://www.lekhoktripura.in/reader"
                target="_blank"
                rel="noopener noreferrer"
                className="ld-discussion-cta ld-issue-cta"
              >
                <span>{t.issueCta}</span>
                <span className="ld-discussion-arrow">
                  <ArrowRightIcon />
                </span>
              </a>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
