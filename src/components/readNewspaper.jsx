import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import './readNewspaper.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const MONTH_NAMES = {
  bn: [
    'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
    'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর',
  ],
  en: [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ],
};

const CONTENT = {
  bn: {
    backHome: 'হোমে ফিরুন',
    pageTitle: 'লেখক দর্পণ - সাহিত্যিক পত্রিকা',
    pageSubtitle: 'বছর, মাস ও দিন অনুযায়ী প্রতিদিনের ই-পেপার PDF',
    yearLabel: 'বছর',
    monthLabel: 'মাস',
    dayLabel: 'দিন',
    noEditions: 'এই তারিখের জন্য এখনো কোনো পত্রিকা PDF আপলোড করা হয়নি।',
    uploadForDateBtn: 'এই তারিখের PDF আপলোড করুন',
    backendOffline: 'ব্যাকএন্ড সার্ভার (localhost:5000) চালু নেই। টার্মিনালে "cd backend && npm install && npm run dev" চালান।',
    loading: 'পত্রিকা লোড হচ্ছে...',
    openNewTab: 'নতুন ট্যাবে PDF খুলুন',
    subscriptionActive: 'সাবস্ক্রিপশন সক্রিয়',
    singleUnlocked: 'প্রথম পৃষ্ঠা প্রিভিউ আনলকড',
    editionBadge: 'মাসিক ই-পত্রিকা',
    editionReady: 'এই সংখ্যার পত্রিকা প্রস্তুত রয়েছে। পূর্ণাঙ্গ PDF পড়তে নিচের বোতামে ক্লিক করুন।',
    readPaperBtn: 'পত্রিকা পড়ুন',
    backToEdition: '← পত্রিকায় ফিরুন',
    lockedHeading: 'এই সংখ্যার পূর্ণাঙ্গ PDF পড়তে একটি প্ল্যান বেছে নিন',
    lockedSub: 'পেমেন্ট সম্পন্ন হওয়ার সাথে সাথেই PDF স্বয়ংক্রিয়ভাবে খুলে যাবে।',
    previewBannerTitle: 'প্রথম পৃষ্ঠা প্রিভিউ সমাপ্ত',
    previewBannerSub: '₹২.৫০-এ শুধুমাত্র প্রথম পৃষ্ঠা পড়া যাবে। সম্পূর্ণ পত্রিকা পড়তে সাবস্ক্রিপশন নিন।',
    subscribeFullBtn: 'পূর্ণাঙ্গ PDF পড়তে সাবস্ক্রাইব করুন →',
    singlePreview: {
      price: '₹২.৫০',
      title: 'শুধুমাত্র প্রথম পৃষ্ঠা প্রিভিউ',
      desc: 'এই সংখ্যার শুধুমাত্র প্রথম পৃষ্ঠা পড়ুন। সম্পূর্ণ পত্রিকা পড়তে সাবস্ক্রিপশন নিন।',
      btn: '₹২.৫০ দিয়ে প্রথম পৃষ্ঠা পড়ুন',
    },
    plans: [
      {
        id: 'monthly',
        price: '₹৫৯ / মাস',
        title: 'মাসিক সাবস্ক্রিপশন',
        desc: '৩০ দিনের জন্য সব মাসিক সংখ্যা ও আর্কাইভ PDF আনলিমিটেড পড়ুন।',
        btn: '₹৫৯ দিয়ে সাবস্ক্রাইব করুন',
      },
      {
        id: 'quarterly',
        price: '₹১৫৯ / ৩ মাস',
        title: 'ত্রৈমাসিক সাবস্ক্রিপশন',
        desc: '৯০ দিনের জন্য সব মাসিক সংখ্যা ও আর্কাইভ PDF আনলিমিটেড পড়ুন।',
        btn: '₹১৫৯ দিয়ে সাবস্ক্রাইব করুন',
        featured: true,
      },
      {
        id: 'yearly',
        price: '₹৫৯৯ / বছর',
        title: 'বার্ষিক সাবস্ক্রিপশন',
        desc: '৩৬৫ দিনের জন্য সব মাসিক সংখ্যা ও আর্কাইভ PDF আনলিমিটেড পড়ুন।',
        btn: '₹৫৯৯ দিয়ে সাবস্ক্রাইব করুন',
      },
    ],
    signIn: 'লগইন / নিবন্ধন',
    signOut: 'লগআউট',
    signedInAs: 'লগইন:',
    authTitleLogin: 'পাঠক লগইন',
    authTitleRegister: 'নতুন অ্যাকাউন্ট তৈরি করুন',
    nameLabel: 'পূর্ণ নাম',
    emailLabel: 'ইমেইল',
    passwordLabel: 'পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)',
    loginSubmit: 'লগইন করুন',
    registerSubmit: 'নিবন্ধন করুন',
    switchToRegister: 'নতুন পাঠক? নিবন্ধন করুন',
    switchToLogin: 'আগে থেকেই অ্যাকাউন্ট আছে? লগইন করুন',
    adminUploadBtn: 'অ্যাডমিন PDF আপলোড',
    adminTitle: 'নতুন দৈনিক পত্রিকা PDF আপলোড করুন',
    adminDate: 'তারিখ',
    adminPaperTitle: 'শিরোনাম (ঐচ্ছিক)',
    adminFile: 'PDF ফাইল',
    adminSecret: 'অ্যাডমিন সিক্রেট',
    adminSubmit: 'Cloudinary-তে আপলোড করুন',
    uploading: 'আপলোড হচ্ছে...',
  },
  en: {
    backHome: 'Back to Home',
    pageTitle: 'Lekhak Darpan - Literary Magazine',
    pageSubtitle: 'Select Year, Month & Day to automatically open the daily e-paper PDF',
    yearLabel: 'Year',
    monthLabel: 'Month',
    dayLabel: 'Day',
    noEditions: 'No newspaper PDF has been uploaded for this date yet.',
    uploadForDateBtn: 'Upload PDF for This Date',
    backendOffline: 'Backend server (localhost:5000) is not running. Run "cd backend && npm install && npm run dev" in a terminal.',
    loading: 'Loading newspaper...',
    openNewTab: 'Open PDF in New Tab',
    subscriptionActive: 'Subscription Active',
    singleUnlocked: 'First Page Preview Unlocked',
    editionBadge: 'Monthly E-Magazine',
    editionReady: 'This edition is available. Click below to read the full PDF.',
    readPaperBtn: 'Read Magazine',
    backToEdition: '← Back to Edition',
    lockedHeading: 'Choose a plan to read this magazine PDF',
    lockedSub: 'Your PDF will open automatically right after payment.',
    previewBannerTitle: 'End of Page 1 Preview',
    previewBannerSub: 'With ₹2.50, you can read only the first page. Subscribe to unlock the full magazine PDF.',
    subscribeFullBtn: 'Subscribe to Read Full PDF →',
    singlePreview: {
      price: '₹2.50',
      title: 'First Page Preview Only',
      desc: 'Read only the first page of this edition. To read the full PDF, please take a subscription.',
      btn: 'Read 1st Page for ₹2.50',
    },
    plans: [
      {
        id: 'monthly',
        price: '₹59 / month',
        title: 'Monthly Subscription',
        desc: 'Unlimited access to all monthly magazine PDFs and archives for 30 days.',
        btn: 'Subscribe for ₹59/month',
      },
      {
        id: 'quarterly',
        price: '₹159 / 3 months',
        title: 'Quarterly Subscription',
        desc: 'Unlimited access to all monthly magazine PDFs and archives for 90 days.',
        btn: 'Subscribe for ₹159/quarter',
        featured: true,
      },
      {
        id: 'yearly',
        price: '₹599 / year',
        title: 'Yearly Subscription',
        desc: 'Unlimited access to all monthly magazine PDFs and archives for 365 days.',
        btn: 'Subscribe for ₹599/year',
      },
    ],
    signIn: 'Sign In / Register',
    signOut: 'Sign Out',
    signedInAs: 'Signed in:',
    authTitleLogin: 'Reader Sign In',
    authTitleRegister: 'Create Reader Account',
    nameLabel: 'Full Name',
    emailLabel: 'Email',
    passwordLabel: 'Password (min 6 characters)',
    loginSubmit: 'Sign In',
    registerSubmit: 'Create Account',
    switchToRegister: 'New reader? Create an account',
    switchToLogin: 'Already have an account? Sign in',
    adminUploadBtn: 'Admin PDF Upload',
    adminTitle: 'Upload Daily Newspaper PDF',
    adminDate: 'Edition Date',
    adminPaperTitle: 'Edition Title (optional)',
    adminFile: 'PDF File',
    adminSecret: 'Admin Secret',
    adminSubmit: 'Upload to Cloudinary',
    uploading: 'Uploading...',
  },
};

