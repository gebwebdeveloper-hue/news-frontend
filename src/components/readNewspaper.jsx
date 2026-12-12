import { useCallback, useEffect, useMemo, useState } from 'react';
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
    pageTitle: 'দৈনিক পত্রিকা পড়ুন',
    pageSubtitle: 'বছর, মাস ও দিন অনুযায়ী প্রতিদিনের ই-পেপার PDF',
    yearLabel: 'বছর',
    monthLabel: 'মাস',
    dayLabel: 'দিন',
    noEditions: 'এই তারিখের জন্য এখনো কোনো পত্রিকা PDF আপলোড করা হয়নি।',
    uploadForDateBtn: 'এই তারিখের PDF আপলোড করুন',
    backendOffline: 'ব্যাকএন্ড সার্ভার (localhost:5000) চালু নেই। টার্মিনালে "cd backend && npm install && npm run dev" চালান।',
    loading: 'পত্রিকা লোড হচ্ছে...',
    openNewTab: 'নতুন ট্যাবে PDF খুলুন',
    subscriptionActive: 'মাসিক সাবস্ক্রিপশন সক্রিয়',
    singleUnlocked: 'এই দিনের পত্রিকা আনলক করা হয়েছে',
    editionBadge: 'দৈনিক ই-পেপার',
    editionReady: 'এই তারিখের পত্রিকা প্রস্তুত রয়েছে। পূর্ণাঙ্গ PDF পড়তে নিচের বোতামে ক্লিক করুন।',
    readPaperBtn: 'পত্রিকা পড়ুন',
    backToEdition: '← পত্রিকায় ফিরুন',
    lockedHeading: 'এই দিনের পূর্ণাঙ্গ PDF পড়তে একটি প্ল্যান বেছে নিন',
    lockedSub: 'পেমেন্ট সম্পন্ন হওয়ার সাথে সাথেই PDF স্বয়ংক্রিয়ভাবে খুলে যাবে।',
    monthlyTitle: 'মাসিক সাবস্ক্রিপশন',
    monthlyPrice: '₹৫৯ / মাস',
    monthlyDesc: '৩০ দিনের জন্য সব তারিখ ও আর্কাইভের দৈনিক পত্রিকা PDF আনলিমিটেড পড়ুন।',
    monthlyBtn: '₹৫৯ দিয়ে সাবস্ক্রাইব করুন',
    singleTitle: 'একদিনের পত্রিকা PDF',
    singlePrice: '₹২.৫০ / দিন',
    singleDesc: 'শুধুমাত্র নির্বাচিত তারিখের দৈনিক পত্রিকা PDF আনলক করে পড়ুন।',
    singleBtn: '₹২.৫০ দিয়ে এই দিনের PDF পড়ুন',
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
    pageTitle: 'Read Daily Newspaper',
    pageSubtitle: 'Select Year, Month & Day to automatically open the daily e-paper PDF',
    yearLabel: 'Year',
    monthLabel: 'Month',
    dayLabel: 'Day',
    noEditions: 'No newspaper PDF has been uploaded for this date yet.',
    uploadForDateBtn: 'Upload PDF for This Date',
    backendOffline: 'Backend server (localhost:5000) is not running. Run "cd backend && npm install && npm run dev" in a terminal.',
    loading: 'Loading newspaper...',
    openNewTab: 'Open PDF in New Tab',
    subscriptionActive: 'Monthly Subscription Active',
    singleUnlocked: 'Single-Day Edition Unlocked',
    editionBadge: 'Daily E-Paper',
    editionReady: 'This date’s newspaper edition is available. Click below to read the full e-paper PDF.',
    readPaperBtn: 'Read Newspaper',
    backToEdition: '← Back to Edition',
    lockedHeading: 'Choose a plan to read this newspaper PDF',
    lockedSub: 'Your PDF will open automatically right after payment.',
    monthlyTitle: 'Monthly Subscription',
    monthlyPrice: '₹59 / month',
    monthlyDesc: 'Unlimited access to all daily newspaper PDFs and archives for 30 days.',
    monthlyBtn: 'Subscribe for ₹59/month',
    singleTitle: 'Single Daily PDF',
    singlePrice: '₹2.50 / day',
    singleDesc: 'Unlock and read only the selected date’s newspaper PDF.',
    singleBtn: 'Buy This Day for ₹2.50',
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

