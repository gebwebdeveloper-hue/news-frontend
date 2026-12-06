import { useEffect, useState } from 'react';
import Hero from './components/hero';
import ReadNewspaper from './components/readNewspaper';
import DiscussionCenter from './components/discussionCenter';
import PopularSections from './components/popularSections';
import ActionCards from './components/actionCards';
import AdvertiseSection from './components/advertiseSection';
import GamesSection from './components/gamesSection';
import Footer from './components/footer';

function App() {
  const [langCode, setLangCode] = useState('bn');
  const [currentPage, setCurrentPage] = useState(() =>
    window.location.hash === '#read-newspaper' ? 'read-newspaper' : 'home'
  );

  useEffect(() => {
    const onHashChange = () => {
      setCurrentPage(window.location.hash === '#read-newspaper' ? 'read-newspaper' : 'home');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = (page, hash) => {
    setCurrentPage(page);
    if (page === 'read-newspaper') {
      window.location.hash = '#read-newspaper';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.location.hash = hash || '#home';
    }
  };

  return (
    <main>
      <Hero
        langCode={langCode}
        onLangChange={setLangCode}
        currentPage={currentPage}
        onNavigate={navigateTo}
      />
      {currentPage === 'read-newspaper' ? (
        <ReadNewspaper langCode={langCode} onBackHome={() => navigateTo('home', '#home')} />
      ) : (
        <>
          <DiscussionCenter langCode={langCode} />
          <AdvertiseSection langCode={langCode} />
          <PopularSections langCode={langCode} />
          <ActionCards langCode={langCode} />
          <GamesSection langCode={langCode} />
        </>
      )}
      <Footer langCode={langCode} />
    </main>
  );
}

export default App;
