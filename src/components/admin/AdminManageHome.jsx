import { useEffect, useState } from 'react';
import HeroImageCropModal from './HeroImageCropModal';
import './AdminManageHome.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const DEFAULT_BG_URL = '/Vintage Library Bookshelf Background.png';

export default function AdminManageHome({ adminToken }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ message: '', error: '' });

  const [fallbackBgUrl, setFallbackBgUrl] = useState(DEFAULT_BG_URL);
  const [bgFiles, setBgFiles] = useState({});
  const [bgPreviews, setBgPreviews] = useState({});
  const [resetBgMap, setResetBgMap] = useState({});
  const [cropModalOpen, setCropModalOpen] = useState(false);

  const [slides, setSlides] = useState([]);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [editLang, setEditLang] = useState('en');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE}/api/home`, { cache: 'no-store' });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to load home settings');
        if (!cancelled) {
          setFallbackBgUrl(json.bgImageUrl || DEFAULT_BG_URL);
          setSlides(Array.isArray(json.slides) ? json.slides : []);
        }
      } catch (err) {
        if (!cancelled) {
          setStatus({ message: '', error: err.message });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const urls = {};
    Object.entries(bgFiles).forEach(([idx, file]) => {
      if (file) urls[idx] = URL.createObjectURL(file);
    });
    setBgPreviews(urls);
    return () => {
      Object.values(urls).forEach((u) => URL.revokeObjectURL(u));
    };
  }, [bgFiles]);

  useEffect(() => {
    if (!status.message) return;
    const timer = setTimeout(() => {
      setStatus((prev) => ({ ...prev, message: '' }));
    }, 5000);
    return () => clearTimeout(timer);
  }, [status.message]);

  const currentSlide = slides[activeSlideIdx];
  const currentFields = currentSlide?.[editLang] || {
    titleHighlight: '',
    titleMain: '',
    subtitleLine1: '',
    subtitleLine2: '',
    cta: '',
  };

  const updateField = (field, value) => {
    setSlides((prev) =>
      prev.map((slide, idx) =>
        idx === activeSlideIdx
          ? {
              ...slide,
              [editLang]: {
                ...slide[editLang],
                [field]: value,
              },
            }
          : slide
      )
    );
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus({ message: '', error: '' });
    try {
      const formData = new FormData();
      formData.append('slides', JSON.stringify(slides));

      const resetIndices = Object.entries(resetBgMap)
        .filter(([, shouldReset]) => shouldReset)
        .map(([idx]) => Number(idx));
      if (resetIndices.length > 0) {
        formData.append('resetBgIndices', JSON.stringify(resetIndices));
      }

      Object.entries(bgFiles).forEach(([idx, file]) => {
        if (file) {
          formData.append(`bgImage_${idx}`, file);
        }
      });

      const res = await fetch(`${API_BASE}/api/home/admin`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save home page');

      setFallbackBgUrl(json.bgImageUrl || DEFAULT_BG_URL);
      setSlides(json.slides || slides);
      setBgFiles({});
      setResetBgMap({});
      setStatus({ message: json.message || 'Home page updated successfully.', error: '' });
    } catch (err) {
      setStatus({ message: '', error: err.message });
    } finally {
      setSaving(false);
    }
  };

  const activeBgFile = bgFiles[activeSlideIdx] || null;
  const activeResetBg = Boolean(resetBgMap[activeSlideIdx]);
  const activePreviewBg = activeResetBg
    ? DEFAULT_BG_URL
    : bgPreviews[activeSlideIdx] || currentSlide?.bgImageUrl || fallbackBgUrl;

  if (loading) {
    return (
      <div className="ld-adm-card">
        <p className="ld-adm-empty">Loading Home page settings...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="ld-adm-home">
      <div className="ld-adm-card">
        <div className="ld-adm-card-head ld-adm-home-head">
          <div>
            <h3>Slide {activeSlideIdx + 1} Background Image</h3>
            <p className="ld-adm-card-sub">
              Each slide has its own background image. Select a slide below to upload or edit its image.
            </p>
          </div>

          <div className="ld-adm-home-bg-actions">
            <div className="ld-adm-filter-pills" role="tablist" aria-label="Select slide image">
              {slides.map((slide, idx) => (
                <button
                  key={slide.id || idx}
                  type="button"
                  role="tab"
                  aria-selected={activeSlideIdx === idx}
                  className={`ld-adm-filter-pill ${activeSlideIdx === idx ? 'is-selected' : ''}`}
                  onClick={() => setActiveSlideIdx(idx)}
                >
                  Slide {idx + 1}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="ld-adm-btn-secondary"
              onClick={() => setCropModalOpen(true)}
            >
              {activeBgFile ? 'Change / Crop Image' : 'Upload New Image'}
            </button>

            <button
              type="button"
              className="ld-adm-btn-secondary"
              onClick={() => {
                setBgFiles((prev) => ({ ...prev, [activeSlideIdx]: null }));
                setResetBgMap((prev) => ({ ...prev, [activeSlideIdx]: true }));
              }}
            >
              Reset Default
            </button>
          </div>
        </div>

        <div
          className="ld-adm-home-preview"
          style={{ backgroundImage: `url('${activePreviewBg}')` }}
        >
          <div className="ld-adm-home-preview-overlay">
            <h4>
              <span className="is-red">{currentFields.titleHighlight}</span>{' '}
              <span>{currentFields.titleMain}</span>
            </h4>
            <p>
              {currentFields.subtitleLine1} {currentFields.subtitleLine2}
            </p>
            <span className="ld-adm-home-preview-cta">{currentFields.cta || 'Read More'} →</span>
          </div>
        </div>

        {activeBgFile && (
          <p className="ld-adm-home-file-note">
            Slide {activeSlideIdx + 1} image selected: <strong>{activeBgFile.name}</strong> (click
            Save Home Page below to publish)
          </p>
        )}
        {activeResetBg && (
          <p className="ld-adm-home-file-note">
            Slide {activeSlideIdx + 1} background will reset to default when you save.
          </p>
        )}
      </div>

      <div className="ld-adm-card">
        <div className="ld-adm-card-head ld-adm-home-head">
          <div>
            <h3>Hero Taglines &amp; Slides</h3>
            <p className="ld-adm-card-sub">
              Edit the headline, tagline, and button label for Slide {activeSlideIdx + 1} in English and Bengali.
            </p>
          </div>

          <div className="ld-adm-home-switchers">
            <div className="ld-adm-filter-pills" role="tablist" aria-label="Select slide">
              {slides.map((slide, idx) => (
                <button
                  key={slide.id || idx}
                  type="button"
                  role="tab"
                  aria-selected={activeSlideIdx === idx}
                  className={`ld-adm-filter-pill ${activeSlideIdx === idx ? 'is-selected' : ''}`}
                  onClick={() => setActiveSlideIdx(idx)}
                >
                  Slide {idx + 1}
                </button>
              ))}
            </div>

            <div className="ld-adm-filter-pills" role="tablist" aria-label="Select language">
              <button
                type="button"
                role="tab"
                aria-selected={editLang === 'en'}
                className={`ld-adm-filter-pill ${editLang === 'en' ? 'is-selected' : ''}`}
                onClick={() => setEditLang('en')}
              >
                English
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={editLang === 'bn'}
                className={`ld-adm-filter-pill ${editLang === 'bn' ? 'is-selected' : ''}`}
                onClick={() => setEditLang('bn')}
              >
                বাংলা
              </button>
            </div>
          </div>
        </div>

        {currentSlide && (
          <div className="ld-adm-home-fields">
            <label className="ld-adm-field">
              <span>Title Highlight (Crimson)</span>
              <input
                type="text"
                value={currentFields.titleHighlight}
                onChange={(e) => updateField('titleHighlight', e.target.value)}
                placeholder="e.g. New Horizons"
              />
            </label>

            <label className="ld-adm-field">
              <span>Title Main</span>
              <input
                type="text"
                value={currentFields.titleMain}
                onChange={(e) => updateField('titleMain', e.target.value)}
                placeholder="e.g. in Creative Writing..."
              />
            </label>

            <label className="ld-adm-field">
              <span>Tagline Line 1</span>
              <input
                type="text"
                value={currentFields.subtitleLine1}
                onChange={(e) => updateField('subtitleLine1', e.target.value)}
                placeholder="e.g. Voices of Writers —"
              />
            </label>

            <label className="ld-adm-field">
              <span>Tagline Line 2</span>
              <input
                type="text"
                value={currentFields.subtitleLine2}
                onChange={(e) => updateField('subtitleLine2', e.target.value)}
                placeholder="e.g. Heritage, Culture & Reflection"
              />
            </label>

            <label className="ld-adm-field ld-adm-home-span">
              <span>Button Text (CTA)</span>
              <input
                type="text"
                value={currentFields.cta}
                onChange={(e) => updateField('cta', e.target.value)}
                placeholder="e.g. Browse All Sections"
              />
            </label>
          </div>
        )}

        {status.message && <p className="ld-adm-alert is-success">{status.message}</p>}
        {status.error && <p className="ld-adm-alert is-error">{status.error}</p>}

        <div className="ld-adm-home-footer">
          <button type="submit" className="ld-adm-btn-primary" disabled={saving}>
            {saving && <span className="ld-adm-spinner" aria-hidden="true" />}
            <span>{saving ? 'Saving Changes...' : 'Save Home Page'}</span>
          </button>
        </div>
      </div>

      <HeroImageCropModal
        isOpen={cropModalOpen}
        onClose={() => setCropModalOpen(false)}
        previewSlide={currentFields}
        onApply={(croppedFile) => {
          setBgFiles((prev) => ({ ...prev, [activeSlideIdx]: croppedFile }));
          setResetBgMap((prev) => ({ ...prev, [activeSlideIdx]: false }));
        }}
      />
    </form>
  );
}
