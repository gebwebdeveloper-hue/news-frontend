import { useEffect, useRef, useState } from 'react';

const PRESETS = {
  desktop: {
    width: 1200,
    height: 460,
    label: '1200 × 460 px',
    ratioLabel: '2.6:1 landscape',
    title: 'Upload & Crop Desktop Hero Background',
  },
  mobile: {
    width: 640,
    height: 720,
    label: '640 × 720 px',
    ratioLabel: '8:9 portrait (mobile)',
    title: 'Upload & Crop Mobile Hero Background',
  },
  banner: {
    width: 1200,
    height: 360,
    label: '1200 × 360 px',
    ratioLabel: '10:3 landscape (billboard)',
    title: 'Upload & Crop Desktop Newspaper Banner',
  },
  bannerMobile: {
    width: 640,
    height: 720,
    label: '640 × 720 px',
    ratioLabel: '8:9 portrait (mobile banner)',
    title: 'Upload & Crop Mobile Newspaper Banner',
  },
  cover: {
    width: 600,
    height: 800,
    label: '600 × 800 px',
    ratioLabel: '3:4 portrait (cover)',
    title: 'Upload & Crop Newspaper Cover Page',
  },
  adBanner: {
    width: 1200,
    height: 280,
    label: '1200 × 280 px',
    ratioLabel: '30:7 landscape (home ad banner)',
    title: 'Upload & Adjust Home Ad Banner',
  },
};
const MAX_BYTES = 5 * 1024 * 1024;
const MAX_VIDEO_BYTES = 100 * 1024 * 1024;

