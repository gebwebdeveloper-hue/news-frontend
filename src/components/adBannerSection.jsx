import { useEffect, useState } from 'react';
import './adBannerSection.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const ADS_CACHE_KEY = 'ld_cached_ads_v1';

function readCachedAds() {
  try {
    const raw = sessionStorage.getItem(ADS_CACHE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeCachedAds(ads) {
  try {
    sessionStorage.setItem(ADS_CACHE_KEY, JSON.stringify(ads));
  } catch {
    // Ignore storage quota errors
  }
}

const LABELS = {
  bn: {
    sectionAria: 'বিজ্ঞাপন',
    badge: 'বিজ্ঞাপন',
    placeholderTitle: 'আপনার ব্র্যান্ড, বই বা অনুষ্ঠানের বিজ্ঞাপন দিন',
    placeholderSub: 'লেখক দর্পণের মাসিক পাঠক সমাজের কাছে পৌঁছে যান — প্রিন্ট ও ডিজিটাল বিজ্ঞাপনের জন্য যোগাযোগ করুন।',
    placeholderBtn: 'বিজ্ঞাপন দিন →',
  },
  en: {
    sectionAria: 'Advertisement',
    badge: 'Sponsored',
    placeholderTitle: 'Promote Your Brand, Books, or Cultural Events',
    placeholderSub: 'Reach our engaged Bengali literary readership across print and digital editions.',
    placeholderBtn: 'Advertise With Us →',
  },
};

export default function AdBannerSection({ langCode = 'bn', onOpenAdvertise }) {
  const t = LABELS[langCode] || LABELS.bn;
  const [ads, setAds] = useState(readCachedAds);
  const [loaded, setLoaded] = useState(() => readCachedAds().length > 0);

  useEffect(() => {
    let ignore = false;
    let retryTimer;

    const loadAds = async (attempt = 0) => {
      try {
        const res = await fetch(`${API_BASE}/api/ads`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (!ignore && Array.isArray(json?.ads)) {
          setAds(json.ads);
          writeCachedAds(json.ads);
          setLoaded(true);
        }
      } catch {
        if (ignore) return;
        if (attempt < 2) {
          retryTimer = setTimeout(() => loadAds(attempt + 1), (attempt + 1) * 1500);
        } else {
          setLoaded(true);
        }
      }
    };

    loadAds(0);
    return () => {
      ignore = true;
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, []);

  return (
    <section className="ld-ad-banner-section" aria-label={t.sectionAria}>
      <div className="ld-container">
        {ads.length > 0 ? (
          <div className={`ld-ad-banner-grid ${ads.length === 1 ? 'is-single' : ''}`}>
            {ads.map((ad) => {
              const cardBody = (
                <>
                  <span className="ld-ad-banner-badge">{t.badge}</span>
                  <img
                    src={ad.imageUrl}
                    alt={ad.title || t.sectionAria}
                    className="ld-ad-banner-img"
                  />
                  {(ad.title || ad.subtitle) && (
                    <div className="ld-ad-banner-caption">
                      {ad.title && <h3>{ad.title}</h3>}
                      {ad.subtitle && <p>{ad.subtitle}</p>}
                    </div>
                  )}
                </>
              );

              if (ad.linkUrl) {
                return (
                  <a
                    key={ad._id}
                    href={ad.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ld-ad-banner-card is-clickable"
                  >
                    {cardBody}
                  </a>
                );
              }

              return (
                <div key={ad._id} className="ld-ad-banner-card">
                  {cardBody}
                </div>
              );
            })}
          </div>
        ) : (
          loaded && (
            <div className="ld-ad-placeholder-card">
              <div className="ld-ad-placeholder-text">
                <span className="ld-ad-banner-badge is-inline">{t.badge}</span>
                <h3>{t.placeholderTitle}</h3>
                <p>{t.placeholderSub}</p>
              </div>
              {onOpenAdvertise && (
                <button
                  type="button"
                  className="ld-ad-placeholder-btn"
                  onClick={onOpenAdvertise}
                >
                  {t.placeholderBtn}
                </button>
              )}
            </div>
          )
        )}
      </div>
    </section>
  );
}