function loadPdfJs() {
  if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
  return new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-pdfjs="1"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(window.pdfjsLib));
      existing.addEventListener('error', reject);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
    script.dataset.pdfjs = '1';
    script.onload = () => {
      if (window.pdfjsLib) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc =
          'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        resolve(window.pdfjsLib);
      } else {
        reject(new Error('PDF viewer failed to initialize'));
      }
    };
    script.onerror = () => reject(new Error('Failed to load PDF viewer'));
    document.head.appendChild(script);
  });
}

function ProtectedPdfViewer({ date, token, firstPageOnly, user, t, onOpenSubscribe }) {
  const readerRef = useRef(null);
  const boxRef = useRef(null);
  const canvasRef = useRef(null);
  const pdfDocRef = useRef(null);
  const [pageNum, setPageNum] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [status, setStatus] = useState({ loading: true, error: '' });
  const [isProtectedBlur, setIsProtectedBlur] = useState(false);

  const renderPage = useCallback(async (doc, num, zoomLevel = 1) => {
    const page = await doc.getPage(num);
    const canvas = canvasRef.current;
    const box = boxRef.current;
    if (!canvas || !box) return;

    const availableWidth = Math.max(280, box.clientWidth - 32);
    const targetWidth = Math.min(920, availableWidth) * zoomLevel;
    const unscaled = page.getViewport({ scale: 1 });
    const cssScale = Math.max(0.5, targetWidth / unscaled.width);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const viewport = page.getViewport({ scale: cssScale * dpr });

    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    canvas.style.width = `${Math.floor(unscaled.width * cssScale)}px`;
    canvas.style.height = `${Math.floor(unscaled.height * cssScale)}px`;
    const ctx = canvas.getContext('2d');
    await page.render({ canvasContext: ctx, viewport }).promise;
  }, []);

  useEffect(() => {
    let cancelled = false;
    setPageNum(1);
    async function loadPdf() {
      setStatus({ loading: true, error: '' });
      try {
        const [pdfjsLib, fileRes] = await Promise.all([
          loadPdfJs(),
          fetch(`${API_BASE}/api/newspapers/${encodeURIComponent(date)}/file`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);
        if (!fileRes.ok) {
          const errJson = await fileRes.json().catch(() => ({}));
          throw new Error(errJson.error || 'Could not load PDF');
        }
        const buffer = await fileRes.arrayBuffer();
        const doc = await pdfjsLib.getDocument({ data: buffer }).promise;
        if (cancelled) return;

        pdfDocRef.current = doc;
        setTotalPages(firstPageOnly ? 1 : doc.numPages);
        await renderPage(doc, 1, zoom);
        if (!cancelled) setStatus({ loading: false, error: '' });
      } catch (err) {
        if (!cancelled) setStatus({ loading: false, error: err.message });
      }
    }
    loadPdf();
    return () => {
      cancelled = true;
    };
  }, [date, token, firstPageOnly, renderPage]);

  useEffect(() => {
    if (!pdfDocRef.current) return;
    renderPage(pdfDocRef.current, pageNum, zoom).catch(() => {});
  }, [pageNum, zoom, renderPage]);

  useEffect(() => {
    const handleResize = () => {
      if (pdfDocRef.current) {
        renderPage(pdfDocRef.current, pageNum, zoom).catch(() => {});
      }
    };
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
      setTimeout(handleResize, 60);
    };
    window.addEventListener('resize', handleResize);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [pageNum, zoom, renderPage]);

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        setIsFullscreen(false);
      } else if (readerRef.current?.requestFullscreen) {
        await readerRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else {
        setIsFullscreen((prev) => !prev);
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
    setTimeout(() => {
      if (pdfDocRef.current) {
        renderPage(pdfDocRef.current, pageNum, zoom).catch(() => {});
      }
    }, 60);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      const key = e.key?.toLowerCase();
      if (
        e.key === 'PrintScreen' ||
        ((e.ctrlKey || e.metaKey) && ['c', 'p', 's', 'u', 'x'].includes(key)) ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && ['s', '3', '4', '5'].includes(key))
      ) {
        e.preventDefault();
        setIsProtectedBlur(true);
      }
    };
    const handleKeyUp = (e) => {
      if (e.key === 'PrintScreen') {
        setIsProtectedBlur(true);
        if (navigator.clipboard?.writeText) {
          navigator.clipboard.writeText('').catch(() => {});
        }
      }
    };
    const handleBlur = () => setIsProtectedBlur(true);
    const handleFocus = () => setIsProtectedBlur(false);
    const handleVisibility = () => setIsProtectedBlur(document.hidden);

    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('keyup', handleKeyUp, true);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('keyup', handleKeyUp, true);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const watermarkText = user?.email ? `${user.email} · Lekhak Darpan` : 'Lekhak Darpan';

  return (
    <div
      ref={readerRef}
      className={`ld-paper-firstpage-wrap ld-paper-protected-reader ${
        isFullscreen ? 'is-fullscreen' : ''
      }`}
      onContextMenu={(e) => e.preventDefault()}
      onCopy={(e) => e.preventDefault()}
      onCut={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
    >
      <div className="ld-paper-page-nav">
        {!firstPageOnly && totalPages > 1 && (
          <div className="ld-paper-nav-group">
            <button
              type="button"
              className="ld-paper-nav-btn"
              disabled={pageNum <= 1 || status.loading}
              onClick={() => setPageNum((p) => Math.max(1, p - 1))}
            >
              ← Prev
            </button>
            <span className="ld-paper-page-indicator">
              Page {pageNum} / {totalPages}
            </span>
            <button
              type="button"
              className="ld-paper-nav-btn"
              disabled={pageNum >= totalPages || status.loading}
              onClick={() => setPageNum((p) => Math.min(totalPages, p + 1))}
            >
              Next →
            </button>
          </div>
        )}
        <div className="ld-paper-nav-group">
          <button
            type="button"
            className="ld-paper-nav-btn"
            disabled={zoom <= 0.75 || status.loading}
            onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.15).toFixed(2)))}
            aria-label="Zoom out"
          >
            −
          </button>
          <span className="ld-paper-page-indicator">{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            className="ld-paper-nav-btn"
            disabled={zoom >= 1.75 || status.loading}
            onClick={() => setZoom((z) => Math.min(1.75, +(z + 0.15).toFixed(2)))}
            aria-label="Zoom in"
          >
            +
          </button>
        </div>
        <button
          type="button"
          className="ld-paper-nav-btn ld-paper-fullscreen-btn"
          onClick={toggleFullscreen}
        >
          {isFullscreen ? '✕ Exit Full Screen' : '⛶ Full Screen'}
        </button>
      </div>

      {status.loading && <p className="ld-paper-empty">{t.loading}</p>}
      {status.error && <p className="ld-paper-msg-err">{status.error}</p>}

      <div
        ref={boxRef}
        className={`ld-paper-firstpage-canvas-box ${isProtectedBlur ? 'is-blurred' : ''}`}
      >
        <div className="ld-paper-canvas-stage">
          <canvas ref={canvasRef} className="ld-paper-firstpage-canvas" />
          <div className="ld-paper-watermark" aria-hidden="true">
            <span>{watermarkText}</span>
            <span>{watermarkText}</span>
            <span>{watermarkText}</span>
          </div>
        </div>
        {isProtectedBlur && (
          <div className="ld-paper-blur-shield">
            <p>Protected View — Copying, downloading, printing & screenshots are disabled.</p>
            <button
              type="button"
              className="ld-paper-nav-btn"
              onClick={() => setIsProtectedBlur(false)}
            >
              Resume Reading
            </button>
          </div>
        )}
      </div>

      {firstPageOnly && (
        <div className="ld-paper-preview-upsell">
          <div>
            <h3>{t.previewBannerTitle}</h3>
            <p>{t.previewBannerSub}</p>
          </div>
          <button type="button" className="ld-paper-cta-btn" onClick={onOpenSubscribe}>
            {t.subscribeFullBtn}
          </button>
        </div>
      )}
    </div>
  );
}

