import { useState } from 'react';
import './specialReports.css';

const SPECIAL_CONTENT = {
  bn: {
    sectionTitle: 'বিশেষ প্রতিবেদন',
    sectionSubtitle: 'SPECIAL REPORTS',
    viewAll: 'সব বিশেষ প্রতিবেদন দেখুন',
    leadStory: {
      badge: 'বিশেষ প্রতিবেদন',
      titleStart: 'উত্তর-পূর্বে উন্নয়নের',
      titleHighlight: 'নতুন অধ্যায়',
      excerpt: 'যোগাযোগ, পর্যটন ও অবকাঠামো উন্নয়নে উত্তর-পূর্ব ভারতের সম্ভাবনা কতদূর?',
      author: 'বিশেষ প্রতিনিধি',
      timeAgo: '১২ মিনিট আগে',
      readTime: '১০ মিনিট পড়ুন',
      image: '/special-northeast.jpg',
      imageAlt: 'উত্তর-পূর্ব ভারতের পাহাড়ি সড়ক ও সূর্যোদয়',
    },
    sideStories: [
      {
        id: 'edu-reality',
        badge: 'শিক্ষা',
        title: 'ভারতের শিক্ষাব্যবস্থায় পরিবর্তনের বাস্তব চিত্র',
        timeAgo: '৮ মিনিট আগে',
        readTime: '৭ মিনিট পড়ুন',
        image: '/hero-education.jpg',
        imageAlt: 'বিদ্যালয়ে শিক্ষার্থীরা',
      },
      {
        id: 'climate-tripura',
        badge: 'পরিবেশ',
        title: 'জলবায়ু পরিবর্তন: ত্রিপুরার জন্য কতটা বড় চ্যালেঞ্জ?',
        timeAgo: '২৫ মিনিট আগে',
        readTime: '৮ মিনিট পড়ুন',
        image: '/special-climate.jpg',
        imageAlt: 'হাতে চারাগাছ রোপণ',
      },
      {
        id: 'rural-women',
        badge: 'সমাজ',
        title: 'গ্রামের অর্থনীতিতে নারীর ভূমিকা ও সম্ভাবনা',
        timeAgo: '৪০ মিনিট আগে',
        readTime: '৬ মিনিট পড়ুন',
        image: '/special-rural-women.jpg',
        imageAlt: 'সোনালি সূর্যাস্তে গ্রামীণ নারী',
      },
    ],
    bottomTabs: [
      { id: 'investigative', label: 'তদন্তমূলক প্রতিবেদন', icon: 'target' },
      { id: 'data', label: 'তথ্যভিত্তিক বিশ্লেষণ', icon: 'chart' },
      { id: 'field', label: 'মাঠপর্যায়ের রিপোর্ট', icon: 'mic' },
      { id: 'human', label: 'মানবিক গল্প', icon: 'users' },
      { id: 'series', label: 'বিশেষ ধারাবাহিক', icon: 'doc' },
    ],
  },
  en: {
    sectionTitle: 'Special Reports',
    sectionSubtitle: 'SPECIAL REPORTS',
    viewAll: 'View All Special Reports',
    leadStory: {
      badge: 'Special Report',
      titleStart: 'Development in the Northeast:',
      titleHighlight: 'A New Chapter',
      excerpt:
        'How far can Northeast India go in connectivity, tourism, and infrastructure growth?',
      author: 'Special Correspondent',
      timeAgo: '12 mins ago',
      readTime: '10 min read',
      image: '/special-northeast.jpg',
      imageAlt: 'Mountain highway in Northeast India at sunrise',
    },
    sideStories: [
      {
        id: 'edu-reality',
        badge: 'Education',
        title: "The Ground Reality of Reforms in India's Education System",
        timeAgo: '8 mins ago',
        readTime: '7 min read',
        image: '/hero-education.jpg',
        imageAlt: 'Students at school',
      },
      {
        id: 'climate-tripura',
        badge: 'Environment',
        title: 'Climate Change: How Big a Challenge Is It for Tripura?',
        timeAgo: '25 mins ago',
        readTime: '8 min read',
        image: '/special-climate.jpg',
        imageAlt: 'Hands planting a green sapling',
      },
      {
        id: 'rural-women',
        badge: 'Society',
        title: 'Role and Potential of Women in the Rural Economy',
        timeAgo: '40 mins ago',
        readTime: '6 min read',
        image: '/special-rural-women.jpg',
        imageAlt: 'Rural woman walking at golden sunset',
      },
    ],
    bottomTabs: [
      { id: 'investigative', label: 'Investigative Reports', icon: 'target' },
      { id: 'data', label: 'Data Analysis', icon: 'chart' },
      { id: 'field', label: 'Field Reporting', icon: 'mic' },
      { id: 'human', label: 'Human Stories', icon: 'users' },
      { id: 'series', label: 'Special Series', icon: 'doc' },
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

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20c0-3.9 3.4-6.5 7.5-6.5s7.5 2.6 7.5 6.5" />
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

function BookIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v17H6.5A2.5 2.5 0 0 0 4 22V5.5z" />
      <path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v17h5.5A2.5 2.5 0 0 1 20 22V5.5z" />
    </svg>
  );
}

function SpecialTabIcon({ type }) {
  switch (type) {
    case 'target':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="5" />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" />
        </svg>
      );
    case 'chart':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <rect x="4" y="13" width="3.5" height="7" rx="0.8" />
          <rect x="10.2" y="8" width="3.5" height="12" rx="0.8" />
          <rect x="16.5" y="4" width="3.5" height="16" rx="0.8" />
        </svg>
      );
    case 'mic':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M5 10a7 7 0 0 0 14 0" />
          <line x1="12" y1="17" x2="12" y2="21" />
          <line x1="8.5" y1="21" x2="15.5" y2="21" />
        </svg>
      );
    case 'users':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <circle cx="9" cy="8.5" r="3.2" />
          <path d="M3 19c0-3 2.7-5 6-5s6 2 6 5" />
          <circle cx="16.5" cy="9.5" r="2.5" />
          <path d="M16 14.2c2.8.3 5 1.9 5 4.8h-4.5" />
        </svg>
      );
    case 'doc':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <rect x="5" y="3" width="14" height="18" rx="2" />
          <line x1="8.5" y1="8.5" x2="15.5" y2="8.5" />
          <line x1="8.5" y1="12.5" x2="15.5" y2="12.5" />
          <line x1="8.5" y1="16.5" x2="13" y2="16.5" />
        </svg>
      );
  }
}

