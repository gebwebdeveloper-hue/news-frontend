import { useCallback, useEffect, useState } from 'react';
// import { useLayoutEffect, useRef } from 'react';
import Hero from './components/hero';
// import BookScrollStory from './components/BookScrollStory';
import ReadNewspaper from './components/readNewspaper';
import DiscussionCenter from './components/discussionCenter';
import ActionCards from './components/actionCards';
import AdBannerSection from './components/adBannerSection';
import AdvertiseSection from './components/advertiseSection';
import GamesSection from './components/gamesSection';
import KnowWriters from './components/knowWriters';
import AnnouncementPage from './components/AnnouncementPage';
import SubscriptionPage from './components/SubscriptionPage';
import AdminPanel from './components/AdminPanel';
import AuthModal from './components/AuthModal';
import Footer from './components/footer';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const TOKEN_KEY = 'ld_auth_token';

function getPageFromHash() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const hash = window.location.hash;

  if (path === '/admin' || hash === '#admin') return 'admin';
  if (path === '/read-newspaper' || hash === '#read-newspaper') return 'read-newspaper';
  if (path === '/games' || hash === '#games') return 'games';
  if (path === '/know-writers' || hash === '#know-writers') return 'know-writers';
  if (path === '/announcements' || hash === '#announcements') return 'announcements';
  if (path === '/subscription' || hash === '#subscription') return 'subscription';
  return 'home';
}