export default function ReadNewspaper({
  langCode = 'bn',
  onBackHome,
  token = '',
  user = null,
  onOpenAuth,
  onLogout,
  refreshUser,
}) {
  const t = CONTENT[langCode] || CONTENT.bn;
  const months = MONTH_NAMES[langCode] || MONTH_NAMES.bn;
  const today = useMemo(() => new Date(), []);

  const [editions, setEditions] = useState([]);
  const [selectedYear, setSelectedYear] = useState(() => String(new Date().getFullYear()));
  const [selectedMonth, setSelectedMonth] = useState(() => String(new Date().getMonth() + 1));
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [paperState, setPaperState] = useState({ loading: false, data: null, notFound: false, error: '' });
  const [backendOffline, setBackendOffline] = useState(false);
  const [pendingPlan, setPendingPlan] = useState(null);

  const [adminOpen, setAdminOpen] = useState(false);
  const [adminForm, setAdminForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    title: '',
    secret: '',
    file: null,
  });
  const [adminStatus, setAdminStatus] = useState({ loading: false, message: '', error: '' });
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [showPdfViewer, setShowPdfViewer] = useState(false);

  const fetchCalendar = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/newspapers/calendar`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load calendar');
      setBackendOffline(false);
      const list = json.editions || [];
      setEditions(list);

      if (list.length > 0) {
        const latest = list[0];
        setSelectedYear(String(latest.year));
        setSelectedMonth(String(latest.month));
        setSelectedDate(latest.date);
      }
    } catch (err) {
      setBackendOffline(true);
      setPaperState({ loading: false, data: null, notFound: false, error: err.message });
    }
  }, []);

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
  }, []);

  useEffect(() => {
    fetchCalendar();
  }, [fetchCalendar]);

  useEffect(() => {
    if (selectedDate) {
      setShowPaywall(false);
      setShowPdfViewer(false);
      fetchEdition(selectedDate, token);
    }
  }, [selectedDate, token, fetchEdition]);

  const editionMap = useMemo(() => {
    const map = new Map();
    editions.forEach((e) => map.set(e.date, e));
    return map;
  }, [editions]);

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

      const options = {
        key: orderJson.keyId,
        amount: orderJson.amount,
        currency: orderJson.currency,
        name: 'লেখক দর্পণ | Lekhak Darpan',
        description:
          plan === 'monthly'
            ? 'Monthly E-Paper Subscription (₹59/month)'
            : `Daily Newspaper PDF (${selectedDate})`,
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

  const handleAdminUpload = async (e) => {
    e.preventDefault();
    if (!adminForm.file) {
      setAdminStatus({ loading: false, message: '', error: 'Please select a PDF file' });
      return;
    }
    setAdminStatus({ loading: true, message: '', error: '' });
    try {
      const formData = new FormData();
      formData.append('date', adminForm.date);
      formData.append('title', adminForm.title);
      formData.append('pdf', adminForm.file);

      const res = await fetch(`${API_BASE}/api/newspapers/admin/upload`, {
        method: 'POST',
        headers: { 'x-admin-secret': adminForm.secret },
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Upload failed');

      setAdminStatus({ loading: false, message: json.message, error: '' });
      await fetchCalendar();
      setSelectedYear(String(json.edition.year));
      setSelectedMonth(String(json.edition.month));
      setSelectedDate(json.edition.date);
    } catch (err) {
      setAdminStatus({ loading: false, message: '', error: err.message });
    }
  };

  return (
    <section className="ld-paper-page">
      <div className="ld-container">
        <div className="ld-paper-topbar">
          <button type="button" className="ld-paper-back-btn" onClick={onBackHome}>
            ← {t.backHome}
          </button>

          <div className="ld-paper-top-actions">
            {user ? (
              <div className="ld-paper-user-pill">
                <span>
                  {t.signedInAs} <strong>{user.name}</strong>
                </span>
                {user.hasActiveSubscription && (
                  <span className="ld-paper-sub-badge">{t.subscriptionActive}</span>
                )}
                <button type="button" className="ld-paper-link-btn" onClick={onLogout}>
                  {t.signOut}
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="ld-paper-auth-btn"
                onClick={() => {
                  setPendingPlan(null);
                  onOpenAuth?.();
                }}
              >
                {t.signIn}
              </button>
            )}

            <button
              type="button"
              className="ld-paper-admin-toggle"
              onClick={() => setAdminOpen((prev) => !prev)}
            >
              {t.adminUploadBtn}
            </button>
          </div>
        </div>

        <div className="ld-paper-panel">
          <header className="ld-paper-header">
            <div>
              <h1 className="ld-paper-title">{t.pageTitle}</h1>
              <p className="ld-paper-subtitle">{t.pageSubtitle}</p>
            </div>
          </header>

          {adminOpen && (
            <form className="ld-paper-admin-box" onSubmit={handleAdminUpload}>
              <h3>{t.adminTitle}</h3>
              <div className="ld-paper-admin-grid">
                <label>
                  <span>{t.adminDate}</span>
                  <input
                    type="date"
                    required
                    value={adminForm.date}
                    onChange={(e) => setAdminForm({ ...adminForm, date: e.target.value })}
                  />
                </label>
                <label>
                  <span>{t.adminPaperTitle}</span>
                  <input
                    type="text"
                    placeholder="Lekhak Darpan Daily"
                    value={adminForm.title}
                    onChange={(e) => setAdminForm({ ...adminForm, title: e.target.value })}
                  />
                </label>
                <label>
                  <span>{t.adminFile}</span>
                  <input
                    type="file"
                    accept="application/pdf"
                    required
                    onChange={(e) => setAdminForm({ ...adminForm, file: e.target.files?.[0] || null })}
                  />
                </label>
                <label>
                  <span>{t.adminSecret}</span>
                  <input
                    type="password"
                    required
                    value={adminForm.secret}
                    onChange={(e) => setAdminForm({ ...adminForm, secret: e.target.value })}
                  />
                </label>
              </div>
              <div className="ld-paper-admin-footer">
                <button type="submit" className="ld-paper-cta-btn" disabled={adminStatus.loading}>
                  {adminStatus.loading ? t.uploading : t.adminSubmit}
                </button>
                {adminStatus.message && <span className="ld-paper-msg-ok">{adminStatus.message}</span>}
                {adminStatus.error && <span className="ld-paper-msg-err">{adminStatus.error}</span>}
              </div>
            </form>
          )}

          {/* Year -> Month -> Day Selector */}
          <div className="ld-paper-selector-bar">
            <label className="ld-paper-select-group">
              <span>{t.yearLabel}</span>
              <select
                value={selectedYear}
                onChange={(e) => handleYearChange(e.target.value)}
              >
                {availableYears.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </label>

            <label className="ld-paper-select-group">
              <span>{t.monthLabel}</span>
              <select
                value={selectedMonth}
                onChange={(e) => handleMonthChange(e.target.value)}
              >
                {availableMonths.map((m) => (
                  <option key={m} value={m}>
                    {months[Number(m) - 1] || m}
                  </option>
                ))}
              </select>
            </label>

            <label className="ld-paper-select-group">
              <span>{t.dayLabel}</span>
              <select
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              >
                {availableDays.map((d) => (
                  <option key={d.date} value={d.date}>
                    {String(d.day).padStart(2, '0')}
                  </option>
                ))}
              </select>
            </label>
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
                <button
                  type="button"
                  className="ld-paper-cta-btn"
                  onClick={() => {
                    setAdminForm((prev) => ({ ...prev, date: selectedDate }));
                    setAdminOpen(true);
                  }}
                >
                  {t.uploadForDateBtn}
                </button>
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
                    <a
                      href={paperState.data.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ld-paper-open-link"
                    >
                      {t.openNewTab} ↗
                    </a>
                  </div>
                </div>
                <iframe
                  title={paperState.data.title}
                  src={
                    paperState.data.pdfUrl.includes('#')
                      ? paperState.data.pdfUrl
                      : `${paperState.data.pdfUrl}#view=FitH&navpanes=0`
                  }
                  className="ld-paper-iframe"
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

            {!paperState.loading && paperState.data && !paperState.data.unlocked && showPaywall && (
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
                  <div className="ld-paper-plan-card is-featured">
                    <span className="ld-paper-plan-price">{t.monthlyPrice}</span>
                    <h3>{t.monthlyTitle}</h3>
                    <p>{t.monthlyDesc}</p>
                    <button
                      type="button"
                      className="ld-paper-cta-btn"
                      disabled={paymentLoading}
                      onClick={() => startRazorpayCheckout('monthly')}
                    >
                      {t.monthlyBtn}
                    </button>
                  </div>

                  <div className="ld-paper-plan-card">
                    <span className="ld-paper-plan-price">{t.singlePrice}</span>
                    <h3>{t.singleTitle}</h3>
                    <p>{t.singleDesc}</p>
                    <button
                      type="button"
                      className="ld-paper-cta-btn is-secondary"
                      disabled={paymentLoading}
                      onClick={() => startRazorpayCheckout('single')}
                    >
                      {t.singleBtn}
                    </button>
                  </div>
                </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
