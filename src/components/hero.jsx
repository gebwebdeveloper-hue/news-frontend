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
    mastheadTopText: 'লেখক ও পাঠকের মিলনমঞ্চ',
    mastheadBottomText: 'সত্য ও সুন্দরের দর্পণ',
    rightTaglineLine1: 'সাহিত্য • সংস্কৃতি • সমাজচিন্তা',
    rightTaglineLine2: '— চেতনার আলোকবর্তিকা',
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
    prevSlideAria: 'পূর্ববর্তী স্লাইড',
    nextSlideAria: 'পরবর্তী স্লাইড',
    featuredSlides: [
      {
        id: 1,
        titleHighlight: 'সাহিত্যের',
        titleMain: 'এক অনন্ত যাত্রা...',
        subtitleLine1: 'লেখক দর্পণ—',
        subtitleLine2: 'সাহিত্যের প্রতি, সমাজের প্রতি',
        cta: 'পড়ুন আমাদের পত্রিকা',
      },
      {
        id: 2,
        titleHighlight: 'সময়ের',
        titleMain: 'কথা ও ভাবনার দর্পণ...',
        subtitleLine1: 'গল্প, কবিতা ও প্রবন্ধ—',
        subtitleLine2: 'বাঙালির মননশীল পাঠশালা',
        cta: 'বিশেষ সংখ্যা পড়ুন',
      },
      {
        id: 3,
        titleHighlight: 'সৃজনের',
        titleMain: 'আলোয় নতুন দিগন্ত...',
        subtitleLine1: 'নবীন ও প্রবীণ লেখকের—',
        subtitleLine2: 'অনন্য সাহিত্য সম্ভার',
        cta: 'সব বিভাগ দেখুন',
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
    mastheadTopText: 'Voice of Writers & Readers',
    mastheadBottomText: 'Journal of Truth & Literature',
    rightTaglineLine1: 'Literature • Culture • Society',
    rightTaglineLine2: '— Reflection of the Times',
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
    prevSlideAria: 'Previous slide',
    nextSlideAria: 'Next slide',
    featuredSlides: [
      {
        id: 1,
        titleHighlight: 'An Endless',
        titleMain: 'Journey of Literature...',
        subtitleLine1: 'Lekhak Darpan —',
        subtitleLine2: 'For Literature, For Society',
        cta: 'Read Our Journal',
      },
      {
        id: 2,
        titleHighlight: 'Mirror of',
        titleMain: 'Time & Thought...',
        subtitleLine1: 'Stories, Poetry & Essays —',
        subtitleLine2: 'A Sanctuary for Thoughtful Readers',
        cta: 'Explore Special Issue',
      },
      {
        id: 3,
        titleHighlight: 'New Horizons',
        titleMain: 'in Creative Writing...',
        subtitleLine1: 'Voices of Writers —',
        subtitleLine2: 'Heritage, Culture & Reflection',
        cta: 'Browse All Sections',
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

function OpenBookIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H12v16.5H4.5A2.5 2.5 0 0 0 2 22V5.5z" />
      <path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H12v16.5h7.5A2.5 2.5 0 0 1 22 22V5.5z" />
    </svg>
  );
}

function ChevronLeftIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
      <polyline points="15 6 9 12 15 18" />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
      <polyline points="9 6 15 12 9 18" />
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
  const homeNavItem = t.navItems.find((item) => item.isHome) || t.navItems[0];
  const categoryNavItems = t.navItems.filter((item) => !item.isHome);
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

          <div className="ld-topbar-right">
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

            <div className="ld-topbar-actions">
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
        </div>
      </div>

      {/* Main Vintage Parchment Masthead Header */}
      <header className="ld-header">
        <div className="ld-container ld-header-inner">
          <div className="ld-tagline ld-tagline-left">
            <span>{t.taglineLine1}</span>
            <span>{t.taglineLine2}</span>
          </div>

          <div className="ld-brand-center">
            <span className="ld-masthead-kicker">{t.mastheadTopText}</span>
            <a href="#home" className="ld-logo-link" aria-label="লেখক দর্পণ">
              <img
                src="/Bengali Author Mirror Logo.png"
                alt="লেখক দর্পণ"
                className="ld-logo-img"
              />
            </a>
            <div className="ld-masthead-sub">
              <span className="ld-masthead-line" aria-hidden="true" />
              <span>{t.mastheadBottomText}</span>
              <span className="ld-masthead-line" aria-hidden="true" />
            </div>
          </div>

          <div className="ld-tagline ld-tagline-right">
            <span>{t.rightTaglineLine1}</span>
            <span>{t.rightTaglineLine2}</span>
          </div>
        </div>
      </header>

      {/* Primary Category Navigation */}
      <nav className="ld-nav" aria-label={t.navAria}>
        <div className="ld-container ld-nav-inner">
          <button
            type="button"
            className={`ld-nav-square-btn ld-nav-home-btn ${activeNav === homeNavItem.id ? 'is-active' : ''}`}
            onClick={() => setActiveNav(homeNavItem.id)}
            aria-label={homeNavItem.label}
            title={homeNavItem.label}
          >
            <HomeIcon />
          </button>

          <ul className="ld-nav-list">
            {categoryNavItems.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <li key={item.id} className="ld-nav-item">
                  <button
                    type="button"
                    className={`ld-nav-link ${isActive ? 'is-active' : ''}`}
                    onClick={() => setActiveNav(item.id)}
                  >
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

          <button
            type="button"
            className={`ld-nav-square-btn ld-nav-search-btn ${searchOpen ? 'is-active' : ''}`}
            aria-label={t.searchAria}
            aria-expanded={searchOpen}
            title={t.searchAria}
            onClick={() => setSearchOpen((prev) => !prev)}
          >
            <SearchIcon />
          </button>
        </div>

        {searchOpen && (
          <div className="ld-nav-search-bar">
            <div className="ld-container">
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
                  autoFocus
                />
              </form>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="ld-hero-section" aria-label={t.heroAria}>
        <button
          type="button"
          className="ld-hero-arrow ld-hero-arrow-prev"
          aria-label={t.prevSlideAria}
          onClick={() => setActiveSlide((prev) => (prev - 1 + slideCount) % slideCount)}
        >
          <ChevronLeftIcon />
        </button>

        <div className="ld-container ld-hero-container">
          <div className="ld-hero-banner-content" key={`content-${currentSlide.id}`}>
            <h1 className="ld-hero-title">
              <span className="ld-hero-title-highlight">{currentSlide.titleHighlight}</span>
              <span className="ld-hero-title-main">{currentSlide.titleMain}</span>
            </h1>

            <div className="ld-hero-divider" aria-hidden="true">
              <span className="ld-hero-divider-line" />
              <span className="ld-hero-divider-icon">
                <OpenBookIcon />
              </span>
              <span className="ld-hero-divider-line" />
            </div>

            <p className="ld-hero-subtitle">
              <span>{currentSlide.subtitleLine1}</span>
              <span>{currentSlide.subtitleLine2}</span>
            </p>

            <a href="#featured-story" className="ld-hero-cta">
              <span>{currentSlide.cta}</span>
              <span className="ld-cta-arrow">
                <ArrowRightIcon />
              </span>
            </a>
          </div>
        </div>

        <button
          type="button"
          className="ld-hero-arrow ld-hero-arrow-next"
          aria-label={t.nextSlideAria}
          onClick={() => setActiveSlide((prev) => (prev + 1) % slideCount)}
        >
          <ChevronRightIcon />
        </button>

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
      </section>
    </div>
  );
}
