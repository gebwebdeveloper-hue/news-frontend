import { useEffect, useRef, useState } from 'react';
import './hero.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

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
    mastheadTopText: 'লেখক ত্রিপুরা পাবলিশার্স নিবেদিত',
    searchPlaceholder: 'খবর খুঁজুন...',
    searchAria: 'অনুসন্ধান',
    langAria: 'ভাষা নির্বাচন করুন',
    signIn: 'লগইন',
    signOut: 'লগআউট',
    subscribe: 'সাবস্ক্রাইব',
    navAria: 'প্রধান মেনু',
    navItems: [
      { id: 'home', label: 'হোম', href: '#home', isHome: true },
      { id: 'read-newspaper', label: 'পত্রিকা পড়ুন', href: '#read-newspaper' },
      { id: 'know-writers', label: 'লেখক পরিচিতি', href: '#know-writers' },
      { id: 'announcements', label: 'ঘোষণা', href: '#announcements' },
      { id: 'games', label: 'মগজাস্ত্র', href: '#games' },
      {
        id: 'contact-for',
        label: 'যোগাযোগ করুন',
        hasDropdown: true,
        dropdownItems: [
          { id: 'ad', label: 'বিজ্ঞাপনের জন্য', href: '#advertise' },
          { id: 'story', label: 'গল্প প্রকাশের জন্য', href: '#submit-writing' },
          { id: 'poem', label: 'কবিতা প্রকাশের জন্য', href: '#submit-writing' },
          { id: 'serial', label: 'ধারাবাহিক গল্প প্রকাশের জন্য', href: '#submit-writing' },
        ],
      },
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
    pageTitle: 'Lekhak Darpan | Bengali Literary Magazine',
    breakingBadge: 'Breaking News',
    breakingNews: [
      'Higher Secondary Exam Schedule Released',
      'New IT Training Center in Tripura',
      'Special Green Initiatives Across Schools',
    ],
    dateText: 'Thursday, 03 December 2026',
    timeText: '10:56 AM',
    mastheadTopText: 'Lekhok Tripura Publishers Presents',
    searchPlaceholder: 'Search news...',
    searchAria: 'Search',
    langAria: 'Select language',
    signIn: 'Sign In',
    signOut: 'Sign Out',
    subscribe: 'Subscribe',
    navAria: 'Primary menu',
    navItems: [
      { id: 'home', label: 'Home', href: '#home', isHome: true },
      { id: 'read-newspaper', label: 'Read Newspaper', href: '#read-newspaper' },
      { id: 'know-writers', label: 'Know Writers', href: '#know-writers' },
      { id: 'announcements', label: 'Announcements', href: '#announcements' },
      { id: 'games', label: 'Games', href: '#games' },
      {
        id: 'contact-for',
        label: 'Contact for',
        hasDropdown: true,
        dropdownItems: [
          { id: 'ad', label: 'For Advertisement', href: '#advertise' },
          { id: 'story', label: 'For Publishing Short Story', href: '#submit-writing' },
          { id: 'poem', label: 'For Publishing Poem', href: '#submit-writing' },
          { id: 'serial', label: 'For Publishing Serial Stories', href: '#submit-writing' },
        ],
      },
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

function ArrowLeftIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="11 6 5 12 11 18" />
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

function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <rect x="6" y="5" width="4" height="14" />
      <rect x="14" y="5" width="4" height="14" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <polygon points="7 5 19 12 7 19" />
    </svg>
  );
}

