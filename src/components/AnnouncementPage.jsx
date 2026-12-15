import { useEffect, useMemo, useState } from 'react';
import './AnnouncementPage.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const CONTENT = {
  bn: {
    backHome: 'হোমে ফিরুন',
    backToList: 'সকল ঘোষণা',
    sectionAria: 'ঘোষণা ও বিজ্ঞপ্তি',
    headerTitle: 'ঘোষণা ও বিজ্ঞপ্তি',
    headerTag: 'সর্বশেষ নোটিশ বোর্ড',
    leadText:
      'লেখক দর্পণের সাম্প্রতিক ঘোষণা, বিশেষ সংখ্যা প্রকাশের তথ্য, প্রতিযোগিতা ও গুরুত্বপূর্ণ বিজ্ঞপ্তি এখানে দেখুন।',
    searchPlaceholder: 'ঘোষণা খুঁজুন...',
    allCategories: 'সকল বিভাগ',
    pinnedBadge: 'গুরুত্বপূর্ণ',
    publishedLabel: 'প্রকাশিত:',
    viewBtn: 'দেখুন →',
    viewImage: 'ছবি বড় করে দেখুন',
    viewPdf: 'পিডিএফ দেখুন / ডাউনলোড',
    openLink: 'বিস্তারিত লিঙ্ক',
    loading: 'ঘোষণা লোড হচ্ছে...',
    empty: 'এই মুহূর্তে কোনো সক্রিয় ঘোষণা নেই।',
    noResults: 'অনুসন্ধান অনুযায়ী কোনো ঘোষণা পাওয়া যায়নি।',
    errorLoad: 'ঘোষণা লোড করা যায়নি। অনুগ্রহ করে পরে আবার চেষ্টা করুন।',
  },
  en: {
    backHome: 'Back to Home',
    backToList: 'All Announcements',
    sectionAria: 'Announcements & Notices',
    headerTitle: 'Announcements',
    headerTag: 'Official Notice Board',
    leadText:
      'Stay updated with Lekhak Darpan’s latest notices, special edition releases, literary contests, and editorial updates.',
    searchPlaceholder: 'Search announcements...',
    allCategories: 'All Categories',
    pinnedBadge: 'Pinned',
    publishedLabel: 'Published:',
    viewBtn: 'View →',
    viewImage: 'View Full Image',
    viewPdf: 'View / Download PDF',
    openLink: 'Open Link',
    loading: 'Loading announcements...',
    empty: 'There are no active announcements at the moment.',
    noResults: 'No announcements match your search.',
    errorLoad: 'Failed to load announcements. Please try again later.',
  },
};

function formatDate(dateStr, langCode) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '';
  try {
    return d.toLocaleDateString(langCode === 'bn' ? 'bn-IN' : 'en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return d.toISOString().slice(0, 10);
  }
}

