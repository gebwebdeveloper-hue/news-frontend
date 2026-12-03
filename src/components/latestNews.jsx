import { useState } from 'react';
import './latestNews.css';

const LATEST_CONTENT = {
  bn: {
    sectionTitle: 'সর্বশেষ সংবাদ',
    sectionSubtitle: 'LATEST NEWS & UPDATES',
    viewAll: 'সব খবর দেখুন',
    trendingTitle: 'TRENDING NOW',
    leadStory: {
      badge: 'জাতীয়',
      title: 'সংসদে একাধিক গুরুত্বপূর্ণ বিল নিয়ে আজ আলোচনা',
      excerpt:
        'শিক্ষা, প্রযুক্তি ও জনকল্যাণমূলক তিনটি বিল নিয়ে আজ সংসদের উভয় কক্ষে আলোচনা হওয়ার সম্ভাবনা রয়েছে।',
      author: 'লেখকদল',
      timeAgo: '১০ মিনিট আগে',
      readTime: '৪ মিনিট পড়ুন',
      image: '/latest-parliament.jpg',
      imageAlt: 'ভারতের সংসদ ভবন',
    },
    middleStories: [
      {
        id: 'edu-reform',
        badge: 'শিক্ষা',
        title: 'ভারতের শিক্ষাব্যবস্থায় বড় পরিবর্তনের পথে',
        timeAgo: '২০ মিনিট আগে',
        readTime: '৪ মিনিট পড়ুন',
        image: '/hero-education.jpg',
        imageAlt: 'বিদ্যালয়ের শিক্ষার্থীরা',
      },
      {
        id: 'semi-india',
        badge: 'প্রযুক্তি',
        title: 'ভারতে সেমিকন্ডাক্টর উৎপাদনে নতুন উদ্যোগ',
        timeAgo: '৩০ মিনিট আগে',
        readTime: '৩ মিনিট পড়ুন',
        image: '/hero-semiconductor.jpg',
        imageAlt: 'সেমিকন্ডাক্টর মাইক্রোচিপ',
      },
    ],
    trendingItems: [
      { rank: '01', title: 'রাজনীতি ও সরকার' },
      { rank: '02', title: 'শিক্ষা সংক্রান্ত আপডেট' },
      { rank: '03', title: 'ত্রিপুরার সংবাদ' },
      { rank: '04', title: 'প্রযুক্তি ও উদ্ভাবন' },
      { rank: '05', title: 'অর্থনীতি ও বাজার' },
    ],
    bottomTabs: [
      { id: 'national', label: 'জাতীয় সংবাদ', icon: 'newspaper' },
      { id: 'education', label: 'শিক্ষা সংবাদ', icon: 'graduation' },
      { id: 'tech', label: 'প্রযুক্তি সংবাদ', icon: 'laptop' },
      { id: 'economy', label: 'অর্থনীতি', icon: 'chart' },
      { id: 'state', label: 'রাজ্য সংবাদ', icon: 'pin' },
      { id: 'media', label: 'ছবি ও ভিডিও', icon: 'video' },
    ],
  },
  en: {
    sectionTitle: 'Latest News',
    sectionSubtitle: 'LATEST NEWS & UPDATES',
    viewAll: 'View All News',
    trendingTitle: 'TRENDING NOW',
    leadStory: {
      badge: 'National',
      title: 'Key Parliamentary Bills Up for Debate Today',
      excerpt:
        'Three major bills covering education, technology, and public welfare are expected to be discussed across both Houses today.',
      author: 'Editorial Desk',
      timeAgo: '10 mins ago',
      readTime: '4 min read',
      image: '/latest-parliament.jpg',
      imageAlt: 'Indian Parliament House',
    },
    middleStories: [
      {
        id: 'edu-reform',
        badge: 'Education',
        title: "India's Education System Set for Major Transformation",
        timeAgo: '20 mins ago',
        readTime: '4 min read',
        image: '/hero-education.jpg',
        imageAlt: 'Students at school',
      },
      {
        id: 'semi-india',
        badge: 'Technology',
        title: 'New Initiative for Semiconductor Manufacturing in India',
        timeAgo: '30 mins ago',
        readTime: '3 min read',
        image: '/hero-semiconductor.jpg',
        imageAlt: 'Semiconductor microchip',
      },
    ],
    trendingItems: [
      { rank: '01', title: 'Politics & Government' },
      { rank: '02', title: 'Education Updates' },
      { rank: '03', title: 'Tripura News' },
      { rank: '04', title: 'Tech & Innovation' },
      { rank: '05', title: 'Economy & Markets' },
    ],
    bottomTabs: [
      { id: 'national', label: 'National News', icon: 'newspaper' },
      { id: 'education', label: 'Education News', icon: 'graduation' },
      { id: 'tech', label: 'Tech News', icon: 'laptop' },
      { id: 'economy', label: 'Economy', icon: 'chart' },
      { id: 'state', label: 'State News', icon: 'pin' },
      { id: 'media', label: 'Photos & Videos', icon: 'video' },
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

function TrendingUpIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
      <polyline points="16 7 22 7 22 13" />
    </svg>
  );
}

function TabIcon({ type }) {
  switch (type) {
    case 'newspaper':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <rect x="3" y="4" width="15" height="16" rx="2" />
          <path d="M18 8h3v10a2 2 0 0 1-2 2h-1" />
          <line x1="7" y1="9" x2="14" y2="9" />
          <line x1="7" y1="13" x2="14" y2="13" />
          <line x1="7" y1="16.5" x2="11" y2="16.5" />
        </svg>
      );
    case 'graduation':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 3 1 9l11 6 9-4.91V17h2V9L12 3zm-7 9.18V16l7 3.82L19 16v-3.82L12 16l-7-3.82z" />
        </svg>
      );
    case 'laptop':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <rect x="4" y="5" width="16" height="11" rx="1.5" />
          <path d="M2 19h20" />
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
    case 'pin':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
        </svg>
      );
    case 'video':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <polygon points="10 9 16 12 10 15 10 9" fill="currentColor" stroke="none" />
        </svg>
      );
  }
}