export default function Hero({
  langCode: controlledLangCode,
  onLangChange,
  currentPage = 'home',
  onNavigate,
  user,
  onOpenAuth,
  onLogout,
}) {
  const [activeNav, setActiveNav] = useState('home');
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [internalLangCode, setInternalLangCode] = useState('bn');
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [contactMenuOpen, setContactMenuOpen] = useState(false);
  const [homeConfig, setHomeConfig] = useState({ bgImageUrl: '', slides: null });
  const langDropdownRef = useRef(null);
  const contactDropdownRef = useRef(null);

  const langCode = controlledLangCode ?? internalLangCode;
  const setLangCode = onLangChange ?? setInternalLangCode;

  const t = CONTENT[langCode];
  const currentLang = LANGUAGES.find((l) => l.code === langCode) || LANGUAGES[0];
  const homeNavItem = t.navItems.find((item) => item.isHome) || t.navItems[0];
  const categoryNavItems = t.navItems.filter((item) => !item.isHome);
  const slidesToRender =
    Array.isArray(homeConfig.slides) && homeConfig.slides.length > 0
      ? homeConfig.slides.map((s, idx) => ({
          id: s.id || idx + 1,
          bgImageUrl: s.bgImageUrl || homeConfig.bgImageUrl || '',
          bgMediaType: s.bgMediaType || 'image',
          mobileBgImageUrl: s.mobileBgImageUrl || '',
          mobileBgMediaType: s.mobileBgMediaType || 'image',
          colors: s.colors || {},
          ...(s[langCode] || s.en || s.bn || {}),
        }))
      : t.featuredSlides;
  const slideCount = slidesToRender.length;
  const currentSlide = slidesToRender[activeSlide % slideCount];

  useEffect(() => {
    let cancelled = false;
    const loadHomeConfig = () => {
      fetch(`${API_BASE}/api/home`, { cache: 'no-store' })
        .then((res) => (res.ok ? res.json() : null))
        .then((json) => {
          if (!cancelled && json) {
            setHomeConfig({
              bgImageUrl: json.bgImageUrl || '',
              slides: Array.isArray(json.slides) ? json.slides : null,
            });
          }
        })
        .catch(() => {
          // Keep built-in defaults if backend is unavailable
        });
    };

    if (currentPage === 'home') {
      loadHomeConfig();
    }

    const onFocus = () => {
      if (currentPage === 'home') loadHomeConfig();
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible' && currentPage === 'home') {
        loadHomeConfig();
      }
    };

    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      cancelled = true;
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [currentPage]);

  useEffect(() => {
    if (slideCount <= 1 || isPaused) return undefined;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slideCount);
    }, 5000);
    return () => clearInterval(timer);
  }, [activeSlide, slideCount, isPaused]);

  useEffect(() => {
    document.documentElement.lang = langCode;
    document.title = t.pageTitle;
  }, [langCode, t.pageTitle]);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (langDropdownRef.current && !langDropdownRef.current.contains(event.target)) {
        setLangMenuOpen(false);
      }
      if (contactDropdownRef.current && !contactDropdownRef.current.contains(event.target)) {
        setContactMenuOpen(false);
      }
    }
    function handleEscape(event) {
      if (event.key === 'Escape') {
        setLangMenuOpen(false);
        setContactMenuOpen(false);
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
      {/* Main Vintage Parchment Masthead Header */}
      <header className="ld-header">
        <div className="ld-container ld-header-inner">
          <div className="ld-brand-center">
            <span className="ld-masthead-kicker">{t.mastheadTopText}</span>
            <a href="#home" className="ld-logo-link" aria-label="লেখক দর্পণ">
              <img
                src="/Bengali Author Mirror Logo.png"
                alt="লেখক দর্পণ"
                className="ld-logo-img"
              />
            </a>
          </div>
        </div>
      </header>

      {/* Primary Category Navigation */}
      <nav className="ld-nav" aria-label={t.navAria}>
        <div className="ld-container ld-nav-inner">
          <button
            type="button"
            className={`ld-nav-square-btn ld-nav-home-btn ${
              currentPage === 'home' && activeNav === homeNavItem.id ? 'is-active' : ''
            }`}
            onClick={() => {
              setActiveNav(homeNavItem.id);
              onNavigate?.('home', '#home');
            }}
            aria-label={homeNavItem.label}
            title={homeNavItem.label}
          >
            <HomeIcon />
          </button>

          <ul className="ld-nav-list">
            {categoryNavItems.map((item) => {
              const isActive = activeNav === item.id;
              if (item.hasDropdown && item.dropdownItems) {
                return (
                  <li key={item.id} className="ld-nav-item ld-nav-has-dropdown" ref={contactDropdownRef}>
                    <button
                      type="button"
                      className={`ld-nav-link ${isActive || contactMenuOpen ? 'is-active' : ''}`}
                      aria-haspopup="menu"
                      aria-expanded={contactMenuOpen}
                      onClick={() => {
                        setActiveNav(item.id);
                        setContactMenuOpen((prev) => !prev);
                      }}
                    >
                      <span>{item.label}</span>
                      <span className={`ld-nav-chevron ${contactMenuOpen ? 'is-open' : ''}`}>
                        <ChevronDownIcon />
                      </span>
                    </button>

                    {contactMenuOpen && (
                      <ul className="ld-nav-dropdown-menu" role="menu">
                        {item.dropdownItems.map((sub) => (
                          <li key={sub.id} role="none">
                            <a
                              href={sub.href}
                              role="menuitem"
                              className="ld-nav-dropdown-link"
                              onClick={() => setContactMenuOpen(false)}
                            >
                              {sub.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              }
              return (
                <li key={item.id} className="ld-nav-item">
                  <a
                    href={item.href || '#home'}
                    className={`ld-nav-link ${
                      (item.id === 'read-newspaper' && currentPage === 'read-newspaper') ||
                      (item.id === 'games' && currentPage === 'games') ||
                      (item.id === 'know-writers' && currentPage === 'know-writers') ||
                      (item.id === 'announcements' && currentPage === 'announcements') ||
                      (currentPage === 'home' && isActive)
                        ? 'is-active'
                        : ''
                    }`}
                    onClick={(e) => {
                      setActiveNav(item.id);
                      setContactMenuOpen(false);
                      if (item.id === 'read-newspaper') {
                        e.preventDefault();
                        onNavigate?.('read-newspaper', '#read-newspaper');
                      } else if (item.id === 'games') {
                        e.preventDefault();
                        onNavigate?.('games', '#games');
                      } else if (item.id === 'know-writers') {
                        e.preventDefault();
                        onNavigate?.('know-writers', '#know-writers');
                      } else if (item.id === 'announcements') {
                        e.preventDefault();
                        onNavigate?.('announcements', '#announcements');
                      } else if (currentPage !== 'home') {
                        onNavigate?.('home', item.href || '#home');
                      }
                    }}
                  >
                    <span>{item.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="ld-nav-actions">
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

            {user ? (
              <div className="ld-nav-user-pill">
                <span className="ld-nav-user-name" title={user.email}>
                  {user.name}
                </span>
                <button
                  type="button"
                  className="ld-nav-logout-btn"
                  onClick={onLogout}
                >
                  {t.signOut}
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="ld-nav-auth-btn"
                onClick={onOpenAuth}
              >
                {t.signIn}
              </button>
            )}
          </div>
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
      {currentPage === 'home' && (() => {
        const desktopUrl =
          currentSlide.bgImageUrl ||
          homeConfig.bgImageUrl ||
          '/Vintage Library Bookshelf Background.png';
        const desktopIsVideo = currentSlide.bgMediaType === 'video';
        const hasMobileCustom = Boolean(currentSlide.mobileBgImageUrl);
        const mobileUrl = hasMobileCustom ? currentSlide.mobileBgImageUrl : desktopUrl;
        const mobileIsVideo = hasMobileCustom
          ? currentSlide.mobileBgMediaType === 'video'
          : desktopIsVideo;

        return (
        <section className="ld-hero-section" aria-label={t.heroAria}>
        <div className="ld-container">
          <div
            className="ld-hero-frame"
            style={{
              '--hero-bg-desktop': desktopIsVideo ? 'none' : `url('${desktopUrl}')`,
              '--hero-bg-mobile': mobileIsVideo ? 'none' : `url('${mobileUrl}')`,
            }}
          >
            {desktopIsVideo && (
              <video
                src={desktopUrl}
                autoPlay
                muted
                loop
                playsInline
                className="ld-hero-bg-video is-desktop"
              />
            )}
            {mobileIsVideo && (
              <video
                src={mobileUrl}
                autoPlay
                muted
                loop
                playsInline
                className="ld-hero-bg-video is-mobile"
              />
            )}
            <div className="ld-hero-card" key={`content-${currentSlide.id}`}>
              <h1 className="ld-hero-title">
                <span
                  className="ld-hero-title-highlight"
                  style={
                    currentSlide.colors?.titleHighlight
                      ? { color: currentSlide.colors.titleHighlight }
                      : undefined
                  }
                >
                  {currentSlide.titleHighlight}
                </span>{' '}
                <span
                  className="ld-hero-title-main"
                  style={
                    currentSlide.colors?.titleMain
                      ? { color: currentSlide.colors.titleMain }
                      : undefined
                  }
                >
                  {currentSlide.titleMain}
                </span>
              </h1>

              <p
                className="ld-hero-subtitle"
                style={
                  currentSlide.colors?.subtitle
                    ? { color: currentSlide.colors.subtitle }
                    : undefined
                }
              >
                <span>{currentSlide.subtitleLine1}</span>{' '}
                <span>{currentSlide.subtitleLine2}</span>
              </p>

              <a
                href="#featured-story"
                className="ld-hero-cta"
                style={{
                  ...(currentSlide.colors?.buttonBg
                    ? { backgroundColor: currentSlide.colors.buttonBg }
                    : {}),
                  ...(currentSlide.colors?.buttonText
                    ? { color: currentSlide.colors.buttonText }
                    : {}),
                }}
              >
                <span>{currentSlide.cta}</span>
                <span className="ld-cta-arrow">
                  <ArrowRightIcon />
                </span>
              </a>
            </div>
          </div>

          <div className="ld-hero-controls-bar">
            <button
              type="button"
              className="ld-hero-ctrl-btn"
              aria-label={t.prevSlideAria}
              onClick={() => setActiveSlide((prev) => (prev - 1 + slideCount) % slideCount)}
            >
              <ArrowLeftIcon />
            </button>

            <div className="ld-hero-dots" role="tablist" aria-label={t.slidesAria}>
              {slidesToRender.map((slide, index) => (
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

            <button
              type="button"
              className="ld-hero-ctrl-btn"
              aria-label={t.nextSlideAria}
              onClick={() => setActiveSlide((prev) => (prev + 1) % slideCount)}
            >
              <ArrowRightIcon />
            </button>

            <button
              type="button"
              className="ld-hero-ctrl-btn"
              aria-label={isPaused ? 'Play slideshow' : 'Pause slideshow'}
              aria-pressed={isPaused}
              onClick={() => setIsPaused((prev) => !prev)}
            >
              {isPaused ? <PlayIcon /> : <PauseIcon />}
            </button>
          </div>
        </div>
      </section>
        );
      })()}
    </div>
  );
}
