import { useEffect, useRef, useState } from 'react';
import './BookScrollStory.css';

const TOTAL_FRAMES = 130;

function getFramePath(index) {
  const num = String(Math.min(TOTAL_FRAMES, Math.max(1, index))).padStart(3, '0');
  return `/ezgif-frame-${num}.jpg`;
}

const UI_TEXT = {
  bn: {
    sectionAria: 'লেখক দর্পণ — স্ক্রল অ্যানিমেশন',
    scrollHint: 'স্ক্রল করে পাতা উল্টান',
    skipBtn: 'নিচে যান',
    loading: 'অ্যানিমেশন প্রস্তুত হচ্ছে...',
  },
  en: {
    sectionAria: 'Lekhak Darpan — Scroll Animation',
    scrollHint: 'Scroll to open the book',
    skipBtn: 'Skip to content',
    loading: 'Preparing story frames...',
  },
};

export default function BookScrollStory({ langCode = 'bn', onReveal, onComplete }) {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const framesRef = useRef(new Array(TOTAL_FRAMES).fill(null));
  const targetFrameRef = useRef(0);
  const currentFrameRef = useRef(0);
  const lastDrawnFrameRef = useRef(-1);
  const rafRef = useRef(null);
  const revealedRef = useRef(false);
  const completedRef = useRef(false);

  const [progress, setProgress] = useState(0);
  const [firstFrameReady, setFirstFrameReady] = useState(false);

  const t = UI_TEXT[langCode] || UI_TEXT.bn;

  // Draw a given frame index onto the high-DPI canvas with object-fit: cover
  const drawFrame = (frameIndex) => {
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
  };

  // Preload all 130 frames (keyframes first for instant responsiveness, then the rest)
  useEffect(() => {
    let cancelled = false;
    const keyFrames = [1, 30, 65, 100, 130];
    const order = [
      ...keyFrames,
      ...Array.from({ length: TOTAL_FRAMES }, (_, i) => i + 1).filter(
        (n) => !keyFrames.includes(n)
      ),
    ];

    let cursor = 0;
    const CONCURRENCY = 6;

    const loadNext = () => {
      if (cancelled || cursor >= order.length) return;
      const frameNum = order[cursor];
      cursor += 1;
      const idx = frameNum - 1;

      const img = new Image();
      img.decoding = 'async';
      img.src = getFramePath(frameNum);
      img.onload = () => {
        if (cancelled) return;
        framesRef.current[idx] = img;
        if (frameNum === 1) {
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
  }, []);

  // Scroll tracking + smooth rAF lerp loop
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const updateTargetFromScroll = () => {
      const section = sectionRef.current;
      if (!section || completedRef.current) return;
      const rect = section.getBoundingClientRect();
      if (rect.bottom <= 0) {
        completedRef.current = true;
        onComplete?.(section.offsetHeight);
        return;
      }
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      const scrolled = Math.min(scrollable, Math.max(0, -rect.top));
      const p = scrolled / scrollable;
      if (p >= 0.98 && !revealedRef.current) {
        revealedRef.current = true;
        onReveal?.();
      }
      targetFrameRef.current = p * (TOTAL_FRAMES - 1);
      setProgress(p);
    };

    const tick = () => {
      if (prefersReducedMotion) {
        currentFrameRef.current = targetFrameRef.current;
      } else {
        const diff = targetFrameRef.current - currentFrameRef.current;
        currentFrameRef.current += diff * 0.16;
        if (Math.abs(diff) < 0.05) {
          currentFrameRef.current = targetFrameRef.current;
        }
      }

      const rounded = Math.min(
        TOTAL_FRAMES - 1,
        Math.max(0, Math.round(currentFrameRef.current))
      );

      if (rounded !== lastDrawnFrameRef.current) {
        drawFrame(rounded);
        lastDrawnFrameRef.current = rounded;
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    const handleResize = () => {
      lastDrawnFrameRef.current = -1;
      updateTargetFromScroll();
    };

    updateTargetFromScroll();
    window.addEventListener('scroll', updateTargetFromScroll, { passive: true });
    window.addEventListener('resize', handleResize);
    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('scroll', updateTargetFromScroll);
      window.removeEventListener('resize', handleResize);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, [onReveal, onComplete]);

  const handleSkip = () => {
    const nextSection = sectionRef.current?.nextElementSibling;
    if (nextSection) {
      nextSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      ref={sectionRef}
      className="ld-book-scroll-section"
      aria-label={t.sectionAria}
    >
      <div className="ld-book-sticky-stage">
        <canvas ref={canvasRef} className="ld-book-canvas" />

        <div className="ld-book-vignette" aria-hidden="true" />

        {!firstFrameReady && (
          <div className="ld-book-loader" role="status" aria-live="polite">
            <span className="ld-book-loader-dot" />
            <span>{t.loading}</span>
          </div>
        )}

        <div className="ld-book-top-hud">
          <button type="button" className="ld-book-skip-btn" onClick={handleSkip}>
            {t.skipBtn} ↓
          </button>
        </div>

        <div className="ld-book-bottom-hud">
          {progress < 0.08 && (
            <div className="ld-book-scroll-hint" aria-hidden="true">
              <span>{t.scrollHint}</span>
              <span className="ld-book-scroll-arrow">⌄</span>
            </div>
          )}

          <div className="ld-book-progress-track" aria-hidden="true">
            <div
              className="ld-book-progress-fill"
              style={{ transform: `scaleX(${progress})` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