export default function AnnouncementPage({ langCode = 'bn', onBackHome }) {
  const t = CONTENT[langCode] || CONTENT.bn;
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedId, setSelectedId] = useState(null);
  const [lightboxUrl, setLightboxUrl] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`${API_BASE}/api/announcements`);
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || t.errorLoad);
        if (active) setAnnouncements(Array.isArray(json.announcements) ? json.announcements : []);
      } catch (err) {
        if (active) setError(err.message || t.errorLoad);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [t.errorLoad]);

  const localizedItems = useMemo(() => {
    const fallbackLang = langCode === 'bn' ? 'en' : 'bn';
    return announcements.map((item) => {
      const primary = item[langCode] || {};
      const fallback = item[fallbackLang] || {};
      return {
        ...item,
        title: primary.title || fallback.title || '',
        summary: primary.summary || fallback.summary || '',
        body: primary.body || fallback.body || '',
        category: primary.category || fallback.category || '',
        linkLabel: primary.linkLabel || fallback.linkLabel || t.openLink,
      };
    });
  }, [announcements, langCode, t.openLink]);

  const categories = useMemo(() => {
    const set = new Set();
    localizedItems.forEach((item) => {
      if (item.category) set.add(item.category);
    });
    return Array.from(set);
  }, [localizedItems]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return localizedItems.filter((item) => {
      if (selectedCategory !== 'ALL' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.body.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [localizedItems, query, selectedCategory]);

  const selectedItem = useMemo(
    () => localizedItems.find((item) => item._id === selectedId) || null,
    [localizedItems, selectedId]
  );

  return (
    <section className="ld-announcements-section" aria-label={t.sectionAria}>
      <div className="ld-container">
        <div className="ld-announcements-topbar">
          <button type="button" className="ld-announcements-back-btn" onClick={onBackHome}>
            <span aria-hidden="true">←</span>
            <span>{t.backHome}</span>
          </button>
        </div>

        <div className="ld-announcements-card">
          <div className="ld-announcements-header">
            <div className="ld-announcements-title-wrap">
              <span className="ld-announcements-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 11v2a2 2 0 0 0 2 2h2l5 4V5L7 9H5a2 2 0 0 0-2 2z" />
                  <path d="M16 8.5a5 5 0 0 1 0 7" />
                  <path d="M19 6a8.5 8.5 0 0 1 0 12" />
                </svg>
              </span>
              <h1 className="ld-announcements-heading">{t.headerTitle}</h1>
            </div>
            <span className="ld-announcements-tag">{t.headerTag}</span>
          </div>

          <div className="ld-announcements-body">
            {selectedItem ? (
              <div className="ld-announcement-detail">
                <button
                  type="button"
                  className="ld-announcements-back-btn ld-announcement-list-back"
                  onClick={() => setSelectedId(null)}
                >
                  <span aria-hidden="true">←</span>
                  <span>{t.backToList}</span>
                </button>

                <article
                  className={`ld-announcement-item is-detail ${
                    selectedItem.isPinned ? 'is-pinned' : ''
                  }`}
                >
                  <div className="ld-announcement-meta">
                    <div className="ld-announcement-badges">
                      {selectedItem.isPinned && (
                        <span className="ld-announcement-pin">{t.pinnedBadge}</span>
                      )}
                      {selectedItem.category && (
                        <span className="ld-announcement-cat">{selectedItem.category}</span>
                      )}
                    </div>
                    <time className="ld-announcement-date" dateTime={selectedItem.publishedAt}>
                      {t.publishedLabel}{' '}
                      {formatDate(selectedItem.publishedAt || selectedItem.createdAt, langCode)}
                    </time>
                  </div>

                  <h2 className="ld-announcement-title">{selectedItem.title}</h2>
                  {selectedItem.summary && (
                    <p className="ld-announcement-summary">{selectedItem.summary}</p>
                  )}
                  {selectedItem.body && (
                    <div className="ld-announcement-body-text">{selectedItem.body}</div>
                  )}

                  {selectedItem.attachmentUrl && selectedItem.attachmentType === 'image' && (
                    <div className="ld-announcement-image-wrap">
                      <img
                        src={selectedItem.attachmentUrl}
                        alt={selectedItem.title}
                        className="ld-announcement-image"
                        onClick={() => setLightboxUrl(selectedItem.attachmentUrl)}
                      />
                      <button
                        type="button"
                        className="ld-announcement-action-btn"
                        onClick={() => setLightboxUrl(selectedItem.attachmentUrl)}
                      >
                        {t.viewImage}
                      </button>
                    </div>
                  )}

                  {((selectedItem.attachmentUrl && selectedItem.attachmentType === 'pdf') ||
                    selectedItem.linkUrl) && (
                    <div className="ld-announcement-actions">
                      {selectedItem.attachmentUrl && selectedItem.attachmentType === 'pdf' && (
                        <a
                          href={selectedItem.attachmentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ld-announcement-action-btn is-primary"
                        >
                          {t.viewPdf}
                        </a>
                      )}
                      {selectedItem.linkUrl && (
                        <a
                          href={selectedItem.linkUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ld-announcement-action-btn"
                        >
                          {selectedItem.linkLabel || t.openLink} →
                        </a>
                      )}
                    </div>
                  )}
                </article>
              </div>
            ) : (
              <>
                <div className="ld-announcements-toolbar">
                  <p className="ld-announcements-lead">{t.leadText}</p>
                  <div className="ld-announcements-controls">
                    <input
                      type="search"
                      className="ld-announcements-search"
                      placeholder={t.searchPlaceholder}
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                    {categories.length > 0 && (
                      <select
                        className="ld-announcements-filter"
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        aria-label={t.allCategories}
                      >
                        <option value="ALL">{t.allCategories}</option>
                        {categories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>

                {loading ? (
                  <div className="ld-announcements-state">{t.loading}</div>
                ) : error ? (
                  <div className="ld-announcements-state is-error">{error}</div>
                ) : localizedItems.length === 0 ? (
                  <div className="ld-announcements-state">{t.empty}</div>
                ) : filteredItems.length === 0 ? (
                  <div className="ld-announcements-state">{t.noResults}</div>
                ) : (
                  <div className="ld-announcements-list">
                    {filteredItems.map((item) => (
                      <article
                        key={item._id}
                        className={`ld-announcement-item ${item.isPinned ? 'is-pinned' : ''}`}
                      >
                        <div className="ld-announcement-meta">
                          <div className="ld-announcement-badges">
                            {item.isPinned && (
                              <span className="ld-announcement-pin">{t.pinnedBadge}</span>
                            )}
                            {item.category && (
                              <span className="ld-announcement-cat">{item.category}</span>
                            )}
                          </div>
                          <time className="ld-announcement-date" dateTime={item.publishedAt}>
                            {t.publishedLabel}{' '}
                            {formatDate(item.publishedAt || item.createdAt, langCode)}
                          </time>
                        </div>

                        <h2 className="ld-announcement-title">{item.title}</h2>
                        {item.summary && <p className="ld-announcement-summary">{item.summary}</p>}

                        <div className="ld-announcement-actions">
                          <button
                            type="button"
                            className="ld-announcement-action-btn is-primary"
                            onClick={() => setSelectedId(item._id)}
                          >
                            {t.viewBtn}
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {lightboxUrl && (
        <div
          className="ld-announcement-lightbox"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxUrl('')}
        >
          <button
            type="button"
            className="ld-announcement-lightbox-close"
            onClick={() => setLightboxUrl('')}
            aria-label="Close"
          >
            ✕
          </button>
          <img
            src={lightboxUrl}
            alt=""
            className="ld-announcement-lightbox-img"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </section>
  );
}
