import { useCallback, useEffect, useRef, useState } from 'react';
import './BookIntroOverlay.css';

const TOTAL_FRAMES = 130;
const INTRO_DURATION_MS = 4800; // ~27 fps across 130 frames
const FINALE_HOLD_MS = 450;
const EXIT_FADE_MS = 750;

function getFramePath(index) {
  const num = String(Math.min(TOTAL_FRAMES, Math.max(1, index))).padStart(3, '0');
  return `/ezgif-frame-${num}.jpg`;
}

const CAPTIONS = {
  bn: [
    { start: 0, end: 0.3, text: 'লেখক ত্রিপুরা পাবলিশার্স নিবেদিত' },
    { start: 0.3, end: 0.65, text: 'খুলে যাচ্ছে সাহিত্যের নতুন অধ্যায়...' },
    { start: 0.65, end: 1.0, text: 'লেখক দর্পণ — সময়ের সংবাদ, সমাজের দর্পণ' },
  ],
  en: [
    { start: 0, end: 0.3, text: 'Lekhok Tripura Publishers Presents' },
    { start: 0.3, end: 0.65, text: 'Opening a New Chapter of Literature...' },
    { start: 0.65, end: 1.0, text: 'Lekhak Darpan — Mirror of Time & Society' },
  ],
};

const UI_TEXT = {
  bn: {
    ariaLabel: 'লেখক দর্পণ সূচনা অ্যানিমেশন',
    skip: 'প্রবেশ করুন',
  },
  en: {
    ariaLabel: 'Lekhak Darpan Intro Animation',
    skip: 'Skip Intro',
  },
};

export default function BookIntroOverlay({ langCode = 'bn', onFinish }) {
  const canvasRef = useRef(null);
  const framesRef = useRef(new Array(TOTAL_FRAMES).fill(null));
  const lastFrameRef = useRef(0);
  const rafRef = useRef(null);
  const finishedRef = useRef(false);

  const [progress, setProgress] = useState(0);
  const [firstFrameReady, setFirstFrameReady] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  const t = UI_TEXT[langCode] || UI_TEXT.bn;
  const captions = CAPTIONS[langCode] || CAPTIONS.bn;

  const triggerExit = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setIsExiting(true);
    window.setTimeout(() => {
      onFinish?.();
    }, EXIT_FADE_MS);
  }, [onFinish]);

  const drawFrame = useCallback((frameIndex) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let img = framesRef.current[frameIndex];
    if (!img || !img.complete || img.naturalWidth === 0) {
      for (let offset = 1; offset < TOTAL_FRAMES; offset += 1) {
        const prev = framesRef.current[frameIndex - offset];
        if (prev && prev.complete && prev.naturalWidth > 0) {
          img = prev;
          break;
        }
        const next = framesRef.current[frameIndex + offset];
        if (next && next.complete && next.naturalWidth > 0) {
          img = next;
          break;
        }
      }
    }
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const targetW = Math.max(1, Math.round(rect.width * dpr));
    const targetH = Math.max(1, Math.round(rect.height * dpr));

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = targetW / targetH;
    let drawW;
    let drawH;
    let offsetX;
    let offsetY;

    if (canvasRatio > imgRatio) {
      drawW = targetW;
      drawH = targetW / imgRatio;
      offsetX = 0;
      offsetY = (targetH - drawH) / 2;
    } else {
      drawH = targetH;
      drawW = targetH * imgRatio;
      offsetX = (targetW - drawW) / 2;
      offsetY = 0;
    }

    ctx.clearRect(0, 0, targetW, targetH);
    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  }, []);

  // Lock body scroll while intro is visible
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Preload all 130 frames sequentially/in parallel batches
  useEffect(() => {
    let cancelled = false;
    let cursor = 0;
    const CONCURRENCY = 8;

    const loadNext = () => {
      if (cancelled || cursor >= TOTAL_FRAMES) return;
      const idx = cursor;
      cursor += 1;

      const img = new Image();
      img.decoding = 'async';
      img.src = getFramePath(idx + 1);
      img.onload = () => {
        if (cancelled) return;
        framesRef.current[idx] = img;
        if (idx === 0) {
          setFirstFrameReady(true);
          drawFrame(0);
        }
        loadNext();
      };
      img.onerror = () => {
        if (cancelled) return;
        loadNext();
      };
    };

    for (let i = 0; i < CONCURRENCY; i += 1) {
      loadNext();
    }

    return () => {
      cancelled = true;
    };
  }, [drawFrame]);

  // Auto-play animation from frame 1 to 130 once first frame is ready
  useEffect(() => {
    if (!firstFrameReady) return undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      drawFrame(TOTAL_FRAMES - 1);
      setProgress(1);
      const timer = window.setTimeout(triggerExit, 900);
      return () => window.clearTimeout(timer);
    }

    let startTime = null;
    let holdTimer = null;

    const step = (timestamp) => {
      if (finishedRef.current) return;
      if (startTime === null) startTime = timestamp;

      const elapsed = timestamp - startTime;
      const p = Math.min(1, elapsed / INTRO_DURATION_MS);
      const frameIndex = Math.min(
        TOTAL_FRAMES - 1,
        Math.floor(p * (TOTAL_FRAMES - 1))
      );

      lastFrameRef.current = frameIndex;
      drawFrame(frameIndex);
      setProgress(p);

      if (p < 1) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        holdTimer = window.setTimeout(triggerExit, FINALE_HOLD_MS);
      }
    };

    const handleResize = () => {
      drawFrame(lastFrameRef.current);
    };

    window.addEventListener('resize', handleResize);
    rafRef.current = window.requestAnimationFrame(step);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      if (holdTimer) window.clearTimeout(holdTimer);
    };
  }, [firstFrameReady, drawFrame, triggerExit]);

  const activeCaption =
    captions.find((c, i) =>
      i === captions.length - 1 ? progress >= c.start : progress >= c.start && progress < c.end
    ) || captions[0];

  return (
    <div
      className={`ld-intro-overlay ${isExiting ? 'is-exiting' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={t.ariaLabel}
    >
      <canvas ref={canvasRef} className="ld-intro-canvas" />
      <div className="ld-intro-vignette" aria-hidden="true" />

      <div className="ld-intro-top">
        <button type="button" className="ld-intro-skip" onClick={triggerExit}>
          {t.skip} →
        </button>
      </div>

      <div className="ld-intro-bottom">
        <p className="ld-intro-caption" key={activeCaption.text}>
          {activeCaption.text}
        </p>
        <div className="ld-intro-bar-track" aria-hidden="true">
          <div
            className="ld-intro-bar-fill"
            style={{ transform: `scaleX(${progress})` }}
          />
        </div>
      </div>
    </div>
  );
}