export default function ReadNewspaper({
  langCode = 'bn',
  onBackHome,
  token = '',
  user = null,
  onOpenAuth,
  onLogout,
  refreshUser,
  initialDate = '',
}) {
  const t = CONTENT[langCode] || CONTENT.bn;
  const months = MONTH_NAMES[langCode] || MONTH_NAMES.bn;
  const today = useMemo(() => new Date(), []);

  const [editions, setEditions] = useState([]);
  const [calendarReady, setCalendarReady] = useState(false);
  const [selectedYear, setSelectedYear] = useState(() => String(new Date().getFullYear()));
  const [selectedMonth, setSelectedMonth] = useState(() => String(new Date().getMonth() + 1));
  const [selectedDate, setSelectedDate] = useState('');
  const [paperState, setPaperState] = useState({ loading: false, data: null, notFound: false, error: '' });
  const [backendOffline, setBackendOffline] = useState(false);
  const [pendingPlan, setPendingPlan] = useState(null);
  const [pendingReadAfterAuth, setPendingReadAfterAuth] = useState(false);

  const [paymentLoading, setPaymentLoading] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [showPdfViewer, setShowPdfViewer] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const selectorBarRef = useRef(null);

  const fetchCalendar = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/newspapers/calendar`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load calendar');
      setBackendOffline(false);
      const list = json.editions || [];
      setEditions(list);

      if (list.length > 0) {
        const preferred = initialDate ? list.find((e) => e.date === initialDate) : null;
        const target = preferred || list[0];
        setSelectedYear(String(target.year));
        setSelectedMonth(String(target.month));
        setSelectedDate(target.date);
      } else {
        const now = new Date();
        const y = now.getFullYear();
        const m = String(now.getMonth() + 1).padStart(2, '0');
        const d = String(now.getDate()).padStart(2, '0');
        setSelectedDate(`${y}-${m}-${d}`);
      }
      setCalendarReady(true);
    } catch (err) {
      setBackendOffline(true);
      setCalendarReady(true);
      setPaperState({ loading: false, data: null, notFound: false, error: err.message });
    }
  }, [initialDate]);

  const fetchEdition = useCallback(async (date, authToken) => {
    if (!date) return;
    setPaperState({ loading: true, data: null, notFound: false, error: '' });
    try {
      const headers = authToken ? { Authorization: `Bearer ${authToken}` } : {};
      const res = await fetch(`${API_BASE}/api/newspapers/${date}`, { headers });
      const json = await res.json();
      setBackendOffline(false);
      if (res.status === 404) {
        setPaperState({ loading: false, data: null, notFound: true, error: '' });
        return;
      }
      if (!res.ok) throw new Error(json.error || 'Failed to load newspaper');
      setPaperState({ loading: false, data: json, notFound: false, error: '' });
    } catch (err) {
      const isNetworkErr = err.name === 'TypeError' || /fetch/i.test(err.message);
      if (isNetworkErr) setBackendOffline(true);
      setPaperState({ loading: false, data: null, notFound: false, error: err.message });
    }
  }, [initialDate]);

  useEffect(() => {
    fetchCalendar();
  }, [fetchCalendar]);

  const editionMap = useMemo(() => {
    const map = new Map();
    editions.forEach((e) => map.set(e.date, e));
    return map;
  }, [editions]);

  useEffect(() => {
    if (!calendarReady || !selectedDate) return;
    setShowPaywall(false);
    setShowPdfViewer(false);
    if (!editionMap.has(selectedDate)) {
      setPaperState({ loading: false, data: null, notFound: true, error: '' });
      return;
    }
    fetchEdition(selectedDate, token);
  }, [calendarReady, selectedDate, token, editionMap, fetchEdition]);

  const availableYears = useMemo(() => {
    const currentY = today.getFullYear();
    const defaults = [currentY, currentY - 1, currentY - 2];
    const fromEditions = editions.map((e) => Number(e.year));
    return [...new Set([...defaults, ...fromEditions])]
      .sort((a, b) => b - a)
      .map(String);
  }, [editions, today]);

  const availableMonths = useMemo(() => {
    return Array.from({ length: 12 }, (_, idx) => String(idx + 1));
  }, []);

  const availableDays = useMemo(() => {
    const y = Number(selectedYear) || today.getFullYear();
    const m = Number(selectedMonth) || today.getMonth() + 1;
    const daysInMonth = new Date(y, m, 0).getDate();
    return Array.from({ length: daysInMonth }, (_, idx) => {
      const day = idx + 1;
      const dateStr = `${y}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const edition = editionMap.get(dateStr);
      return {
        day,
        date: dateStr,
        title: edition ? edition.title : '',
        hasEdition: Boolean(edition),
      };
    });
  }, [selectedYear, selectedMonth, editionMap, today]);

  const handleYearChange = (year) => {
    setSelectedYear(year);
    const matching = editions.filter((e) => String(e.year) === year);
    if (matching.length > 0) {
      setSelectedMonth(String(matching[0].month));
      setSelectedDate(matching[0].date);
    } else {
      const m = selectedMonth.padStart(2, '0');
      const d = selectedDate.slice(8, 10) || '01';
      setSelectedDate(`${year}-${m}-${d}`);
    }
  };

  const handleMonthChange = (month) => {
    setSelectedMonth(month);
    const matching = editions.filter(
      (e) => String(e.year) === selectedYear && String(e.month) === month
    );
    if (matching.length > 0) {
      setSelectedDate(matching[0].date);
    } else {
      const y = Number(selectedYear);
      const mNum = Number(month);
      const maxDay = new Date(y, mNum, 0).getDate();
      const curDay = Math.min(Number(selectedDate.slice(8, 10) || 1), maxDay);
      setSelectedDate(`${selectedYear}-${String(mNum).padStart(2, '0')}-${String(curDay).padStart(2, '0')}`);
    }
  };

  useEffect(() => {
    if (!showPaywall) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setShowPaywall(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showPaywall]);

  useEffect(() => {
    if (!openDropdown) return;
    const onPointerDown = (e) => {
      if (selectorBarRef.current && !selectorBarRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpenDropdown(null);
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [openDropdown]);

  useEffect(() => {
    if (token && pendingReadAfterAuth && !paperState.loading && paperState.data) {
      setPendingReadAfterAuth(false);
      if (paperState.data.unlocked) {
        setShowPdfViewer(true);
      } else {
        setShowPaywall(true);
      }
    }
  }, [token, pendingReadAfterAuth, paperState.loading, paperState.data]);

  const startRazorpayCheckout = async (plan, authToken = token) => {
    if (!authToken) {
      setShowPaywall(false);
      setPendingPlan(plan);
      onOpenAuth?.();
      return;
    }

    if (!window.Razorpay) {
      setPaperState((prev) => ({
        ...prev,
        error: 'Razorpay checkout script failed to load. Please refresh and try again.',
      }));
      return;
    }

    setPaymentLoading(true);
    try {
      const orderRes = await fetch(`${API_BASE}/api/payments/create-order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          plan,
          newspaperDate: plan === 'single' ? selectedDate : undefined,
        }),
      });
      const orderJson = await orderRes.json();
      if (!orderRes.ok) throw new Error(orderJson.error || 'Could not start payment');

      const livePricing = paperState.data?.pricing || {
        monthlyInr: 59,
        quarterlyInr: 159,
        yearlyInr: 599,
      };
      const planDescriptions = {
        monthly: `Monthly Subscription (₹${livePricing.monthlyInr}/month)`,
        quarterly: `Quarterly Subscription (₹${livePricing.quarterlyInr}/3 months)`,
        yearly: `Yearly Subscription (₹${livePricing.yearlyInr}/year)`,
        single: `First Page Preview (${selectedDate}) — ₹2.50`,
      };

      const options = {
        key: orderJson.keyId,
        amount: orderJson.amount,
        currency: orderJson.currency,
        name: 'লেখক দর্পণ | Lekhak Darpan',
        description: planDescriptions[plan] || 'Lekhak Darpan Subscription',
        order_id: orderJson.orderId,
        prefill: user ? { name: user.name, email: user.email } : undefined,
        theme: { color: '#8b0c10' },
        handler: async (response) => {
          const verifyRes = await fetch(`${API_BASE}/api/payments/verify`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${authToken}`,
            },
            body: JSON.stringify(response),
          });
          const verifyJson = await verifyRes.json();
          if (verifyRes.ok && verifyJson.verified) {
            setShowPaywall(false);
            setShowPdfViewer(true);
            await refreshUser?.();
            await fetchEdition(selectedDate, authToken);
          } else {
            setPaperState((prev) => ({
              ...prev,
              error: verifyJson.error || 'Payment verification failed',
            }));
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      setPaperState((prev) => ({ ...prev, error: err.message }));
    } finally {
      setPaymentLoading(false);
    }
  };

  useEffect(() => {
    if (token && pendingPlan) {
      const planToRun = pendingPlan;
      setPendingPlan(null);
      startRazorpayCheckout(planToRun, token);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, pendingPlan]);

  return (
    <section className="ld-paper-page">
      <div className="ld-container">
        <div className="ld-paper-topbar">
          <button type="button" className="ld-paper-back-btn" onClick={onBackHome}>
            ← {t.backHome}
          </button>
        </div>

        <div className="ld-paper-panel">
          <header className="ld-paper-header">
            <div>
              <h1 className="ld-paper-title">{t.pageTitle}</h1>
              <p className="ld-paper-subtitle">{t.pageSubtitle}</p>
            </div>
          </header>

          {/* Year -> Month -> Day Selector */}
          <div className="ld-paper-selector-bar" ref={selectorBarRef}>
            <div className="ld-paper-select-group is-year">
              <span className="ld-paper-select-label">{t.yearLabel}</span>
              <button
                type="button"
                className={`ld-paper-dropdown-trigger ${openDropdown === 'year' ? 'is-open' : ''}`}
                aria-expanded={openDropdown === 'year'}
                onClick={() => setOpenDropdown((prev) => (prev === 'year' ? null : 'year'))}
              >
                <span>{selectedYear}</span>
                <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path
                    fillRule="evenodd"
                    d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
              {openDropdown === 'year' && (
                <div className="ld-paper-dropdown-menu" role="listbox" aria-label={t.yearLabel}>
                  {availableYears.map((y) => (
                    <button
                      key={y}
                      type="button"
                      role="option"
                      aria-selected={y === selectedYear}
                      className={`ld-paper-dropdown-item ${y === selectedYear ? 'is-selected' : ''}`}
                      onClick={() => {
                        handleYearChange(y);
                        setOpenDropdown(null);
                      }}
                    >
                      {y}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="ld-paper-select-group is-month">
              <span className="ld-paper-select-label">{t.monthLabel}</span>
              <button
                type="button"
                className={`ld-paper-dropdown-trigger ${openDropdown === 'month' ? 'is-open' : ''}`}
                aria-expanded={openDropdown === 'month'}
                onClick={() => setOpenDropdown((prev) => (prev === 'month' ? null : 'month'))}
              >
                <span>{months[Number(selectedMonth) - 1] || selectedMonth}</span>
                <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path
                    fillRule="evenodd"
                    d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
              {openDropdown === 'month' && (
                <div className="ld-paper-dropdown-menu" role="listbox" aria-label={t.monthLabel}>
                  {availableMonths.map((m) => (
                    <button
                      key={m}
                      type="button"
                      role="option"
                      aria-selected={m === selectedMonth}
                      className={`ld-paper-dropdown-item ${m === selectedMonth ? 'is-selected' : ''}`}
                      onClick={() => {
                        handleMonthChange(m);
                        setOpenDropdown(null);
                      }}
                    >
                      {months[Number(m) - 1] || m}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="ld-paper-select-group is-day">
              <span className="ld-paper-select-label">{t.dayLabel}</span>
              <button
                type="button"
                className={`ld-paper-dropdown-trigger ${openDropdown === 'day' ? 'is-open' : ''}`}
                aria-expanded={openDropdown === 'day'}
                onClick={() => setOpenDropdown((prev) => (prev === 'day' ? null : 'day'))}
              >
                <span>{selectedDate.slice(8, 10) || '01'}</span>
                <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path
                    fillRule="evenodd"
                    d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
              {openDropdown === 'day' && (
                <div className="ld-paper-day-grid-menu" role="listbox" aria-label={t.dayLabel}>
                  {availableDays.map((d) => {
                    const isSelected = d.date === selectedDate;
                    return (
                      <button
                        key={d.date}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        className={`ld-paper-day-cell ${isSelected ? 'is-selected' : ''} ${
                          d.hasEdition ? 'has-edition' : ''
                        }`}
                        onClick={() => {
                          setSelectedDate(d.date);
                          setOpenDropdown(null);
                        }}
                      >
                        {String(d.day).padStart(2, '0')}
                        {d.hasEdition && <span className="ld-paper-day-dot" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="ld-paper-viewer-area">
            {backendOffline && (
              <div className="ld-paper-empty-box">
                <p className="ld-paper-msg-err">{t.backendOffline}</p>
              </div>
            )}

            {!backendOffline && paperState.loading && <p className="ld-paper-empty">{t.loading}</p>}

            {!backendOffline && !paperState.loading && paperState.notFound && (
              <div className="ld-paper-empty-box">
                <p className="ld-paper-empty">
                  {t.noEditions} ({selectedDate})
                </p>
              </div>
            )}

            {!backendOffline && paperState.error && (
              <p className="ld-paper-msg-err">{paperState.error}</p>
            )}

            {!paperState.loading && paperState.data?.unlocked && showPdfViewer && (
              <div className="ld-paper-pdf-wrap">
                <div className="ld-paper-pdf-toolbar">
                  <span className="ld-paper-access-tag">
                    {paperState.data.accessReason === 'subscription'
                      ? t.subscriptionActive
                      : t.singleUnlocked}
                    {' · '}
                    {paperState.data.date}
                  </span>
                  <div className="ld-paper-pdf-toolbar-actions">
                    <button
                      type="button"
                      className="ld-paper-back-edition-btn ld-paper-close-pdf-btn"
                      onClick={() => setShowPdfViewer(false)}
                    >
                      {t.backToEdition}
                    </button>
                  </div>
                </div>
                <ProtectedPdfViewer
                  date={paperState.data.date}
                  token={token}
                  firstPageOnly={Boolean(paperState.data.firstPageOnly)}
                  user={user}
                  t={t}
                  onOpenSubscribe={() => setShowPaywall(true)}
                />
              </div>
            )}

            {!paperState.loading && paperState.data && (!paperState.data.unlocked || !showPdfViewer) && (
              <div className="ld-paper-edition-preview">
                <div className="ld-paper-edition-sheet">
                  <div className="ld-paper-edition-mockup" aria-hidden="true">
                    <div className="ld-paper-mockup-page">
                      <div className="ld-paper-mockup-masthead">
                        <img
                          src="/Bengali Author Mirror Logo.png"
                          alt=""
                          className="ld-paper-mockup-logo"
                        />
                        <span>{paperState.data.date}</span>
                      </div>
                      <div className="ld-paper-mockup-headline" />
                      <div className="ld-paper-mockup-cols">
                        <div className="ld-paper-mockup-col">
                          <div className="ld-paper-mockup-photo" />
                          <span />
                          <span />
                          <span />
                        </div>
                        <div className="ld-paper-mockup-col">
                          <span />
                          <span />
                          <span />
                          <span />
                          <span />
                          <span />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="ld-paper-edition-info">
                    <div className="ld-paper-edition-masthead">
                      <span className="ld-paper-edition-badge">{t.editionBadge}</span>
                      <span className="ld-paper-edition-date">
                        {new Date(`${paperState.data.date}T00:00:00`).toLocaleDateString(
                          langCode === 'bn' ? 'bn-IN' : 'en-IN',
                          { day: 'numeric', month: 'long', year: 'numeric' }
                        )}
                      </span>
                    </div>

                    <h2 className="ld-paper-edition-title">{paperState.data.title}</h2>
                    <div className="ld-paper-edition-rule" aria-hidden="true" />
                    <p className="ld-paper-edition-desc">{t.editionReady}</p>

                    <div className="ld-paper-edition-meta-tags">
                      <span>PDF</span>
                      <span>{paperState.data.date}</span>
                      {paperState.data.unlocked && (
                        <span className="ld-paper-edition-unlocked-chip">
                          {paperState.data.accessReason === 'subscription'
                            ? t.subscriptionActive
                            : t.singleUnlocked}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      className="ld-paper-cta-btn ld-paper-edition-read-btn"
                      onClick={() => {
                        if (!token) {
                          setPendingReadAfterAuth(true);
                          onOpenAuth?.();
                          return;
                        }
                        if (paperState.data.unlocked) {
                          setShowPdfViewer(true);
                        } else {
                          setShowPaywall(true);
                        }
                      }}
                    >
                      {t.readPaperBtn} →
                    </button>
                  </div>
                </div>
              </div>
            )}

            {!paperState.loading &&
              paperState.data &&
              (!paperState.data.unlocked || paperState.data.firstPageOnly) &&
              showPaywall && (
              <div
                className="ld-paper-paywall-backdrop"
                role="presentation"
                onClick={(e) => {
                  if (e.target === e.currentTarget) setShowPaywall(false);
                }}
              >
                <div
                  className="ld-paper-paywall-modal"
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="ld-paywall-modal-title"
                >
                  <button
                    type="button"
                    className="ld-paper-paywall-close"
                    aria-label="Close"
                    onClick={() => setShowPaywall(false)}
                  >
                    ×
                  </button>
                  <h2 id="ld-paywall-modal-title" className="ld-paper-paywall-title">
                    {t.lockedHeading}
                  </h2>
                <p className="ld-paper-paywall-sub">
                  {paperState.data.title} ({paperState.data.date}) — {t.lockedSub}
                </p>

                <div className="ld-paper-plans-grid">
                  {t.plans.map((planItem) => {
                    const livePricing = paperState.data?.pricing || {
                      monthlyInr: 59,
                      quarterlyInr: 159,
                      yearlyInr: 599,
                    };
                    const rawAmount =
                      planItem.id === 'monthly'
                        ? livePricing.monthlyInr
                        : planItem.id === 'quarterly'
                        ? livePricing.quarterlyInr
                        : livePricing.yearlyInr;
                    const displayAmount =
                      langCode === 'bn'
                        ? String(rawAmount).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d])
                        : String(rawAmount);
                    const unitMap =
                      langCode === 'bn'
                        ? { monthly: 'মাস', quarterly: '৩ মাস', yearly: 'বছর' }
                        : { monthly: 'month', quarterly: '3 months', yearly: 'year' };
                    const btnUnitMap =
                      langCode === 'bn'
                        ? { monthly: 'মাস', quarterly: '৩ মাস', yearly: 'বছর' }
                        : { monthly: 'month', quarterly: 'quarter', yearly: 'year' };
                    const dynamicPrice = `₹${displayAmount} / ${unitMap[planItem.id]}`;
                    const dynamicBtn =
                      langCode === 'bn'
                        ? `₹${displayAmount} দিয়ে সাবস্ক্রাইব করুন`
                        : `Subscribe for ₹${displayAmount}/${btnUnitMap[planItem.id]}`;

                    return (
                      <div
                        key={planItem.id}
                        className={`ld-paper-plan-card ${planItem.featured ? 'is-featured' : ''}`}
                      >
                        <span className="ld-paper-plan-price">{dynamicPrice}</span>
                        <h3>{planItem.title}</h3>
                        <p>{planItem.desc}</p>
                        <button
                          type="button"
                          className="ld-paper-cta-btn"
                          disabled={paymentLoading}
                          onClick={() => startRazorpayCheckout(planItem.id)}
                        >
                          {dynamicBtn}
                        </button>
                      </div>
                    );
                  })}
                </div>

                {!paperState.data.unlocked && (
                  <div className="ld-paper-preview-plan-bar">
                    <div className="ld-paper-preview-plan-info">
                      <span className="ld-paper-plan-price">{t.singlePreview.price}</span>
                      <div>
                        <h4>{t.singlePreview.title}</h4>
                        <p>{t.singlePreview.desc}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="ld-paper-cta-btn is-secondary"
                      disabled={paymentLoading}
                      onClick={() => startRazorpayCheckout('single')}
                    >
                      {t.singlePreview.btn}
                    </button>
                  </div>
                )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
