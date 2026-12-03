import { useState } from 'react';
import Hero from './components/hero';
import DiscussionCenter from './components/discussionCenter';
import PopularSections from './components/popularSections';
import ActionCards from './components/actionCards';
import Footer from './components/footer';

function App() {
  const [langCode, setLangCode] = useState('bn');

  return (
    <main>
      <Hero langCode={langCode} onLangChange={setLangCode} />
      <DiscussionCenter langCode={langCode} />
      <PopularSections langCode={langCode} />
      <ActionCards langCode={langCode} />
      <Footer langCode={langCode} />
    </main>
  );
}

export default App;
