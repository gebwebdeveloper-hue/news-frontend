import { useState } from 'react';
import Hero from './components/hero';
import DiscussionCenter from './components/discussionCenter';
import PopularSections from './components/popularSections';
import ActionCards from './components/actionCards';
import AdvertiseSection from './components/advertiseSection';
import GamesSection from './components/gamesSection';
import Footer from './components/footer';

function App() {
  const [langCode, setLangCode] = useState('bn');

  return (
    <main>
      <Hero langCode={langCode} onLangChange={setLangCode} />
      <DiscussionCenter langCode={langCode} />
      <AdvertiseSection langCode={langCode} />
      <PopularSections langCode={langCode} />
      <ActionCards langCode={langCode} />
      <GamesSection langCode={langCode} />
      <Footer langCode={langCode} />
    </main>
  );
}

export default App;