export default function HeroImageCropModal({
  isOpen,
  variant = 'desktop',
  acceptVideo = true,
  initialImageUrl = '',
  onClose,
  onApply,
  previewSlide,
  previewColors,
  onChangeColor,
  onChangeField,
  editLang = 'en',
  onChangeLang,
}) {
  const preset = PRESETS[variant] || PRESETS.desktop;
  const TARGET_WIDTH = preset.width;
  const TARGET_HEIGHT = preset.height;
  const fileInputRef = useRef(null);
  const frameRef = useRef(null);
  const imgRef = useRef(null);
  const dragRef = useRef({ active: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  const [sourceUrl, setSourceUrl] = useState('');
  const [sourceFile, setSourceFile] = useState(null);
  const [mediaType, setMediaType] = useState('image');
  const [naturalSize, setNaturalSize] = useState({ w: 0, h: 0 });
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [showOverlay, setShowOverlay] = useState(true);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    return () => {
      if (sourceUrl && sourceUrl.startsWith('blob:')) {
        URL.revokeObjectURL(sourceUrl);
      }
    };
  }, [sourceUrl]);

  useEffect(() => {
    if (!isOpen) {
      setSourceUrl('');
      setSourceFile(null);
      setMediaType('image');
      setNaturalSize({ w: 0, h: 0 });
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      setError('');
      return undefined;
    }

    if (!initialImageUrl) return undefined;

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(initialImageUrl);
        if (!res.ok) throw new Error('Fetch failed');
        const blob = await res.blob();
        if (cancelled) return;
        const file = new File([blob], 'existing-image.jpg', {
          type: blob.type || 'image/jpeg',
        });
        const objectUrl = URL.createObjectURL(blob);
        setSourceFile(file);
        setMediaType('image');
        setSourceUrl(objectUrl);
        setZoom(1);
        setOffset({ x: 0, y: 0 });
        setError('');
      } catch {
        if (!cancelled) {
          setSourceFile(null);
          setMediaType('image');
          setSourceUrl(initialImageUrl);
          setZoom(1);
          setOffset({ x: 0, y: 0 });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isOpen, initialImageUrl]);

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    const isImage = file.type.startsWith('image/');
    const isVideo = acceptVideo && file.type.startsWith('video/');
    if (!isImage && !isVideo) {
      setError(
        acceptVideo
          ? 'Please select a valid image (JPG, PNG, WebP) or video (MP4, WebM) file.'
          : 'Please select a valid image (JPG, PNG, WebP) file.'
      );
      return;
    }
    if (isVideo && file.size > MAX_VIDEO_BYTES) {
      setError('Video file exceeds the 100 MB Cloudinary limit. Please choose a smaller video.');
      return;
    }
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    const nextUrl = URL.createObjectURL(file);
    setSourceFile(file);
    setMediaType(isVideo ? 'video' : 'image');
    setSourceUrl(nextUrl);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const clampOffset = (nx, ny, nextZoom = zoom) => {
    if (!frameRef.current || !naturalSize.w || !naturalSize.h) return { x: 0, y: 0 };
    const fw = frameRef.current.clientWidth;
    const fh = frameRef.current.clientHeight;
    const baseScale = Math.max(fw / naturalSize.w, fh / naturalSize.h);
    const drawW = naturalSize.w * baseScale * nextZoom;
    const drawH = naturalSize.h * baseScale * nextZoom;
    const maxX = Math.max(0, (drawW - fw) / 2);
    const maxY = Math.max(0, (drawH - fh) / 2);
    return {
      x: Math.max(-maxX, Math.min(maxX, nx)),
      y: Math.max(-maxY, Math.min(maxY, ny)),
    };
  };

  const handlePointerDown = (e) => {
    if (!sourceUrl) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setOffset(clampOffset(dragRef.current.origX + dx, dragRef.current.origY + dy));
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleZoomChange = (nextZoom) => {
    setZoom(nextZoom);
    setOffset((prev) => clampOffset(prev.x, prev.y, nextZoom));
  };

  const handleApplyCrop = async () => {
    if (mediaType === 'video') {
      if (!sourceFile) {
        setError('Please choose a video first.');
        return;
      }
      onApply(sourceFile, 'video');
      onClose();
      return;
    }
    if (!imgRef.current || !frameRef.current || !naturalSize.w) {
      setError('Please choose an image first.');
      return;
    }

    setApplying(true);
    setError('');
    try {
      const fw = frameRef.current.clientWidth;
      const fh = frameRef.current.clientHeight;
      const baseScale = Math.max(fw / naturalSize.w, fh / naturalSize.h);
      const scale = baseScale * zoom;

      const drawW = naturalSize.w * scale;
      const drawH = naturalSize.h * scale;
      const imgLeftInFrame = (fw - drawW) / 2 + offset.x;
      const imgTopInFrame = (fh - drawH) / 2 + offset.y;

      const srcX = Math.max(0, -imgLeftInFrame / scale);
      const srcY = Math.max(0, -imgTopInFrame / scale);
      const srcW = Math.min(naturalSize.w - srcX, fw / scale);
      const srcH = Math.min(naturalSize.h - srcY, fh / scale);

      const canvas = document.createElement('canvas');
      canvas.width = TARGET_WIDTH;
      canvas.height = TARGET_HEIGHT;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#f3e2c1';
      ctx.fillRect(0, 0, TARGET_WIDTH, TARGET_HEIGHT);
      ctx.drawImage(imgRef.current, srcX, srcY, srcW, srcH, 0, 0, TARGET_WIDTH, TARGET_HEIGHT);

      let quality = 0.9;
      let blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
      while (blob && blob.size > MAX_BYTES && quality > 0.45) {
        quality -= 0.1;
        blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
      }

      if (!blob || blob.size > MAX_BYTES) {
        throw new Error('Cropped image is still over 5 MB. Please choose a smaller image.');
      }

      const croppedFile = new File(
        [blob],
        variant === 'mobile' ? 'hero-mobile-cropped.jpg' : 'hero-bg-cropped.jpg',
        { type: 'image/jpeg' }
      );
      onApply(croppedFile, 'image');
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to crop image');
    } finally {
      setApplying(false);
    }
  };

  const getPreviewImgStyle = () => {
    if (!frameRef.current || !naturalSize.w || !naturalSize.h) return {};
    const fw = frameRef.current.clientWidth || 640;
    const fh = frameRef.current.clientHeight || 245;
    const baseScale = Math.max(fw / naturalSize.w, fh / naturalSize.h);
    const w = naturalSize.w * baseScale * zoom;
    const h = naturalSize.h * baseScale * zoom;
    return {
      width: `${w}px`,
      height: `${h}px`,
      transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
    };
  };

  return (
    <div
      className="ld-adm-modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="ld-adm-crop-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ld-crop-modal-title"
      >
        <div className="ld-adm-modal-head">
          <div>
            <h3 id="ld-crop-modal-title">{preset.title}</h3>
            <p className="ld-adm-card-sub">
              Recommended: <strong>{preset.label}</strong> ({preset.ratioLabel}) &middot; Max:{' '}
              <strong>5 MB (Image)</strong> / <strong>100 MB (Video)</strong>
            </p>
          </div>
          <button
            type="button"
            className="ld-adm-modal-close"
            aria-label="Close"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className="ld-adm-crop-toolbar">
          <label className="ld-adm-btn-secondary ld-adm-upload-label">
            <input
              ref={fileInputRef}
              type="file"
              accept={acceptVideo ? 'image/*,video/*' : 'image/*'}
              onChange={handleFileChange}
            />
            <span>
              {sourceFile
                ? acceptVideo
                  ? 'Choose Different Media'
                  : 'Choose Different Image'
                : acceptVideo
                ? 'Select Image or Video'
                : 'Select Image'}
            </span>
          </label>

          {sourceFile && (
            <span className="ld-adm-crop-file-meta">
              Original: {(sourceFile.size / (1024 * 1024)).toFixed(2)} MB &rarr;{' '}
              {mediaType === 'video' ? (
                <strong>Video (&lt; 100 MB)</strong>
              ) : (
                <strong>{preset.label} (&lt; 5 MB)</strong>
              )}
            </span>
          )}
        </div>

        {!sourceUrl ? (
          <div
            className={`ld-adm-crop-empty ${TARGET_HEIGHT > TARGET_WIDTH ? 'is-mobile' : ''}`}
            style={{ aspectRatio: `${TARGET_WIDTH} / ${TARGET_HEIGHT}` }}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
            }}
          >
            <strong>{acceptVideo ? 'Click to select an image or video' : 'Click to select an image'}</strong>
            <span>
              {acceptVideo
                ? `Images (JPG, PNG, WebP) crop to ${preset.label} (< 5 MB) · Videos (MP4, WebM) up to 100 MB`
                : `Images (JPG, PNG, WebP) crop to ${preset.label} (${preset.ratioLabel}, < 5 MB)`}
            </span>
          </div>
        ) : (
          <>
            <div
              ref={frameRef}
              className={`ld-adm-crop-stage ${TARGET_HEIGHT > TARGET_WIDTH ? 'is-mobile' : ''}`}
              style={{ aspectRatio: `${TARGET_WIDTH} / ${TARGET_HEIGHT}` }}
              onPointerDown={mediaType === 'image' ? handlePointerDown : undefined}
              onPointerMove={mediaType === 'image' ? handlePointerMove : undefined}
              onPointerUp={mediaType === 'image' ? handlePointerUp : undefined}
              onPointerCancel={mediaType === 'image' ? handlePointerUp : undefined}
            >
              {mediaType === 'video' ? (
                <video
                  src={sourceUrl}
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="ld-adm-crop-video"
                />
              ) : (
                <img
                  ref={imgRef}
                  src={sourceUrl}
                  crossOrigin="anonymous"
                  alt="Crop preview"
                  className="ld-adm-crop-img"
                  style={getPreviewImgStyle()}
                  draggable={false}
                  onLoad={(e) => {
                    setNaturalSize({
                      w: e.currentTarget.naturalWidth,
                      h: e.currentTarget.naturalHeight,
                    });
                  }}
                />
              )}

              {showOverlay && previewSlide && (
                <div className="ld-adm-crop-home-overlay" aria-hidden="true">
                  <h4>
                    <span
                      style={
                        previewColors?.titleHighlight
                          ? { color: previewColors.titleHighlight }
                          : undefined
                      }
                    >
                      {previewSlide.titleHighlight}
                    </span>{' '}
                    <span
                      style={
                        previewColors?.titleMain
                          ? { color: previewColors.titleMain }
                          : undefined
                      }
                    >
                      {previewSlide.titleMain}
                    </span>
                  </h4>
                  <p
                    style={
                      previewColors?.subtitle ? { color: previewColors.subtitle } : undefined
                    }
                  >
                    {previewSlide.subtitleLine1} {previewSlide.subtitleLine2}
                  </p>
                  <span
                    className="ld-adm-home-preview-cta"
                    style={{
                      ...(previewColors?.buttonBg
                        ? { backgroundColor: previewColors.buttonBg }
                        : {}),
                      ...(previewColors?.buttonText
                        ? { color: previewColors.buttonText }
                        : {}),
                    }}
                  >
                    {previewSlide.cta || 'Read More'} →
                  </span>
                </div>
              )}

              {mediaType === 'image' && (
                <span className="ld-adm-crop-drag-hint">Drag image to reposition</span>
              )}
            </div>

            <div className="ld-adm-crop-controls">
              {mediaType === 'image' && (
                <label className="ld-adm-crop-zoom">
                  <span>Zoom ({zoom.toFixed(2)}x)</span>
                  <input
                    type="range"
                    min="1"
                    max="3"
                    step="0.05"
                    value={zoom}
                    onChange={(e) => handleZoomChange(Number(e.target.value))}
                  />
                </label>
              )}

              {previewSlide && (
                <label className="ld-adm-crop-toggle">
                  <input
                    type="checkbox"
                    checked={showOverlay}
                    onChange={(e) => setShowOverlay(e.target.checked)}
                  />
                  <span>Preview Home Page Text</span>
                </label>
              )}
            </div>

            {showOverlay && previewSlide && onChangeColor && previewColors && (
              <div className="ld-adm-home-colors-grid" style={{ marginTop: '10px' }}>
                <label className="ld-adm-color-field">
                  <span>Highlight</span>
                  <div className="ld-adm-color-input-row">
                    <input
                      type="color"
                      value={previewColors.titleHighlight}
                      onChange={(e) => onChangeColor('titleHighlight', e.target.value)}
                    />
                    <code>{previewColors.titleHighlight}</code>
                  </div>
                </label>
                <label className="ld-adm-color-field">
                  <span>Title</span>
                  <div className="ld-adm-color-input-row">
                    <input
                      type="color"
                      value={previewColors.titleMain}
                      onChange={(e) => onChangeColor('titleMain', e.target.value)}
                    />
                    <code>{previewColors.titleMain}</code>
                  </div>
                </label>
                <label className="ld-adm-color-field">
                  <span>Tagline</span>
                  <div className="ld-adm-color-input-row">
                    <input
                      type="color"
                      value={previewColors.subtitle}
                      onChange={(e) => onChangeColor('subtitle', e.target.value)}
                    />
                    <code>{previewColors.subtitle}</code>
                  </div>
                </label>
                <label className="ld-adm-color-field">
                  <span>Button Bg</span>
                  <div className="ld-adm-color-input-row">
                    <input
                      type="color"
                      value={previewColors.buttonBg}
                      onChange={(e) => onChangeColor('buttonBg', e.target.value)}
                    />
                    <code>{previewColors.buttonBg}</code>
                  </div>
                </label>
                <label className="ld-adm-color-field">
                  <span>Button Text</span>
                  <div className="ld-adm-color-input-row">
                    <input
                      type="color"
                      value={previewColors.buttonText}
                      onChange={(e) => onChangeColor('buttonText', e.target.value)}
                    />
                    <code>{previewColors.buttonText}</code>
                  </div>
                </label>
              </div>
            )}

            {showOverlay && previewSlide && onChangeField && (
              <div className="ld-adm-home-colors-wrap" style={{ marginTop: '10px' }}>
                <div className="ld-adm-home-colors-head">
                  <strong>Edit Slide Text ({editLang === 'bn' ? 'বাংলা' : 'English'})</strong>
                  {onChangeLang && (
                    <div className="ld-adm-filter-pills" role="tablist" aria-label="Edit language">
                      <button
                        type="button"
                        role="tab"
                        aria-selected={editLang === 'en'}
                        className={`ld-adm-filter-pill ${editLang === 'en' ? 'is-selected' : ''}`}
                        onClick={() => onChangeLang('en')}
                      >
                        English
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={editLang === 'bn'}
                        className={`ld-adm-filter-pill ${editLang === 'bn' ? 'is-selected' : ''}`}
                        onClick={() => onChangeLang('bn')}
                      >
                        বাংলা
                      </button>
                    </div>
                  )}
                </div>
                <div className="ld-adm-home-fields">
                  <label className="ld-adm-field">
                    <span>Title Highlight</span>
                    <input
                      type="text"
                      value={previewSlide.titleHighlight || ''}
                      onChange={(e) => onChangeField('titleHighlight', e.target.value)}
                    />
                  </label>
                  <label className="ld-adm-field">
                    <span>Title Main</span>
                    <input
                      type="text"
                      value={previewSlide.titleMain || ''}
                      onChange={(e) => onChangeField('titleMain', e.target.value)}
                    />
                  </label>
                  <label className="ld-adm-field">
                    <span>Tagline Line 1</span>
                    <input
                      type="text"
                      value={previewSlide.subtitleLine1 || ''}
                      onChange={(e) => onChangeField('subtitleLine1', e.target.value)}
                    />
                  </label>
                  <label className="ld-adm-field">
                    <span>Tagline Line 2</span>
                    <input
                      type="text"
                      value={previewSlide.subtitleLine2 || ''}
                      onChange={(e) => onChangeField('subtitleLine2', e.target.value)}
                    />
                  </label>
                  <label className="ld-adm-field ld-adm-home-span">
                    <span>Button Text (CTA)</span>
                    <input
                      type="text"
                      value={previewSlide.cta || ''}
                      onChange={(e) => onChangeField('cta', e.target.value)}
                    />
                  </label>
                </div>
              </div>
            )}
          </>
        )}

        {error && <p className="ld-adm-alert is-error">{error}</p>}

        <div className="ld-adm-modal-actions">
          <button
            type="button"
            className="ld-adm-btn-secondary"
            onClick={onClose}
            disabled={applying}
          >
            Cancel
          </button>
          <button
            type="button"
            className="ld-adm-btn-primary"
            onClick={handleApplyCrop}
            disabled={!sourceUrl || applying}
          >
            {applying
              ? 'Cropping...'
              : mediaType === 'video'
              ? 'Use Video'
              : 'Use Cropped Image'}
          </button>
        </div>
      </div>
    </div>
  );
}
