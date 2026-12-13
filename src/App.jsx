import { useCallback, useEffect, useState } from 'react';
import Hero from './components/hero';
import ReadNewspaper from './components/readNewspaper';
import DiscussionCenter from './components/discussionCenter';
import ActionCards from './components/actionCards';
import AdBannerSection from './components/adBannerSection';
import AdvertiseSection from './components/advertiseSection';
import GamesSection from './components/gamesSection';
import KnowWriters from './components/knowWriters';
import SubscriptionPage from './components/SubscriptionPage';
import AdminPanel from './components/AdminPanel';
import AuthModal from './components/AuthModal';
import Footer from './components/footer';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const TOKEN_KEY = 'ld_auth_token';

function getPageFromHash() {
  if (window.location.pathname === '/admin' || window.location.hash === '#admin') return 'admin';
  if (window.location.hash === '#read-newspaper') return 'read-newspaper';
  if (window.location.hash === '#games') return 'games';
  if (window.location.hash === '#know-writers') return 'know-writers';
  if (window.location.hash === '#subscription') return 'subscription';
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
      page === 'subscription'
    ) {
      if (window.location.pathname !== '/') {
        window.history.pushState({}, '', `/${hash || `#${page}`}`);
      } else {
        window.location.hash = hash || `#${page}`;
      }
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
        <>
          <DiscussionCenter langCode={langCode} />
          <ActionCards langCode={langCode} onOpenAdvertise={handleOpenAdvertise} />
          <AdBannerSection langCode={langCode} onOpenAdvertise={handleOpenAdvertise} />
          <AdvertiseSection
            langCode={langCode}
            isOpen={advertiseOpen}
            onClose={() => setAdvertiseOpen(false)}
          />
        </>
      )}
      <Footer
        langCode={langCode}
        onNavigate={navigateTo}
        onOpenAdvertise={handleOpenAdvertise}
      />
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
