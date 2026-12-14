import { useEffect, useState } from 'react';
import HeroImageCropModal from './HeroImageCropModal';
import './AdminManageHome.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const DEFAULT_BG_URL = '/Vintage Library Bookshelf Background.png';
const DEFAULT_COLORS = {
  titleHighlight: '#a31116',
  titleMain: '#17120d',
  subtitle: '#3a2c1e',
  buttonBg: '#b23612',
  buttonText: '#fffaf0',
};

export default function AdminManageHome({ adminToken }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ message: '', error: '' });

  const [fallbackBgUrl, setFallbackBgUrl] = useState(DEFAULT_BG_URL);
  const [bgFiles, setBgFiles] = useState({});
  const [bgPreviews, setBgPreviews] = useState({});
  const [resetBgMap, setResetBgMap] = useState({});
  const [mobileBgFiles, setMobileBgFiles] = useState({});
  const [mobileBgPreviews, setMobileBgPreviews] = useState({});
  const [resetMobileBgMap, setResetMobileBgMap] = useState({});
  const [cropTarget, setCropTarget] = useState(null); // null | 'desktop' | 'mobile'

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
    const urls = {};
    Object.entries(mobileBgFiles).forEach(([idx, file]) => {
      if (file) urls[idx] = URL.createObjectURL(file);
    });
    setMobileBgPreviews(urls);
    return () => {
      Object.values(urls).forEach((u) => URL.revokeObjectURL(u));
    };
  }, [mobileBgFiles]);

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
  const currentColors = {
    ...DEFAULT_COLORS,
    ...(currentSlide?.colors || {}),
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

  const updateColor = (colorKey, value) => {
    setSlides((prev) =>
      prev.map((slide, idx) =>
        idx === activeSlideIdx
          ? {
              ...slide,
              colors: {
                ...DEFAULT_COLORS,
                ...(slide.colors || {}),
                [colorKey]: value,
              },
            }
          : slide
      )
    );
  };

  const resetColors = () => {
    setSlides((prev) =>
      prev.map((slide, idx) =>
        idx === activeSlideIdx
          ? {
              ...slide,
              colors: { ...DEFAULT_COLORS },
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

      const resetMobileIndices = Object.entries(resetMobileBgMap)
        .filter(([, shouldReset]) => shouldReset)
        .map(([idx]) => Number(idx));
      if (resetMobileIndices.length > 0) {
        formData.append('resetMobileBgIndices', JSON.stringify(resetMobileIndices));
      }

      Object.entries(mobileBgFiles).forEach(([idx, file]) => {
        if (file) {
          formData.append(`mobileBgImage_${idx}`, file);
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
      setMobileBgFiles({});
      setResetMobileBgMap({});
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
  const activeDesktopMediaType = activeResetBg
    ? 'image'
    : activeBgFile
    ? activeBgFile.type.startsWith('video/')
      ? 'video'
      : 'image'
    : currentSlide?.bgMediaType || 'image';

  const activeMobileBgFile = mobileBgFiles[activeSlideIdx] || null;
  const activeResetMobileBg = Boolean(resetMobileBgMap[activeSlideIdx]);
  const hasCustomMobileBg =
    !activeResetMobileBg && Boolean(mobileBgPreviews[activeSlideIdx] || currentSlide?.mobileBgImageUrl);
  const activeMobilePreviewBg = activeResetMobileBg
    ? activePreviewBg
    : mobileBgPreviews[activeSlideIdx] || currentSlide?.mobileBgImageUrl || activePreviewBg;
  const activeMobileMediaType = activeResetMobileBg
    ? activeDesktopMediaType
    : activeMobileBgFile
    ? activeMobileBgFile.type.startsWith('video/')
      ? 'video'
      : 'image'
    : currentSlide?.mobileBgImageUrl
    ? currentSlide?.mobileBgMediaType || 'image'
    : activeDesktopMediaType;

  if (loading) {
    return (
      <div className="ld-adm-card">
        <p className="ld-adm-empty">Loading Home page settings...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="ld-adm-home">
      {/* Desktop Background Card */}
      <div className="ld-adm-card">
        <div className="ld-adm-card-head ld-adm-home-head">
          <div>
            <h3>Slide {activeSlideIdx + 1} Desktop Background (1200 × 460)</h3>
            <p className="ld-adm-card-sub">
              Each slide has its own desktop banner image. Select a slide to upload or edit.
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
              onClick={() => setCropTarget('desktop')}
            >
              {activeDesktopMediaType === 'image' ? 'Adjust / Upload Desktop' : 'Upload Desktop'}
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
          className="ld-adm-home-preview is-clickable"
          role="button"
          tabIndex={0}
          title="Click to adjust or change desktop image"
          onClick={() => setCropTarget('desktop')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setCropTarget('desktop');
            }
          }}
          style={
            activeDesktopMediaType === 'image'
              ? { backgroundImage: `url('${activePreviewBg}')` }
              : undefined
          }
        >
          {activeDesktopMediaType === 'video' && (
            <video
              src={activePreviewBg}
              autoPlay
              muted
              loop
              playsInline
              className="ld-adm-home-preview-video"
            />
          )}
          <div className="ld-adm-home-preview-overlay">
            <h4>
              <span style={{ color: currentColors.titleHighlight }}>{currentFields.titleHighlight}</span>{' '}
              <span style={{ color: currentColors.titleMain }}>{currentFields.titleMain}</span>
            </h4>
            <p style={{ color: currentColors.subtitle }}>
              {currentFields.subtitleLine1} {currentFields.subtitleLine2}
            </p>
            <span
              className="ld-adm-home-preview-cta"
              style={{
                backgroundColor: currentColors.buttonBg,
                color: currentColors.buttonText,
              }}
            >
              {currentFields.cta || 'Read More'} →
            </span>
          </div>
        </div>

        {activeBgFile && (
          <p className="ld-adm-home-file-note">
            Desktop image ready: <strong>{activeBgFile.name}</strong> (save below to publish)
          </p>
        )}
        {activeResetBg && (
          <p className="ld-adm-home-file-note">
            Desktop background will reset to default when you save.
          </p>
        )}
      </div>

      {/* Mobile Background Card */}
      <div className="ld-adm-card">
        <div className="ld-adm-card-head ld-adm-home-head">
          <div>
            <h3>Slide {activeSlideIdx + 1} Mobile Background (640 × 720)</h3>
            <p className="ld-adm-card-sub">
              Optional portrait image for mobile screens. Falls back to the desktop image if not set.
            </p>
          </div>

          <div className="ld-adm-home-bg-actions">
            <button
              type="button"
              className="ld-adm-btn-secondary"
              onClick={() => setCropTarget('mobile')}
            >
              {activeMobileMediaType === 'image' ? 'Adjust / Upload Mobile' : 'Upload Mobile'}
            </button>
            <button
              type="button"
              className="ld-adm-btn-secondary"
              onClick={() => {
                setMobileBgFiles((prev) => ({ ...prev, [activeSlideIdx]: null }));
                setResetMobileBgMap((prev) => ({ ...prev, [activeSlideIdx]: true }));
              }}
            >
              Reset Default
            </button>
          </div>
        </div>

        <div className="ld-adm-home-mobile-frame">
          <div
            className="ld-adm-home-preview is-mobile-preview is-clickable"
            role="button"
            tabIndex={0}
            title="Click to adjust or change mobile image"
            onClick={() => setCropTarget('mobile')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setCropTarget('mobile');
              }
            }}
            style={
              activeMobileMediaType === 'image'
                ? { backgroundImage: `url('${activeMobilePreviewBg}')` }
                : undefined
            }
          >
            {activeMobileMediaType === 'video' && (
              <video
                src={activeMobilePreviewBg}
                autoPlay
                muted
                loop
                playsInline
                className="ld-adm-home-preview-video"
              />
            )}
            <div className="ld-adm-home-preview-overlay">
              <h4>
                <span style={{ color: currentColors.titleHighlight }}>{currentFields.titleHighlight}</span>{' '}
                <span style={{ color: currentColors.titleMain }}>{currentFields.titleMain}</span>
              </h4>
              <p style={{ color: currentColors.subtitle }}>
                {currentFields.subtitleLine1} {currentFields.subtitleLine2}
              </p>
              <span
                className="ld-adm-home-preview-cta"
                style={{
                  backgroundColor: currentColors.buttonBg,
                  color: currentColors.buttonText,
                }}
              >
                {currentFields.cta || 'Read More'} →
              </span>
            </div>
          </div>
        </div>

        {!hasCustomMobileBg && !activeResetMobileBg && (
          <p className="ld-adm-home-file-note">
            Using desktop image on mobile. Upload a mobile image for portrait framing.
          </p>
        )}
        {activeMobileBgFile && (
          <p className="ld-adm-home-file-note">
            Mobile image ready: <strong>{activeMobileBgFile.name}</strong> (save below to publish)
          </p>
        )}
        {activeResetMobileBg && (
          <p className="ld-adm-home-file-note">
            Mobile image will fall back to desktop image when you save.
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

            <div className="ld-adm-home-colors-wrap ld-adm-home-span">
              <div className="ld-adm-home-colors-head">
                <div>
                  <strong>Text &amp; Button Colours (Slide {activeSlideIdx + 1})</strong>
                  <span>Customize colours to match this slide&apos;s background image.</span>
                </div>
                <button type="button" className="ld-adm-btn-secondary" onClick={resetColors}>
                  Reset Colours
                </button>
              </div>
              <div className="ld-adm-home-colors-grid">
                <label className="ld-adm-color-field">
                  <span>Highlight Title</span>
                  <div className="ld-adm-color-input-row">
                    <input
                      type="color"
                      value={currentColors.titleHighlight}
                      onChange={(e) => updateColor('titleHighlight', e.target.value)}
                    />
                    <code>{currentColors.titleHighlight}</code>
                  </div>
                </label>

                <label className="ld-adm-color-field">
                  <span>Main Title</span>
                  <div className="ld-adm-color-input-row">
                    <input
                      type="color"
                      value={currentColors.titleMain}
                      onChange={(e) => updateColor('titleMain', e.target.value)}
                    />
                    <code>{currentColors.titleMain}</code>
                  </div>
                </label>

                <label className="ld-adm-color-field">
                  <span>Tagline Text</span>
                  <div className="ld-adm-color-input-row">
                    <input
                      type="color"
                      value={currentColors.subtitle}
                      onChange={(e) => updateColor('subtitle', e.target.value)}
                    />
                    <code>{currentColors.subtitle}</code>
                  </div>
                </label>

                <label className="ld-adm-color-field">
                  <span>Button Background</span>
                  <div className="ld-adm-color-input-row">
                    <input
                      type="color"
                      value={currentColors.buttonBg}
                      onChange={(e) => updateColor('buttonBg', e.target.value)}
                    />
                    <code>{currentColors.buttonBg}</code>
                  </div>
                </label>

                <label className="ld-adm-color-field">
                  <span>Button Text</span>
                  <div className="ld-adm-color-input-row">
                    <input
                      type="color"
                      value={currentColors.buttonText}
                      onChange={(e) => updateColor('buttonText', e.target.value)}
                    />
                    <code>{currentColors.buttonText}</code>
                  </div>
                </label>
              </div>
            </div>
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
        isOpen={Boolean(cropTarget)}
        variant={cropTarget || 'desktop'}
        initialImageUrl={
          cropTarget === 'mobile'
            ? activeMobileMediaType === 'image'
              ? activeMobilePreviewBg
              : ''
            : activeDesktopMediaType === 'image'
            ? activePreviewBg
            : ''
        }
        onClose={() => setCropTarget(null)}
        previewSlide={currentFields}
        previewColors={currentColors}
        onChangeColor={updateColor}
        onChangeField={updateField}
        editLang={editLang}
        onChangeLang={setEditLang}
        onApply={(croppedFile) => {
          if (cropTarget === 'mobile') {
            setMobileBgFiles((prev) => ({ ...prev, [activeSlideIdx]: croppedFile }));
            setResetMobileBgMap((prev) => ({ ...prev, [activeSlideIdx]: false }));
          } else {
            setBgFiles((prev) => ({ ...prev, [activeSlideIdx]: croppedFile }));
            setResetBgMap((prev) => ({ ...prev, [activeSlideIdx]: false }));
          }
        }}
      />
    </form>
  );
}
