import { useEffect, useMemo, useState } from 'react';
import './knowWriters.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const CONTENT = {
  bn: {
    backHome: 'হোমে ফিরুন',
    backToList: 'সকল লেখকের তালিকা',
    sectionAria: 'লেখক পরিচিতি',
    headerTitle: 'লেখক পরিচিতি',
    headerTag: 'সাহিত্যিক ও লেখকবৃন্দ',
    leadText: 'যেকোনো লেখকের নামের ওপর ক্লিক করে তাঁর বিস্তারিত পরিচিতি, ঠিকানা, ইমেইল ও প্রকাশিত রচনার লিঙ্ক দেখুন।',
    searchPlaceholder: 'লেখকের নাম দিয়ে খুঁজুন...',
    noResults: 'কোনো লেখক পাওয়া যায়নি।',
    viewProfile: 'বিস্তারিত দেখুন →',
    labels: {
      name: 'নাম',
      address: 'ঠিকানা',
      email: 'ইমেইল',
      about: 'লেখক সম্পর্কে',
      tags: 'রচনা ও গ্রন্থসমূহ',
    },
    writers: [
      {
        id: 'anirban-debbarma',
        name: 'অনির্বাণ দেববর্মা',
        address: 'কৃষ্ণনগর, আগরতলা, ত্রিপুরা – ৭৯৯০০১',
        email: 'anirban.debbarma@lekhakdarpan.in',
        photo: '',
        about:
          'ত্রিপুরার লোকসংস্কৃতি, ইতিহাস ও আধুনিক বাংলা কথাসাহিত্যের বিশিষ্ট গবেষক ও প্রাবন্ধিক। দীর্ঘ দুই দশক ধরে উত্তর-পূর্ব ভারতের সাহিত্য পত্রিকায় নিয়মিত লিখে চলেছেন।',
        tags: [
          { label: 'রাজমালা ও ত্রিপুরার ইতিহাস (গ্রন্থ)', href: '#books-rajmala' },
          { label: 'গোমতী তীরের উপাখ্যান (গল্প)', href: '#lekha-gomati' },
          { label: 'উত্তর-পূর্বের লোকগাথা (প্রবন্ধ)', href: '#lekha-folklore' },
        ],
      },
      {
        id: 'madhumita-chakraborty',
        name: 'মধুমিতা চক্রবর্তী',
        address: 'কলেজ টিলা, আগরতলা, ত্রিপুরা – ৭৯৯০০৪',
        email: 'madhumita.c@lekhakdarpan.in',
        photo: '',
        about:
          'সমসাময়িক বাংলা কবিতা ও ছোটগল্পের পরিচিত মুখ। তাঁর লেখায় নাগরিক জীবন, প্রকৃতি এবং মানুষের অন্তর্গত অনুভব গভীরভাবে উঠে আসে।',
        tags: [
          { label: 'মেঘলা বিকেলের চিঠি (কাব্যগ্রন্থ)', href: '#books-meghla' },
          { label: 'শরতের নীরবতা (কবিতা)', href: '#lekha-sharat' },
          { label: 'ফিরে আসার গল্প (ছোটগল্প)', href: '#lekha-phire-asha' },
        ],
      },
      {
        id: 'subrata-bhattacharjee',
        name: 'সুব্রত ভট্টাচার্য',
        address: 'ধর্মনগর, উত্তর ত্রিপুরা – ৭৯৯২৫০',
        email: 'subrata.b@lekhakdarpan.in',
        photo: '',
        about:
          'সাহিত্য সমালোচক, অনুবাদক ও প্রাবন্ধিক। বাংলা ও ইংরেজি সাহিত্যের তুলনামূলক আলোচনা এবং তরুণ লেখকদের দিকনির্দেশনায় তাঁর অবদান উল্লেখযোগ্য।',
        tags: [
          { label: 'সময়ের দর্পণে সাহিত্য (প্রবন্ধ সংকলন)', href: '#books-somoyer-dorpon' },
          { label: 'আধুনিক কবিতার ভাষা (সমালোচনা)', href: '#lekha-kobitar-bhasha' },
          { label: 'অনুবাদ গল্প: দূর দিগন্ত', href: '#lekha-dur-digonto' },
        ],
      },
      {
        id: 'indrani-sarkar',
        name: 'ইন্দ্রাণী সরকার',
        address: 'উদয়পুর, গোমতী জেলা, ত্রিপুরা – ৭৯৯১২0',
        email: 'indrani.s@lekhakdarpan.in',
        photo: '',
        about:
          'কথাসাহিত্যিক ও শিশুসাহিত্যিক। ত্রিপুরার গ্রামীণ সমাজ, ঐতিহ্য এবং কিশোরপাঠ্য অ্যাডভেঞ্চার গল্প রচনায় বিশেষভাবে সমাদৃত।',
        tags: [
          { label: 'সবুজ পাহাড়ের রহস্য (কিশোর উপন্যাস)', href: '#books-sobuj-pahar' },
          { label: 'ভোরের পাখি (ছোটগল্প)', href: '#lekha-bhorer-pakhi' },
          { label: 'মাটির গন্ধ (ধারাবাহিক গল্প)', href: '#lekha-matir-gondho' },
        ],
      },
    ],
  },
  en: {
    backHome: 'Back to Home',
    backToList: 'All Writers',
    sectionAria: 'Know Writers',
    headerTitle: 'Know Writers',
    headerTag: 'Authors & Contributors',
    leadText: 'Click on any writer’s name to view their full profile, address, email, and links to their books and writings.',
    searchPlaceholder: 'Search writer by name...',
    noResults: 'No writers found.',
    viewProfile: 'View Profile →',
    labels: {
      name: 'Name',
      address: 'Address',
      email: 'Mail ID',
      about: 'About Author',
      tags: 'Books & Writings',
    },
    writers: [
      {
        id: 'anirban-debbarma',
        name: 'Anirban Debbarma',
        address: 'Krishnanagar, Agartala, Tripura – 799001',
        email: 'anirban.debbarma@lekhakdarpan.in',
        photo: '',
        about:
          'Researcher and essayist specializing in Tripura’s folk culture, history, and modern Bengali fiction. He has been contributing to Northeast Indian literary journals for over two decades.',
        tags: [
          { label: 'Rajmala & History of Tripura (Book)', href: '#books-rajmala' },
          { label: 'Tales of the Gomati Bank (Story)', href: '#lekha-gomati' },
          { label: 'Folklore of the Northeast (Essay)', href: '#lekha-folklore' },
        ],
      },
      {
        id: 'madhumita-chakraborty',
        name: 'Madhumita Chakraborty',
        address: 'College Tilla, Agartala, Tripura – 799004',
        email: 'madhumita.c@lekhakdarpan.in',
        photo: '',
        about:
          'A prominent voice in contemporary Bengali poetry and short fiction, exploring urban life, nature, and quiet human emotions.',
        tags: [
          { label: 'Letters of a Cloudy Afternoon (Poetry Book)', href: '#books-meghla' },
          { label: 'Silence of Autumn (Poem)', href: '#lekha-sharat' },
          { label: 'Story of Return (Short Story)', href: '#lekha-phire-asha' },
        ],
      },
      {
        id: 'subrata-bhattacharjee',
        name: 'Subrata Bhattacharjee',
        address: 'Dharmanagar, North Tripura – 799250',
        email: 'subrata.b@lekhakdarpan.in',
        photo: '',
        about:
          'Literary critic, translator, and essayist known for comparative studies in Bengali and English literature and mentoring emerging writers.',
        tags: [
          { label: 'Literature in the Mirror of Time (Essays)', href: '#books-somoyer-dorpon' },
          { label: 'Language of Modern Poetry (Criticism)', href: '#lekha-kobitar-bhasha' },
          { label: 'Translated Story: Distant Horizon', href: '#lekha-dur-digonto' },
        ],
      },
      {
        id: 'indrani-sarkar',
        name: 'Indrani Sarkar',
        address: 'Udaipur, Gomati District, Tripura – 799120',
        email: 'indrani.s@lekhakdarpan.in',
        photo: '',
        about:
          'Fiction writer and children’s author celebrated for stories rooted in Tripura’s rural heritage and young-adult adventures.',
        tags: [
          { label: 'Mystery of the Green Hills (Novel)', href: '#books-sobuj-pahar' },
          { label: 'Morning Bird (Short Story)', href: '#lekha-bhorer-pakhi' },
          { label: 'Scent of the Soil (Serial Story)', href: '#lekha-matir-gondho' },
        ],
      },
    ],
  },
};

function QuillIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z" />
      <line x1="16" y1="8" x2="2" y2="22" />
      <line x1="17.5" y1="15" x2="9" y2="15" />
    </svg>
  );
}

function AuthorAvatar({ name, photo }) {
  if (photo) {
    return <img src={photo} alt={name} className="ld-writer-photo" />;
  }
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('');

  return (
    <div className="ld-writer-avatar-fallback" aria-hidden="true">
      <span>{initials}</span>
    </div>
  );
}

export default function KnowWriters({ langCode = 'bn', onBackHome }) {
  const t = CONTENT[langCode] || CONTENT.bn;
  const [selectedWriterId, setSelectedWriterId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [remoteWriters, setRemoteWriters] = useState(null);

  useEffect(() => {
    let ignore = false;
    fetch(`${API_BASE}/api/writers`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!ignore && Array.isArray(json?.writers)) {
          setRemoteWriters(json.writers);
        }
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, []);

  const writersList = useMemo(() => {
    if (!remoteWriters) return t.writers;
    const otherLang = langCode === 'bn' ? 'en' : 'bn';
    return remoteWriters.map((w) => {
      const primary = w[langCode] || {};
      const fallback = w[otherLang] || {};
      return {
        id: w._id || w.slug,
        name: primary.name || fallback.name || '',
        address: primary.address || fallback.address || '',
        email: w.email || '',
        photo: w.photo || '',
        about: primary.about || fallback.about || '',
        tags:
          Array.isArray(primary.tags) && primary.tags.length > 0
            ? primary.tags
            : Array.isArray(fallback.tags)
            ? fallback.tags
            : [],
      };
    });
  }, [remoteWriters, langCode, t.writers]);

  const filteredWriters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return writersList;
    return writersList.filter((w) => w.name.toLowerCase().includes(q));
  }, [writersList, searchQuery]);

  const selectedWriter = useMemo(
    () => writersList.find((w) => w.id === selectedWriterId) || null,
    [writersList, selectedWriterId]
  );

  return (
    <section id="know-writers" className="ld-writers-section" aria-label={t.sectionAria}>
      <div className="ld-container">
        {onBackHome && (
          <div className="ld-writers-topbar">
            <button type="button" className="ld-writers-back-btn" onClick={onBackHome}>
              ← {t.backHome}
            </button>
          </div>
        )}

        <div className="ld-writers-card">
          <header className="ld-writers-header">
            <div className="ld-writers-title-wrap">
              <span className="ld-writers-icon">
                <QuillIcon />
              </span>
              <h2 className="ld-writers-heading">{t.headerTitle}</h2>
            </div>
            <span className="ld-writers-tag">{t.headerTag}</span>
          </header>

          <div className="ld-writers-body">
            {selectedWriter ? (
              <div className="ld-writer-detail">
                <button
                  type="button"
                  className="ld-writer-list-back-btn"
                  onClick={() => setSelectedWriterId(null)}
                >
                  ← {t.backToList}
                </button>

                <div className="ld-writer-profile-grid">
                  <div className="ld-writer-photo-col">
                    <AuthorAvatar name={selectedWriter.name} photo={selectedWriter.photo} />
                  </div>

                  <div className="ld-writer-info-col">
                    <div className="ld-writer-meta-row">
                      <span className="ld-writer-meta-label">{t.labels.name}</span>
                      <h3 className="ld-writer-name">{selectedWriter.name}</h3>
                    </div>

                    <div className="ld-writer-meta-row">
                      <span className="ld-writer-meta-label">{t.labels.address}</span>
                      <p className="ld-writer-meta-val">{selectedWriter.address}</p>
                    </div>

                    <div className="ld-writer-meta-row">
                      <span className="ld-writer-meta-label">{t.labels.email}</span>
                      <a
                        href={`mailto:${selectedWriter.email}`}
                        className="ld-writer-email-link"
                      >
                        {selectedWriter.email}
                      </a>
                    </div>

                    <div className="ld-writer-meta-row">
                      <span className="ld-writer-meta-label">{t.labels.about}</span>
                      <p className="ld-writer-about">{selectedWriter.about}</p>
                    </div>

                    <div className="ld-writer-meta-row">
                      <span className="ld-writer-meta-label">{t.labels.tags}</span>
                      <div className="ld-writer-tags">
                        {selectedWriter.tags.map((tag) => (
                          <a key={tag.label} href={tag.href} className="ld-writer-tag-link">
                            {tag.label}
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="ld-writers-toolbar">
                  <p className="ld-writers-lead">{t.leadText}</p>
                  <input
                    type="search"
                    className="ld-writers-search"
                    placeholder={t.searchPlaceholder}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    aria-label={t.searchPlaceholder}
                  />
                </div>

                {filteredWriters.length === 0 ? (
                  <p className="ld-writers-empty">{t.noResults}</p>
                ) : (
                  <div className="ld-writers-grid">
                    {filteredWriters.map((writer) => (
                      <button
                        key={writer.id}
                        type="button"
                        className="ld-writer-name-card"
                        onClick={() => setSelectedWriterId(writer.id)}
                      >
                        <AuthorAvatar name={writer.name} photo={writer.photo} />
                        <div className="ld-writer-card-text">
                          <span className="ld-writer-card-name">{writer.name}</span>
                          <span className="ld-writer-card-cta">{t.viewProfile}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