export default function SpecialReports({ langCode = 'bn' }) {
  const [activeTab, setActiveTab] = useState('investigative');
  const t = SPECIAL_CONTENT[langCode] || SPECIAL_CONTENT.bn;

  return (
    <section className="sr-section" aria-label={t.sectionTitle}>
      <div className="sr-container">
        {/* Section Header */}
        <div className="sr-header">
          <div className="sr-title-group">
            <span className="sr-accent-slashes" aria-hidden="true">
              <span className="sr-slash sr-slash-red" />
              <span className="sr-slash sr-slash-muted" />
            </span>
            <h2 className="sr-heading">{t.sectionTitle}</h2>
            <span className="sr-heading-sep" aria-hidden="true">|</span>
            <span className="sr-subheading">{t.sectionSubtitle}</span>
          </div>

          <a href="#all-special-reports" className="sr-view-all-btn">
            <span>{t.viewAll}</span>
            <span className="sr-view-all-arrow">
              <ArrowRightIcon />
            </span>
          </a>
        </div>

        <div className="sr-header-line" aria-hidden="true" />

        {/* Main 2-Column Grid */}
        <div className="sr-grid">
          {/* Left Large Feature Card */}
          <article className="sr-lead-card">
            <img
              src={t.leadStory.image}
              alt={t.leadStory.imageAlt}
              className="sr-lead-img"
            />
            <div className="sr-lead-overlay" aria-hidden="true" />

            <div className="sr-lead-content">
              <span className="sr-badge">{t.leadStory.badge}</span>

              <h3 className="sr-lead-title">
                <span>{t.leadStory.titleStart} </span>
                <span className="sr-lead-highlight">{t.leadStory.titleHighlight}</span>
              </h3>

              <p className="sr-lead-excerpt">{t.leadStory.excerpt}</p>

              <div className="sr-lead-meta">
                <span className="sr-meta-item">
                  <UserIcon />
                  <span>{t.leadStory.author}</span>
                </span>
                <span className="sr-meta-sep" aria-hidden="true">|</span>
                <span className="sr-meta-item">
                  <ClockIcon />
                  <span>{t.leadStory.timeAgo}</span>
                </span>
                <span className="sr-meta-sep" aria-hidden="true">|</span>
                <span className="sr-meta-item">
                  <BookIcon />
                  <span>{t.leadStory.readTime}</span>
                </span>
              </div>
            </div>
          </article>

          {/* Right 3 Stacked Horizontal Cards */}
          <div className="sr-side-list">
            {t.sideStories.map((story) => (
              <article key={story.id} className="sr-side-card">
                <div className="sr-side-thumb">
                  <img src={story.image} alt={story.imageAlt} className="sr-side-img" />
                  <span className="sr-badge sr-badge-thumb">{story.badge}</span>
                </div>

                <div className="sr-side-body">
                  <h3 className="sr-side-title">{story.title}</h3>
                  <div className="sr-side-meta">
                    <span className="sr-meta-item">
                      <ClockIcon />
                      <span>{story.timeAgo}</span>
                    </span>
                    <span className="sr-meta-sep" aria-hidden="true">|</span>
                    <span className="sr-meta-item">
                      <BookIcon />
                      <span>{story.readTime}</span>
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Bottom Category Strip */}
        <div className="sr-bottom-tabs" role="tablist" aria-label={t.sectionTitle}>
          {t.bottomTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`sr-bottom-tab ${isActive ? 'is-active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span className="sr-tab-icon">
                  <SpecialTabIcon type={tab.icon} />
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
