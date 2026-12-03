import { useState } from 'react';
import './opinionEditorial.css';

const OPINION_CONTENT = {
  bn: {
    sectionTitle: 'মতামত ও সম্পাদকীয়',
    sectionSubtitle: 'OPINION & EDITORIAL',
    viewAll: 'সব মতামত পড়ুন',
    editorialTab: 'আজকের সম্পাদকীয়',
    editorial: {
      title: 'শিক্ষার নতুন দিগন্ত: পরিকল্পনা থেকে বাস্তবায়ন',
      excerpt:
        'ভারতের শিক্ষা ব্যবস্থায় সাম্প্রতিক সংস্কারগুলোর সাফল্য নির্ভর করবে সুষ্ঠু বাস্তবায়ন, শিক্ষক প্রশিক্ষণ এবং প্রযুক্তির কার্যকর ব্যবহারের উপর।',
      department: 'সম্পাদকীয় বিভাগ',
      readTime: '৬ মিনিট পড়ুন',
      image: '/opinion-editorial.jpg',
      imageAlt: 'বইয়ের স্তূপের ওপর গ্র্যাজুয়েশন ক্যাপ',
    },
    columnTabLeft: 'কলাম',
    columnTabRight: 'ও মতামত',
    columns: [
      {
        id: 'arnab',
        title: 'অর্থনীতির চ্যালেঞ্জ ও সম্ভাবনার নতুন অধ্যায়',
        author: 'ড. অরুণাভ সেন',
        readTime: '৯ মিনিট পড়ুন',
        avatar: '/avatar-arnab.jpg',
      },
      {
        id: 'sumita',
        title: 'উত্তর-পূর্বের উন্নয়নে নাগরিক অংশগ্রহণ',
        author: 'ড. সুমিতা দে',
        readTime: '৬ মিনিট পড়ুন',
        avatar: '/avatar-sumita.jpg',
      },
      {
        id: 'sayan',
        title: 'কৃত্রিম বুদ্ধিমত্তা: সুযোগ, ঝুঁকি ও আমাদের প্রস্তুতি',
        author: 'সায়ন চক্রবর্তী',
        readTime: '৭ মিনিট পড়ুন',
        avatar: '/avatar-sayan.jpg',
      },
    ],
    quoteTab: 'বিশেষ মতামত',
    quote: {
      text: 'উন্নয়নের প্রকৃত মানে শুধু পরিকাঠামো নয়, মানুষের জীবনের গুণগত পরিবর্তন।',
      author: 'প্রফেসর দেবাশিস রায়',
      role: 'জননীতি বিশেষজ্ঞ',
      avatar: '/avatar-debashis.jpg',
    },
    bottomTabs: [
      { id: 'editorial', label: 'সম্পাদকীয়', icon: 'pen' },
      { id: 'columns', label: 'কলাম', icon: 'users' },
      { id: 'special-opinion', label: 'বিশেষ মতামত', icon: 'quote' },
      { id: 'guest', label: 'অতিথি লেখনী', icon: 'mic' },
      { id: 'reader', label: 'পাঠকের মতামত', icon: 'book' },
      { id: 'writers', label: 'লেখক কর্নার', icon: 'feather' },
    ],
  },
  en: {
    sectionTitle: 'Opinion & Editorial',
    sectionSubtitle: 'OPINION & EDITORIAL',
    viewAll: 'Read All Opinions',
    editorialTab: "Today's Editorial",
    editorial: {
      title: 'New Horizons in Education: From Policy to Practice',
      excerpt:
        "The success of recent reforms in India's education system will depend on sound execution, teacher training, and effective use of technology.",
      department: 'Editorial Desk',
      readTime: '6 min read',
      image: '/opinion-editorial.jpg',
      imageAlt: 'Graduation cap on a stack of books',
    },
    columnTabLeft: 'Columns',
    columnTabRight: '& Views',
    columns: [
      {
        id: 'arnab',
        title: 'Economic Challenges and a New Chapter of Opportunity',
        author: 'Dr. Arunabha Sen',
        readTime: '9 min read',
        avatar: '/avatar-arnab.jpg',
      },
      {
        id: 'sumita',
        title: 'Civic Participation in Northeast Development',
        author: 'Dr. Sumita Dey',
        readTime: '6 min read',
        avatar: '/avatar-sumita.jpg',
      },
      {
        id: 'sayan',
        title: 'Artificial Intelligence: Opportunities, Risks & Readiness',
        author: 'Sayan Chakraborty',
        readTime: '7 min read',
        avatar: '/avatar-sayan.jpg',
      },
    ],
    quoteTab: 'Featured Quote',
    quote: {
      text: 'True development is not merely infrastructure, but a qualitative transformation in human lives.',
      author: 'Prof. Debashis Roy',
      role: 'Public Policy Expert',
      avatar: '/avatar-debashis.jpg',
    },
    bottomTabs: [
      { id: 'editorial', label: 'Editorial', icon: 'pen' },
      { id: 'columns', label: 'Columns', icon: 'users' },
      { id: 'special-opinion', label: 'Featured Views', icon: 'quote' },
      { id: 'guest', label: 'Guest Essays', icon: 'mic' },
      { id: 'reader', label: 'Reader Letters', icon: 'book' },
      { id: 'writers', label: 'Writers Corner', icon: 'feather' },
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

function PenIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
    </svg>
  );
}

function FeatherIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5l6.74-6.76zM7 17v-5.67l5.66-5.66a4 4 0 0 1 5.66 5.66L12.67 17H7z" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 15.5 14" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20c0-3.9 3.4-6.5 7.5-6.5s7.5 2.6 7.5 6.5" />
    </svg>
  );
}

function NewspaperIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3" y="4" width="15" height="16" rx="2" />
      <path d="M18 8h3v10a2 2 0 0 1-2 2h-1" />
      <line x1="7" y1="9" x2="14" y2="9" />
      <line x1="7" y1="13" x2="14" y2="13" />
    </svg>
  );
}

function OpinionTabIcon({ type }) {
  switch (type) {
    case 'pen':
      return <PenIcon />;
    case 'users':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <circle cx="9" cy="8.5" r="3.2" />
          <path d="M3 19c0-3 2.7-5 6-5s6 2 6 5" />
          <circle cx="16.5" cy="9.5" r="2.5" />
          <path d="M16 14.2c2.8.3 5 1.9 5 4.8h-4.5" />
        </svg>
      );
    case 'quote':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      );
    case 'mic':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M5 10a7 7 0 0 0 14 0" />
          <line x1="12" y1="17" x2="12" y2="21" />
        </svg>
      );
    case 'book':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v17H6.5A2.5 2.5 0 0 0 4 22V5.5z" />
          <path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v17h5.5A2.5 2.5 0 0 1 20 22V5.5z" />
        </svg>
      );
    case 'feather':
    default:
      return <FeatherIcon />;
  }
}

export default function OpinionEditorial({ langCode = 'bn' }) {
  const [activeTab, setActiveTab] = useState('editorial');
  const t = OPINION_CONTENT[langCode] || OPINION_CONTENT.bn;

  return (
    <section className="oe-section" aria-label={t.sectionTitle}>
      <div className="oe-container">
        {/* Section Header */}
        <div className="oe-header">
          <div className="oe-title-group">
            <span className="oe-accent-slashes" aria-hidden="true">
              <span className="oe-slash oe-slash-red" />
              <span className="oe-slash oe-slash-dark" />
            </span>
            <h2 className="oe-heading">{t.sectionTitle}</h2>
            <span className="oe-heading-sep" aria-hidden="true">|</span>
            <span className="oe-subheading">{t.sectionSubtitle}</span>
          </div>

          <a href="#all-opinions" className="oe-view-all">
            <span>{t.viewAll}</span>
            <span className="oe-view-all-arrow">
              <ArrowRightIcon />
            </span>
          </a>
        </div>

        <div className="oe-header-line" aria-hidden="true" />

        {/* 3-Column Grid */}
        <div className="oe-grid">
          {/* Column 1: Today's Editorial */}
          <article className="oe-editorial-card">
            <div className="oe-tab-pill oe-pill-red">
              <span className="oe-pill-icon">
                <PenIcon />
              </span>
              <span>{t.editorialTab}</span>
            </div>

            <div className="oe-editorial-media">
              <img
                src={t.editorial.image}
                alt={t.editorial.imageAlt}
                className="oe-editorial-img"
              />
              <div className="oe-editorial-fade" aria-hidden="true" />
            </div>

            <div className="oe-editorial-content">
              <h3 className="oe-editorial-title">{t.editorial.title}</h3>
              <p className="oe-editorial-excerpt">{t.editorial.excerpt}</p>

              <div className="oe-editorial-meta">
                <span className="oe-meta-item">
                  <NewspaperIcon />
                  <span>{t.editorial.department}</span>
                </span>
                <span className="oe-meta-sep" aria-hidden="true">|</span>
                <span className="oe-meta-item">
                  <ClockIcon />
                  <span>{t.editorial.readTime}</span>
                </span>
              </div>
            </div>
          </article>

          {/* Column 2: Columns & Views */}
          <div className="oe-columns-card">
            <div className="oe-tab-pill oe-pill-split">
              <span className="oe-pill-split-red">
                <span className="oe-pill-icon">
                  <FeatherIcon />
                </span>
                <span>{t.columnTabLeft}</span>
              </span>
              <span className="oe-pill-split-dark">{t.columnTabRight}</span>
            </div>

            <ul className="oe-column-list">
              {t.columns.map((col) => (
                <li key={col.id} className="oe-column-item">
                  <a href={`#column-${col.id}`} className="oe-column-link">
                    <img
                      src={col.avatar}
                      alt={col.author}
                      className="oe-column-avatar"
                    />
                    <div className="oe-column-info">
                      <h3 className="oe-column-title">{col.title}</h3>
                      <div className="oe-column-meta">
                        <span className="oe-meta-item oe-author-red">
                          <UserIcon />
                          <span>{col.author}</span>
                        </span>
                        <span className="oe-meta-sep" aria-hidden="true">|</span>
                        <span>{col.readTime}</span>
                      </div>
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Featured Quote */}
          <aside className="oe-quote-card" aria-label={t.quoteTab}>
            <div className="oe-tab-pill oe-pill-red-dark">
              <span className="oe-quote-mark-mini" aria-hidden="true">❝</span>
              <span>{t.quoteTab}</span>
            </div>

            <div className="oe-quote-body">
              <div className="oe-quote-glyph" aria-hidden="true">❝</div>
              <blockquote className="oe-quote-text">{t.quote.text}</blockquote>
              <span className="oe-quote-divider" aria-hidden="true" />

              <div className="oe-quote-author">
                <img
                  src={t.quote.avatar}
                  alt={t.quote.author}
                  className="oe-quote-avatar"
                />
                <div className="oe-quote-author-info">
                  <strong className="oe-quote-name">{t.quote.author}</strong>
                  <span className="oe-quote-role">{t.quote.role}</span>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Bottom Category Strip */}
        <div className="oe-bottom-tabs" role="tablist" aria-label={t.sectionTitle}>
          {t.bottomTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`oe-bottom-tab ${isActive ? 'is-active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span className="oe-tab-icon">
                  <OpinionTabIcon type={tab.icon} />
                </span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
