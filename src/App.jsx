import { useState } from 'react';
import Hero from './components/hero';
import LatestNews from './components/latestNews';
import SpecialReports from './components/specialReports';
import OpinionEditorial from './components/opinionEditorial';
import Newsletter from './components/newsletter';
import Footer from './components/footer';

function App() {
  const [langCode, setLangCode] = useState('bn');

  return (
    <main>
      <Hero langCode={langCode} onLangChange={setLangCode} />
      <LatestNews langCode={langCode} />
      <SpecialReports langCode={langCode} />
      <OpinionEditorial langCode={langCode} />
      <Newsletter langCode={langCode} />
      <Footer langCode={langCode} />
    </main>
  );
}

export default App;
