import { useEffect, useRef, useState } from 'react';
import './hero.css';

const LANGUAGES = [
  { code: 'bn', label: 'বাংলা', nativeName: 'বাংলা (Bengali)' },
  { code: 'en', label: 'English', nativeName: 'English' },
];

const CONTENT = {
  bn: {
    pageTitle: 'লেখক দর্পণ | সময়ের সংবাদ, সমাজের দর্পণ',
    breakingBadge: 'সর্বশেষ খবর',
    breakingNews: [
      'উচ্চমাধ্যমিক পরীক্ষার সময়সূচি প্রকাশ',
      'ত্রিপুরায় নতুন আইটি প্রশিক্ষণ কেন্দ্র',
      'পরিবেশ সুরক্ষায় বিদ্যালয়গুলিতে বিশেষ উদ্যোগ',
    ],
    dateText: 'বৃহস্পতিবার, ০৩ ডিসেম্বর ২০২৬',
    timeText: '১০:৫৬ পূর্বাহ্ণ',
    taglineLine1: 'সময়ের সংবাদ,',
    taglineLine2: 'সমাজের দর্পণ',
    searchPlaceholder: 'খবর খুঁজুন...',
    searchAria: 'অনুসন্ধান',
    langAria: 'ভাষা নির্বাচন করুন',
    subscribe: 'সাবস্ক্রাইব',
    navAria: 'প্রধান মেনু',
    navItems: [
      { id: 'home', label: 'হোম', isHome: true },
      { id: 'national', label: 'জাতীয়', hasDropdown: true },
      { id: 'politics', label: 'রাজনীতি' },
      { id: 'state', label: 'রাজ্য সংবাদ' },
      { id: 'education', label: 'শিক্ষা' },
      { id: 'tech', label: 'প্রযুক্তি' },
      { id: 'economy', label: 'অর্থনীতি' },
      { id: 'sports', label: 'খেলা' },
      { id: 'entertainment', label: 'বিনোদন' },
      { id: 'opinion', label: 'মতামত' },
      { id: 'special', label: 'বিশেষ প্রতিবেদন' },
    ],
    heroAria: 'প্রধান সংবাদ',
    slidesAria: 'প্রধান সংবাদ স্লাইড',
    slideLabel: 'স্লাইড',
    featuredSlides: [
      {
        id: 1,
        badge: 'প্রধান প্রতিবেদন',
        title: 'ভারতের শিক্ষা ব্যবস্থায় বড় পরিবর্তনের পথে',
        excerpt:
          'নতুন জাতীয় শিক্ষা নীতির পরিপ্রেক্ষিতে বিদ্যালয় থেকে উচ্চশিক্ষা পর্যন্ত একাধিক গুরুত্বপূর্ণ সংস্কারের ঘোষণা। শিক্ষার্থী, শিক্ষক ও বিশেষজ্ঞদের মিশ্র প্রতিক্রিয়া।',
        cta: 'সম্পূর্ণ প্রতিবেদন পড়ুন',
        author: 'লেখকদল',
        readTime: '৮ মিনিট পড়তে সময় লাগবে',
        category: 'শিক্ষা',
        image: '/hero-education.jpg',
        imageAlt: 'বিদ্যালয়ে শিক্ষার্থীরা',
      },
      {
        id: 2,
        badge: 'বিশেষ প্রতিবেদন',
        title: 'ত্রিপুরায় সবুজ পর্যটন ও পরিবেশবান্ধব অবকাঠামোয় নতুন দিশা',
        excerpt:
          'উত্তর-পূর্ব ভারতের পাহাড় ও অরণ্যঘেরা পর্যটন কেন্দ্রগুলিতে আধুনিক যোগাযোগ ও স্থানীয় কর্মসংস্থানের লক্ষ্যে নতুন প্রকল্পের সূচনা।',
        cta: 'সম্পূর্ণ প্রতিবেদন পড়ুন',
        author: 'লেখকদল',
        readTime: '৬ মিনিট পড়তে সময় লাগবে',
        category: 'রাজ্য সংবাদ',
        image: '/hero-tourism.jpg',
        imageAlt: 'ত্রিপুরার পাহাড়ি দৃশ্য',
      },
      {
        id: 3,
        badge: 'প্রযুক্তি বিশেষ',
        title: 'দেশীয় সেমিকন্ডাক্টর শিল্পে নতুন বিনিয়োগ ও কর্মসংস্থানের সুযোগ',
        excerpt:
          'চিপ উৎপাদন ও ডিজাইন ক্ষেত্রে স্বনির্ভরতা অর্জনে একাধিক গবেষণা কেন্দ্র ও কারখানা স্থাপনের উদ্যোগ নিচ্ছে প্রযুক্তি সংস্থাগুলি।',
        cta: 'সম্পূর্ণ প্রতিবেদন পড়ুন',
        author: 'লেখকদল',
        readTime: '৭ মিনিট পড়তে সময় লাগবে',
        category: 'প্রযুক্তি',
        image: '/hero-semiconductor.jpg',
        imageAlt: 'সেমিকন্ডাক্টর মাইক্রোচিপ',
      },
    ],
    secondaryStories: [
      {
        id: 'tripura-tourism',
        badge: 'রাজ্য সংবাদ',
        title: 'ত্রিপুরায় পর্যটনের নতুন সম্ভাবনা, বিনিয়োগে জোর রাজ্য সরকারের',
        readTime: '৫ মিনিট পড়ুন',
        location: 'ত্রিপুরা',
        image: '/hero-tourism.jpg',
        imageAlt: 'ত্রিপুরার কুয়াশাচ্ছন্ন পাহাড় ও অরণ্য',
      },
      {
        id: 'semiconductor-india',
        badge: 'প্রযুক্তি',
        title: 'ভারতে সেমিকন্ডাক্টর উৎপাদনে নতুন উদ্যোগ',
        readTime: '৬ মিনিট পড়ুন',
        location: 'প্রযুক্তি',
        image: '/hero-semiconductor.jpg',
        imageAlt: 'আধুনিক সেমিকন্ডাক্টর সার্কিট বোর্ড',
      },
    ],
  },
  en: {
    pageTitle: "Lekhak Darpan | News of the Times, Mirror of Society",
    breakingBadge: 'Breaking News',
    breakingNews: [
      'Higher Secondary Exam Schedule Released',
      'New IT Training Center in Tripura',
      'Special Green Initiatives Across Schools',
    ],
    dateText: 'Thursday, 03 December 2026',
    timeText: '10:56 AM',
    taglineLine1: 'News of the Times,',
    taglineLine2: 'Mirror of Society',
    searchPlaceholder: 'Search news...',
    searchAria: 'Search',
    langAria: 'Select language',
    subscribe: 'Subscribe',
    navAria: 'Primary menu',
    navItems: [
      { id: 'home', label: 'Home', isHome: true },
      { id: 'national', label: 'National', hasDropdown: true },
      { id: 'politics', label: 'Politics' },
      { id: 'state', label: 'State News' },
      { id: 'education', label: 'Education' },
      { id: 'tech', label: 'Technology' },
      { id: 'economy', label: 'Economy' },
      { id: 'sports', label: 'Sports' },
      { id: 'entertainment', label: 'Entertainment' },
      { id: 'opinion', label: 'Opinion' },
      { id: 'special', label: 'Special Reports' },
    ],
    heroAria: 'Top Stories',
    slidesAria: 'Featured story slides',
    slideLabel: 'Slide',
    featuredSlides: [
      {
        id: 1,
        badge: 'Lead Story',
        title: "India's Education System Set for Major Transformation",
        excerpt:
          'Major reforms announced from school to higher education under the National Education Policy, drawing mixed reactions from students, teachers, and experts.',
        cta: 'Read Full Report',
        author: 'Editorial Desk',
        readTime: '8 min read',
        category: 'Education',
        image: '/hero-education.jpg',
        imageAlt: 'Students walking toward school',
      },
      {
        id: 2,
        badge: 'Special Report',
        title: 'New Direction for Eco-Tourism & Green Infrastructure in Tripura',
        excerpt:
          'New projects launched across hill and forest destinations in Northeast India to boost modern connectivity and local employment.',
        cta: 'Read Full Report',
        author: 'Editorial Desk',
        readTime: '6 min read',
        category: 'State News',
        image: '/hero-tourism.jpg',
        imageAlt: 'Misty hills of Tripura',
      },
      {
        id: 3,
        badge: 'Tech Focus',
        title: 'Fresh Investment & Job Growth in Domestic Semiconductor Industry',
        excerpt:
          'Technology firms are setting up new research centers and fabrication units to build self-reliance in chip design and manufacturing.',
        cta: 'Read Full Report',
        author: 'Editorial Desk',
        readTime: '7 min read',
        category: 'Technology',
        image: '/hero-semiconductor.jpg',
        imageAlt: 'Semiconductor microchip',
      },
    ],
    secondaryStories: [
      {
        id: 'tripura-tourism',
        badge: 'State News',
        title: 'New Tourism Potential in Tripura as State Government Boosts Investment',
        readTime: '5 min read',
        location: 'Tripura',
        image: '/hero-tourism.jpg',
        imageAlt: 'Misty hills and forests in Tripura',
      },
      {
        id: 'semiconductor-india',
        badge: 'Technology',
        title: 'New Initiative for Semiconductor Manufacturing in India',
        readTime: '6 min read',
        location: 'Technology',
        image: '/hero-semiconductor.jpg',
        imageAlt: 'Modern semiconductor circuit board',
      },
    ],
  },
};

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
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

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <line x1="20" y1="20" x2="16.2" y2="16.2" />
    </svg>
  );
}

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 3.2 3 10.7V21h6.2v-5.8h5.6V21H21V10.7L12 3.2z" />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <polyline points="6 9 12 15 18 9" />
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

