import { useEffect, useState } from 'react';
import './adBannerSection.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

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
  const [ads, setAds] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let ignore = false;
    fetch(`${API_BASE}/api/ads`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!ignore && Array.isArray(json?.ads)) {
          setAds(json.ads);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!ignore) setLoaded(true);
      });
    return () => {
      ignore = true;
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
                    loading="lazy"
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