function App() {
  const [langCode, setLangCode] = useState('bn');
  const [currentPage, setCurrentPage] = useState(getPageFromHash);
  const [advertiseOpen, setAdvertiseOpen] = useState(false);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '');
  const [user, setUser] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [selectedEditionDate, setSelectedEditionDate] = useState('');
  // Temporarily disabled book scroll intro animation
  // const [showBookStory, setShowBookStory] = useState(() => getPageFromHash() === 'home');
  // const [revealStage, setRevealStage] = useState(() =>
  //   getPageFromHash() === 'home' ? 'waiting' : 'ready'
  // );
  // const pendingScrollAdjustRef = useRef(null);
  //
  // const handleBookStoryReveal = useCallback(() => {
  //   setRevealStage('revealing');
  // }, []);
  //
  // const handleBookStoryComplete = useCallback((removedHeight) => {
  //   pendingScrollAdjustRef.current = Math.max(0, window.scrollY - removedHeight);
  //   setShowBookStory(false);
  //   setRevealStage('revealing');
  // }, []);
  //
  // useLayoutEffect(() => {
  //   if (pendingScrollAdjustRef.current !== null) {
  //     const targetY = pendingScrollAdjustRef.current;
  //     pendingScrollAdjustRef.current = null;
  //     window.scrollTo({ top: targetY, behavior: 'instant' });
  //   }
  // }, [showBookStory]);
  const revealStage = 'ready';

  useEffect(() => {
    if (currentPage !== 'home' || revealStage === 'waiting') return undefined;

    const selector =
      '.ld-discussion-card, .ld-issue-card, .ld-action-card, .ld-ad-banner-card, .ld-ad-placeholder-card, .ld-footer';
    const elements = Array.from(document.querySelectorAll(selector));
    if (elements.length === 0) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      elements.forEach((el) => el.classList.add('is-in-view'));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    elements.forEach((el) => observer.observe(el));

    const container = document.querySelector('.ld-home-sections');
    let mutationObserver;
    if (container && typeof MutationObserver !== 'undefined') {
      mutationObserver = new MutationObserver(() => {
        container.querySelectorAll(selector).forEach((el) => {
          if (!el.classList.contains('is-in-view')) {
            observer.observe(el);
          }
        });
      });
      mutationObserver.observe(container, { childList: true, subtree: true });
    }

    return () => {
      observer.disconnect();
      mutationObserver?.disconnect();
    };
  }, [currentPage, revealStage]);

  const fetchMe = useCallback(async (authToken) => {
    if (!authToken) {
      setUser(null);
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/api/auth/me`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (!res.ok) {
        localStorage.removeItem(TOKEN_KEY);
        setToken('');
        setUser(null);
        return;
      }
      const json = await res.json();
      setUser(json.user);
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    fetchMe(token);
  }, [token, fetchMe]);

  useEffect(() => {
    const onRouteChange = () => {
      setCurrentPage(getPageFromHash());
    };
    window.addEventListener('hashchange', onRouteChange);
    window.addEventListener('popstate', onRouteChange);
    return () => {
      window.removeEventListener('hashchange', onRouteChange);
      window.removeEventListener('popstate', onRouteChange);
    };
  }, []);

  const navigateTo = (page, hash) => {
    setCurrentPage(page);
    if (page === 'admin') {
      window.history.pushState({}, '', '/admin');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (
      page === 'read-newspaper' ||
      page === 'games' ||
      page === 'know-writers' ||
      page === 'announcements' ||
      page === 'subscription'
    ) {
      window.history.pushState({}, '', `/${page}`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      if (window.location.pathname !== '/') {
        window.history.pushState({}, '', `/${hash || '#home'}`);
      } else {
        window.location.hash = hash || '#home';
      }
    }
  };

  const handleOpenAdvertise = () => {
    setAdvertiseOpen(true);
    setTimeout(() => {
      document.getElementById('advertise')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const handleAuthSuccess = (json) => {
    localStorage.setItem(TOKEN_KEY, json.token);
    setToken(json.token);
    setUser(json.user);
    setAuthModalOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken('');
    setUser(null);
  };

  if (currentPage === 'admin') {
    return <AdminPanel onBackHome={() => navigateTo('home', '#home')} />;
  }

  return (
    <main>
      {/* {showBookStory && currentPage === 'home' && (
        <BookScrollStory
          langCode={langCode}
          onReveal={handleBookStoryReveal}
          onComplete={handleBookStoryComplete}
        />
      )} */}
      <div className={`ld-home-shell is-${revealStage}`}>
        <Hero
          langCode={langCode}
          onLangChange={setLangCode}
          currentPage={currentPage}
          onNavigate={navigateTo}
          user={user}
          onOpenAuth={() => setAuthModalOpen(true)}
          onLogout={handleLogout}
        />
        {currentPage === 'read-newspaper' ? (
          <ReadNewspaper
            langCode={langCode}
            onBackHome={() => navigateTo('home', '#home')}
            token={token}
            user={user}
            onOpenAuth={() => setAuthModalOpen(true)}
            onLogout={handleLogout}
            refreshUser={() => fetchMe(token)}
            initialDate={selectedEditionDate}
          />
        ) : currentPage === 'games' ? (
          <GamesSection
            langCode={langCode}
            onBackHome={() => navigateTo('home', '#home')}
            user={user}
            token={token}
            onOpenAuth={() => setAuthModalOpen(true)}
          />
        ) : currentPage === 'know-writers' ? (
          <KnowWriters langCode={langCode} onBackHome={() => navigateTo('home', '#home')} />
        ) : currentPage === 'announcements' ? (
          <AnnouncementPage langCode={langCode} onBackHome={() => navigateTo('home', '#home')} />
        ) : currentPage === 'subscription' ? (
          <SubscriptionPage
            langCode={langCode}
            onBackHome={() => navigateTo('home', '#home')}
            onNavigateRead={() => navigateTo('read-newspaper', '#read-newspaper')}
            onOpenEdition={(date) => {
              setSelectedEditionDate(date);
              navigateTo('read-newspaper', '#read-newspaper');
            }}
            user={user}
            token={token}
            onOpenAuth={() => setAuthModalOpen(true)}
            refreshUser={() => fetchMe(token)}
          />
        ) : (
          <div className="ld-home-sections">
            <DiscussionCenter langCode={langCode} />
            <ActionCards langCode={langCode} onOpenAdvertise={handleOpenAdvertise} />
            <AdBannerSection langCode={langCode} onOpenAdvertise={handleOpenAdvertise} />
            <AdvertiseSection
              langCode={langCode}
              isOpen={advertiseOpen}
              onClose={() => setAdvertiseOpen(false)}
            />
          </div>
        )}
        <Footer
          langCode={langCode}
          onNavigate={navigateTo}
          onOpenAdvertise={handleOpenAdvertise}
        />
      </div>
      <AuthModal
        isOpen={authModalOpen}
        langCode={langCode}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />
    </main>
  );
}

export default App;