function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="13 6 19 12 13 18" />
    </svg>
  );
}

export default function Hero({ langCode: controlledLangCode, onLangChange }) {
  const [activeNav, setActiveNav] = useState('home');
  const [activeSlide, setActiveSlide] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [internalLangCode, setInternalLangCode] = useState('bn');
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langDropdownRef = useRef(null);

  const langCode = controlledLangCode ?? internalLangCode;
  const setLangCode = onLangChange ?? setInternalLangCode;

  const t = CONTENT[langCode];
  const currentLang = LANGUAGES.find((l) => l.code === langCode) || LANGUAGES[0];
  const slideCount = t.featuredSlides.length;
  const currentSlide = t.featuredSlides[activeSlide % slideCount];

  useEffect(() => {
    if (slideCount <= 1) return undefined;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slideCount);
    }, 5000);
    return () => clearInterval(timer);
  }, [activeSlide, slideCount]);

  useEffect(() => {
    document.documentElement.lang = langCode;
    document.title = t.pageTitle;
  }, [langCode, t.pageTitle]);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (langDropdownRef.current && !langDropdownRef.current.contains(event.target)) {
        setLangMenuOpen(false);
      }
    }
    function handleEscape(event) {
      if (event.key === 'Escape') {
        setLangMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <div className="ld-portal">
      {/* Top Breaking News Utility Bar */}
      <div className="ld-topbar">
        <div className="ld-container ld-topbar-inner">
          <div className="ld-breaking-group">
            <span className="ld-breaking-badge">{t.breakingBadge}</span>
            <ul className="ld-breaking-list" aria-label={t.breakingBadge}>
              {t.breakingNews.map((item) => (
                <li key={item} className="ld-breaking-item">
                  <span className="ld-breaking-dot" aria-hidden="true" />
                  <a href="#breaking">{item}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="ld-datetime">
            <span className="ld-datetime-item">
              <CalendarIcon />
              <span>{t.dateText}</span>
            </span>
            <span className="ld-datetime-sep" aria-hidden="true">|</span>
            <span className="ld-datetime-item">
              <ClockIcon />
              <span>{t.timeText}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Main Masthead Header */}
      <header className="ld-header">
        <div className="ld-container ld-header-inner">
          <div className="ld-brand">
            <a href="#home" className="ld-logo-link" aria-label="লেখক দর্পণ">
              <img
                src="/Bengali Author Mirror Logo.png"
                alt="লেখক দর্পণ"
                className="ld-logo-img"
              />
            </a>
            <span className="ld-brand-divider" aria-hidden="true" />
            <div className="ld-tagline">
              <span>{t.taglineLine1}</span>
              <span>{t.taglineLine2}</span>
            </div>
          </div>

          <div className="ld-header-actions">
            {searchOpen && (
              <form
                className="ld-search-form"
                onSubmit={(e) => {
                  e.preventDefault();
                }}
              >
                <input
                  type="search"
                  className="ld-search-input"
                  placeholder={t.searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label={t.searchAria}
                />
              </form>
            )}

            <button
              type="button"
              className="ld-icon-btn"
              aria-label={t.searchAria}
              onClick={() => setSearchOpen((prev) => !prev)}
            >
              <SearchIcon />
            </button>

            <div className="ld-lang-dropdown" ref={langDropdownRef}>
              <button
                type="button"
                className={`ld-lang-btn ${langMenuOpen ? 'is-open' : ''}`}
                onClick={() => setLangMenuOpen((prev) => !prev)}
                aria-haspopup="listbox"
                aria-expanded={langMenuOpen}
                aria-label={t.langAria}
              >
                <span>{currentLang.label}</span>
                <span className="ld-lang-caret" aria-hidden="true">▾</span>
              </button>

              {langMenuOpen && (
                <ul className="ld-lang-menu" role="listbox" aria-label={t.langAria}>
                  {LANGUAGES.map((lang) => {
                    const isSelected = lang.code === langCode;
                    return (
                      <li key={lang.code} role="option" aria-selected={isSelected}>
                        <button
                          type="button"
                          className={`ld-lang-option ${isSelected ? 'is-selected' : ''}`}
                          onClick={() => {
                            setLangCode(lang.code);
                            setLangMenuOpen(false);
                          }}
                        >
                          <span>{lang.nativeName}</span>
                          {isSelected && <span className="ld-lang-check" aria-hidden="true">✓</span>}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <button type="button" className="ld-subscribe-btn">
              {t.subscribe}
            </button>
          </div>
        </div>
      </header>

      {/* Primary Category Navigation */}
      <nav className="ld-nav" aria-label={t.navAria}>
        <div className="ld-container">
          <ul className="ld-nav-list">
            {t.navItems.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`ld-nav-link ${isActive ? 'is-active' : ''}`}
                    onClick={() => setActiveNav(item.id)}
                  >
                    {item.isHome && (
                      <span className="ld-nav-home-icon">
                        <HomeIcon />
                      </span>
                    )}
                    <span>{item.label}</span>
                    {item.hasDropdown && (
                      <span className="ld-nav-chevron">
                        <ChevronDownIcon />
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="ld-hero-section" aria-label={t.heroAria}>
        <div className="ld-container">
          <div className="ld-hero-grid">
            {/* Left Main Featured Story */}
            <article className="ld-hero-main">
              <div className="ld-hero-main-media" key={`media-${currentSlide.id}`}>
                <img
                  src={currentSlide.image}
                  alt={currentSlide.imageAlt}
                  className="ld-hero-main-img"
                />
                <div className="ld-hero-main-fade" aria-hidden="true" />
              </div>

              <div className="ld-hero-main-content" key={`content-${currentSlide.id}`}>
                <span className="ld-badge">{currentSlide.badge}</span>

                <h1 className="ld-hero-title">{currentSlide.title}</h1>

                <p className="ld-hero-excerpt">{currentSlide.excerpt}</p>

                <a href="#featured-story" className="ld-hero-cta">
                  <span>{currentSlide.cta}</span>
                  <span className="ld-cta-arrow">
                    <ArrowRightIcon />
                  </span>
                </a>

                <div className="ld-hero-meta">
                  <span className="ld-meta-item">
                    <UserIcon />
                    <span>{currentSlide.author}</span>
                  </span>
                  <span className="ld-meta-item">
                    <ClockIcon />
                    <span>{currentSlide.readTime}</span>
                  </span>
                  <span className="ld-meta-sep" aria-hidden="true">|</span>
                  <span className="ld-meta-category">{currentSlide.category}</span>
                </div>
              </div>
            </article>

            {/* Right Stacked Secondary Cards */}
            <div className="ld-hero-sidebar">
              {t.secondaryStories.map((story) => (
                <article key={story.id} className="ld-side-card">
                  <img
                    src={story.image}
                    alt={story.imageAlt}
                    className="ld-side-card-img"
                  />
                  <div className="ld-side-card-overlay" aria-hidden="true" />

                  <div className="ld-side-card-content">
                    <span className="ld-badge ld-badge-sm">{story.badge}</span>

                    <div className="ld-side-card-bottom">
                      <h2 className="ld-side-card-title">{story.title}</h2>
                      <div className="ld-side-card-meta">
                        <span className="ld-meta-item">
                          <ClockIcon />
                          <span>{story.readTime}</span>
                        </span>
                        <span className="ld-meta-sep" aria-hidden="true">|</span>
                        <span>{story.location}</span>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Carousel Dots */}
          <div className="ld-hero-dots" role="tablist" aria-label={t.slidesAria}>
            {t.featuredSlides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={activeSlide === index}
                aria-label={`${t.slideLabel} ${index + 1}`}
                className={`ld-dot ${activeSlide === index ? 'is-active' : ''}`}
                onClick={() => setActiveSlide(index)}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