export default function LatestNews({ langCode = 'bn' }) {
  const [activeTab, setActiveTab] = useState('national');
  const t = LATEST_CONTENT[langCode] || LATEST_CONTENT.bn;

  return (
    <section className="ln-section" aria-label={t.sectionTitle}>
      <div className="ln-container">
        {/* Section Heading Row */}
        <div className="ln-header">
          <div className="ln-title-group">
            <span className="ln-accent-slashes" aria-hidden="true">
              <span className="ln-slash ln-slash-red" />
              <span className="ln-slash ln-slash-dark" />
            </span>
            <h2 className="ln-heading">{t.sectionTitle}</h2>
            <span className="ln-heading-sep" aria-hidden="true">|</span>
            <span className="ln-subheading">{t.sectionSubtitle}</span>
          </div>

          <a href="#all-news" className="ln-view-all">
            <span>{t.viewAll}</span>
            <span className="ln-view-all-arrow">
              <ArrowRightIcon />
            </span>
          </a>
        </div>

        {/* 3-Column News Grid */}
        <div className="ln-grid">
          {/* Left Large Lead Card */}
          <article className="ln-lead-card">
            <div className="ln-lead-media">
              <img
                src={t.leadStory.image}
                alt={t.leadStory.imageAlt}
                className="ln-lead-img"
              />
            </div>

            <div className="ln-lead-body">
              <span className="ln-badge">{t.leadStory.badge}</span>
              <h3 className="ln-lead-title">{t.leadStory.title}</h3>
              <p className="ln-lead-excerpt">{t.leadStory.excerpt}</p>

              <div className="ln-lead-meta">
                <span className="ln-meta-item">
                  <UserIcon />
                  <span>{t.leadStory.author}</span>
                </span>
                <span className="ln-meta-sep" aria-hidden="true">|</span>
                <span className="ln-meta-item">
                  <ClockIcon />
                  <span>{t.leadStory.timeAgo}</span>
                </span>
                <span className="ln-meta-sep" aria-hidden="true">|</span>
                <span className="ln-meta-item">
                  <BookIcon />
                  <span>{t.leadStory.readTime}</span>
                </span>
              </div>
            </div>
          </article>

          {/* Middle 2 Stacked Cards */}
          <div className="ln-middle-col">
            {t.middleStories.map((story) => (
              <article key={story.id} className="ln-mid-card">
                <div className="ln-mid-media">
                  <img src={story.image} alt={story.imageAlt} className="ln-mid-img" />
                </div>

                <div className="ln-mid-body">
                  <span className="ln-badge ln-badge-sm">{story.badge}</span>
                  <h3 className="ln-mid-title">{story.title}</h3>
                  <div className="ln-mid-meta">
                    <span className="ln-meta-item">
                      <ClockIcon />
                      <span>{story.timeAgo}</span>
                    </span>
                    <span className="ln-meta-sep" aria-hidden="true">|</span>
                    <span>{story.readTime}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Right Trending Now Panel */}
          <aside className="ln-trending-card" aria-label={t.trendingTitle}>
            <div className="ln-trending-header">
              <span className="ln-trending-icon">
                <TrendingUpIcon />
              </span>
              <span>{t.trendingTitle}</span>
            </div>

            <ol className="ln-trending-list">
              {t.trendingItems.map((item) => (
                <li key={item.rank} className="ln-trending-item">
                  <a href={`#trending-${item.rank}`} className="ln-trending-link">
                    <span className="ln-trending-rank">{item.rank}</span>
                    <span className="ln-trending-text">{item.title}</span>
                  </a>
                </li>
              ))}
            </ol>
          </aside>
        </div>

        {/* Bottom Category Quick-Filter Tabs */}
        <div className="ln-bottom-tabs" role="tablist" aria-label={t.sectionTitle}>
          {t.bottomTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`ln-bottom-tab ${isActive ? 'is-active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span className="ln-tab-icon">
                  <TabIcon type={tab.icon} />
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
