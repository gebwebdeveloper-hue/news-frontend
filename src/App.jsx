import { useCallback, useEffect, useState } from 'react';
import Hero from './components/hero';
import ReadNewspaper from './components/readNewspaper';
import DiscussionCenter from './components/discussionCenter';
import PopularSections from './components/popularSections';
import ActionCards from './components/actionCards';
import AdvertiseSection from './components/advertiseSection';
import GamesSection from './components/gamesSection';
import KnowWriters from './components/knowWriters';
import AuthModal from './components/AuthModal';
import Footer from './components/footer';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const TOKEN_KEY = 'ld_auth_token';

function getPageFromHash() {
  if (window.location.hash === '#read-newspaper') return 'read-newspaper';
  if (window.location.hash === '#games') return 'games';
  if (window.location.hash === '#know-writers') return 'know-writers';
  return 'home';
}

function App() {
  const [langCode, setLangCode] = useState('bn');
  const [currentPage, setCurrentPage] = useState(getPageFromHash);
  const [advertiseOpen, setAdvertiseOpen] = useState(false);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '');
  const [user, setUser] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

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
    const onHashChange = () => {
      setCurrentPage(getPageFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = (page, hash) => {
    setCurrentPage(page);
    if (page === 'read-newspaper' || page === 'games' || page === 'know-writers') {
      window.location.hash = hash || `#${page}`;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.location.hash = hash || '#home';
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
        />
      ) : currentPage === 'games' ? (
        <GamesSection langCode={langCode} onBackHome={() => navigateTo('home', '#home')} />
      ) : currentPage === 'know-writers' ? (
        <KnowWriters langCode={langCode} onBackHome={() => navigateTo('home', '#home')} />
      ) : (
        <>
          <DiscussionCenter langCode={langCode} />
          <PopularSections langCode={langCode} />
          <ActionCards langCode={langCode} onOpenAdvertise={handleOpenAdvertise} />
          <AdvertiseSection
            langCode={langCode}
            isOpen={advertiseOpen}
            onClose={() => setAdvertiseOpen(false)}
          />
        </>
      )}
      <Footer langCode={langCode} />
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
