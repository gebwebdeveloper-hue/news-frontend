import { useCallback, useEffect, useState } from 'react';
import './SubscriptionPage.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const CONTENT = {
  bn: {
    backHome: 'হোমে ফিরুন',
    badge: 'লেখক দর্পণ মেম্বারশিপ',
    title: 'আপনার জন্য সঠিক প্ল্যানটি বেছে নিন',
    perks: [
      'সব মাসিক সংখ্যা ও সম্পূর্ণ আর্কাইভে সীমাহীন প্রবেশাধিকার',
      'বিজ্ঞাপন-মুক্ত, স্পষ্ট পূর্ণ-পৃষ্ঠা পিডিএফ পড়ার অভিজ্ঞতা',
      'তাৎক্ষণিক অ্যাক্টিভেশন — যেকোনো ডিভাইসে পড়ুন',
    ],
    activeBannerTitle: 'আপনার সাবস্ক্রিপশন সক্রিয় রয়েছে',
    activeBannerDesc: 'বর্তমান প্ল্যান:',
    validUntil: 'মেয়াদ:',
    readNowBtn: 'এখনই পত্রিকা পড়ুন →',
    allEditionsFilter: 'সব সংখ্যা',
    latestBadge: 'সর্বশেষ সংখ্যা',
    recentlyAdded: 'নতুন যুক্ত',
    playReadBtn: '▶ এখনই পড়ুন',
    gridHeading: 'আপনার জন্য পত্রিকা সম্ভার',
    noEditions: 'এখনো কোনো পত্রিকা আপলোড করা হয়নি।',
    selectedLabel: 'নির্বাচিত',
    popularBadge: 'সবচেয়ে জনপ্রিয়',
    bestValueBadge: 'সেরা সাশ্রয়',
    rows: {
      price: 'মূল্য',
      duration: 'মেয়াদ',
      editions: 'মাসিক সংখ্যা',
      archives: 'পুরোনো আর্কাইভ',
      experience: 'পড়ার মান',
      games: 'খেলা ও সাহিত্য কুইজ',
    },
    plans: {
      monthly: {
        name: 'মাসিক',
        sub: '৩০ দিন',
        durationText: '৩০ দিন',
        editionsText: 'সব বর্তমান সংখ্যা',
        archivesText: 'সব আর্কাইভ',
        experienceText: 'বিজ্ঞাপন-মুক্ত এইচডি পিডিএফ',
        gamesText: 'সম্পূর্ণ প্রবেশাধিকার',
      },
      quarterly: {
        name: 'ত্রৈমাসিক',
        sub: '৯০ দিন',
        durationText: '৯০ দিন (৩ মাস)',
        editionsText: 'সব বর্তমান সংখ্যা',
        archivesText: 'সম্পূর্ণ আর্কাইভ অ্যাক্সেস',
        experienceText: 'বিজ্ঞাপন-মুক্ত এইচডি পিডিএফ',
        gamesText: 'সম্পূর্ণ প্রবেশাধিকার',
      },
      yearly: {
        name: 'বার্ষিক',
        sub: '৩৬৫ দিন',
        durationText: '৩৬৫ দিন (১ বছর)',
        editionsText: 'সব বর্তমান সংখ্যা',
        archivesText: 'সম্পূর্ণ আর্কাইভ অ্যাক্সেস',
        experienceText: 'বিজ্ঞাপন-মুক্ত এইচডি পিডিএফ',
        gamesText: 'সম্পূর্ণ প্রবেশাধিকার',
      },
    },
    payCta: 'পরবর্তী ধাপ — ₹{amount} পেমেন্ট করুন →',
    processing: 'প্রক্রিয়া চলছে...',
    secureNote: 'Razorpay দ্বারা সুরক্ষিত পেমেন্ট • তাৎক্ষণিক ইমেইল রসিদ',
    successMsg: 'অভিনন্দন! আপনার সাবস্ক্রিপশন সক্রিয় হয়েছে এবং আপনার ইমেইলে নিশ্চিতকরণ রসিদ পাঠানো হয়েছে।',
    paymentUnavailable: 'Razorpay পেমেন্ট গেটওয়ে লোড হয়নি। অনুগ্রহ করে পেজটি রিফ্রেশ করুন।',
  },
  en: {
    backHome: 'Back to Home',
    badge: 'LEKHAK DARPAN MEMBERSHIP',
    title: "Choose the plan that's right for you",
    perks: [
      'Unlimited access to all monthly editions & archives',
      'Ad-free, crisp full-page PDF reading experience',
      'Instant activation — read anytime on any device',
    ],
    activeBannerTitle: 'Your Membership is Active',
    activeBannerDesc: 'Current Plan:',
    validUntil: 'Valid until:',
    readNowBtn: 'Read Magazine Now →',
    allEditionsFilter: 'All Editions',
    latestBadge: 'LATEST EDITION',
    recentlyAdded: 'Recently added',
    playReadBtn: '▶ Read Edition',
    gridHeading: 'Editions For You',
    noEditions: 'No newspaper editions have been uploaded yet.',
    selectedLabel: 'Selected',
    popularBadge: 'MOST POPULAR',
    bestValueBadge: 'BEST VALUE',
    rows: {
      price: 'Billing Price',
      duration: 'Duration',
      editions: 'Monthly Editions',
      archives: 'Past Archives',
      experience: 'Reading Quality',
      games: 'Games & Literary Quiz',
    },
    plans: {
      monthly: {
        name: 'Monthly',
        sub: '30 Days',
        durationText: '30 Days',
        editionsText: 'All Monthly Editions',
        archivesText: 'Included',
        experienceText: 'Ad-free HD PDF',
        gamesText: 'Full Access',
      },
      quarterly: {
        name: 'Quarterly',
        sub: '90 Days',
        durationText: '90 Days (3 Months)',
        editionsText: 'All Monthly Editions',
        archivesText: 'Full Archive Access',
        experienceText: 'Ad-free HD PDF',
        gamesText: 'Full Access',
      },
      yearly: {
        name: 'Yearly',
        sub: '365 Days',
        durationText: '365 Days (1 Year)',
        editionsText: 'All Monthly Editions',
        archivesText: 'Full Archive Access',
        experienceText: 'Ad-free HD PDF',
        gamesText: 'Full Access',
      },
    },
    payCta: 'Next — Pay ₹{amount} →',
    processing: 'Processing...',
    secureNote: 'Secured by Razorpay • Instant email receipt',
    successMsg: 'Congratulations! Your subscription is now active and a confirmation email has been sent.',
    paymentUnavailable: 'Razorpay checkout failed to load. Please refresh the page.',
  },
};

export default function SubscriptionPage({
  langCode = 'bn',
  onBackHome,
  onNavigateRead,
  onOpenEdition,
  user = null,
  token = '',
  onOpenAuth,
  refreshUser,
}) {
  const t = CONTENT[langCode] || CONTENT.bn;
  const [selectedPlan, setSelectedPlan] = useState('quarterly');
  const [pricing, setPricing] = useState({
    monthlyInr: 59,
    quarterlyInr: 159,
    yearlyInr: 599,
  });
  const [editions, setEditions] = useState([]);
  const [latestBannerUrl, setLatestBannerUrl] = useState('');
  const [latestBannerMobileUrl, setLatestBannerMobileUrl] = useState('');
  const [yearFilter, setYearFilter] = useState('all');
  const [showActiveBanner, setShowActiveBanner] = useState(true);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [pendingPlanAfterAuth, setPendingPlanAfterAuth] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_BASE}/api/payments/plans`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!cancelled && json) {
          setPricing({
            monthlyInr: Number(json.monthlyInr) || 59,
            quarterlyInr: Number(json.quarterlyInr) || 159,
            yearlyInr: Number(json.yearlyInr) || 599,
          });
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!user?.hasActiveSubscription) return undefined;
    setShowActiveBanner(true);
    const timer = setTimeout(() => setShowActiveBanner(false), 2000);
    return () => clearTimeout(timer);
  }, [user?.hasActiveSubscription]);

  useEffect(() => {
    if (!user?.hasActiveSubscription) return undefined;
    let cancelled = false;
    fetch(`${API_BASE}/api/newspapers/calendar`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!cancelled && json) {
          if (Array.isArray(json.editions)) setEditions(json.editions);
          if (json.latestBannerImageUrl) setLatestBannerUrl(json.latestBannerImageUrl);
          if (json.latestBannerMobileImageUrl) setLatestBannerMobileUrl(json.latestBannerMobileImageUrl);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user?.hasActiveSubscription]);

  const availableYears = [...new Set(editions.map((e) => String(e.year)))].sort(
    (a, b) => Number(b) - Number(a)
  );
  const filteredEditions =
    yearFilter === 'all'
      ? editions
      : editions.filter((e) => String(e.year) === yearFilter);
  const featuredEdition = editions[0] || null;

  const handleSelectEdition = (date) => {
    if (onOpenEdition) {
      onOpenEdition(date);
    } else {
      onNavigateRead?.();
    }
  };

  const planList = [
    { id: 'monthly', price: pricing.monthlyInr, theme: 'is-monthly', badge: null },
    { id: 'quarterly', price: pricing.quarterlyInr, theme: 'is-quarterly', badge: t.popularBadge },
    { id: 'yearly', price: pricing.yearlyInr, theme: 'is-yearly', badge: t.bestValueBadge },
  ];

  const activePlanObj = planList.find((p) => p.id === selectedPlan) || planList[1];

  const startCheckout = useCallback(
    async (planId) => {
      if (!token) {
        setPendingPlanAfterAuth(planId);
        onOpenAuth?.();
        return;
      }
      if (!window.Razorpay) {
        setErrorMsg(t.paymentUnavailable);
        return;
      }

      setBusy(true);
      setErrorMsg('');
      setSuccessMsg('');

      try {
        const orderRes = await fetch(`${API_BASE}/api/payments/create-order`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ plan: planId }),
        });
        const orderJson = await orderRes.json();
        if (!orderRes.ok) {
          throw new Error(orderJson.error || 'Could not initiate payment');
        }

        const rzp = new window.Razorpay({
          key: orderJson.keyId,
          amount: orderJson.amount,
          currency: orderJson.currency,
          name: 'লেখক দর্পণ | Lekhak Darpan',
          description: orderJson.description,
          order_id: orderJson.orderId,
          prefill: {
            name: user?.name || '',
            email: user?.email || '',
          },
          theme: { color: '#8b0c10' },
          modal: {
            ondismiss: () => setBusy(false),
          },
          handler: async (response) => {
            try {
              const verifyRes = await fetch(`${API_BASE}/api/payments/verify`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                }),
              });
              const verifyJson = await verifyRes.json();
              if (!verifyRes.ok) {
                throw new Error(verifyJson.error || 'Payment verification failed');
              }
              setSuccessMsg(t.successMsg);
              await refreshUser?.();
            } catch (err) {
              setErrorMsg(err.message || 'Payment verification failed');
            } finally {
              setBusy(false);
            }
          },
        });
        rzp.open();
      } catch (err) {
        setErrorMsg(err.message || 'Payment failed');
        setBusy(false);
      }
    },
    [token, user, onOpenAuth, refreshUser, t.paymentUnavailable, t.successMsg]
  );

  useEffect(() => {
    if (token && pendingPlanAfterAuth) {
      const nextPlan = pendingPlanAfterAuth;
      setPendingPlanAfterAuth(null);
      startCheckout(nextPlan);
    }
  }, [token, pendingPlanAfterAuth, startCheckout]);

  const formatExpiry = (dateStr) => {
    if (!dateStr) return '—';
    try {
      return new Date(dateStr).toLocaleDateString(langCode === 'bn' ? 'bn-IN' : 'en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return String(dateStr);
    }
  };

  return (
    <section id="subscription" className="ld-sub-section" aria-label={t.badge}>
      <div className="ld-container">
        {onBackHome && (
          <div className="ld-sub-topbar">
            <button type="button" className="ld-sub-back-btn" onClick={onBackHome}>
              ← {t.backHome}
            </button>
          </div>
        )}

        <div className="ld-sub-shell">
          {user?.hasActiveSubscription ? (
            <div className="ld-sub-active-wrap">
              {successMsg && <p className="ld-sub-msg is-ok">{successMsg}</p>}
              {showActiveBanner && (
                <div className="ld-sub-active-banner">
                  <div className="ld-sub-active-info">
                    <strong>{t.activeBannerTitle}</strong>
                    <span>
                      {t.activeBannerDesc}{' '}
                      <b>
                        {t.plans[String(user.subscription?.plan || '').split('_')[0]]?.name ||
                          user.subscription?.plan}
                      </b>{' '}
                      · {t.validUntil} <b>{formatExpiry(user.subscription?.expiresAt)}</b>
                    </span>
                  </div>
                  {onNavigateRead && (
                    <button type="button" className="ld-sub-read-btn" onClick={onNavigateRead}>
                      {t.readNowBtn}
                    </button>
                  )}
                </div>
              )}
              {editions.length > 0 ? (
                <div className="ld-nf-library">
                  <div className="ld-nf-filter-pills">
                    <button
                      type="button"
                      className={`ld-nf-pill ${yearFilter === 'all' ? 'is-active' : ''}`}
                      onClick={() => setYearFilter('all')}
                    >
                      {t.allEditionsFilter}
                    </button>
                    {availableYears.map((yr) => (
                      <button
                        key={yr}
                        type="button"
                        className={`ld-nf-pill ${yearFilter === yr ? 'is-active' : ''}`}
                        onClick={() => setYearFilter(yr)}
                      >
                        {yr}
                      </button>
                    ))}
                  </div>

                  {featuredEdition && (
                    <div
                      className={`ld-nf-billboard ${latestBannerUrl || latestBannerMobileUrl ? 'has-custom-bg' : ''}`}
                      style={
                        latestBannerUrl || latestBannerMobileUrl
                          ? {
                              '--ld-billboard-bg-desktop': `linear-gradient(90deg, rgba(16, 8, 8, 0.9) 0%, rgba(16, 8, 8, 0.55) 55%, rgba(16, 8, 8, 0.25) 100%), url(${latestBannerUrl || latestBannerMobileUrl})`,
                              '--ld-billboard-bg-mobile': `linear-gradient(180deg, rgba(16, 8, 8, 0.35) 0%, rgba(16, 8, 8, 0.88) 100%), url(${latestBannerMobileUrl || latestBannerUrl})`,
                            }
                          : undefined
                      }
                    >
                      <div className="ld-nf-billboard-content">
                        <span className="ld-nf-billboard-tag">{t.latestBadge}</span>
                        <h2 className="ld-nf-billboard-title">{featuredEdition.title}</h2>
                        <p className="ld-nf-billboard-meta">
                          {formatExpiry(featuredEdition.date)} · Lekhak Darpan
                        </p>
                        <div className="ld-nf-billboard-actions">
                          <button
                            type="button"
                            className="ld-nf-play-btn"
                            onClick={() => handleSelectEdition(featuredEdition.date)}
                          >
                            {t.playReadBtn}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="ld-nf-grid-section">
                    <h3 className="ld-nf-grid-heading">{t.gridHeading}</h3>
                    <div className="ld-nf-poster-grid">
                      {filteredEditions.map((ed, idx) => (
                        <button
                          key={ed.date}
                          type="button"
                          className="ld-nf-poster-card"
                          onClick={() => handleSelectEdition(ed.date)}
                        >
                          <div
                            className={`ld-nf-poster-art ${ed.coverImageUrl ? 'has-cover' : ''}`}
                            style={
                              ed.coverImageUrl
                                ? {
                                    backgroundImage: `linear-gradient(180deg, rgba(12, 8, 8, 0.55) 0%, rgba(12, 8, 8, 0.1) 45%, rgba(12, 8, 8, 0.72) 100%), url(${ed.coverImageUrl})`,
                                  }
                                : undefined
                            }
                          >
                            <div className="ld-nf-poster-top">
                              <span className="ld-nf-poster-brand">লেখক দর্পণ</span>
                              {idx < 3 && <span className="ld-nf-top-badge">NEW</span>}
                            </div>
                            {!ed.coverImageUrl && (
                              <div className="ld-nf-poster-center">
                                <span className="ld-nf-poster-day">
                                  {String(ed.day).padStart(2, '0')}
                                </span>
                                <span className="ld-nf-poster-date">
                                  {formatExpiry(ed.date)}
                                </span>
                              </div>
                            )}
                            {idx < 3 && (
                              <span className="ld-nf-recent-pill">{t.recentlyAdded}</span>
                            )}
                          </div>
                          <div className="ld-nf-poster-footer">
                            <span className="ld-nf-poster-title">{ed.title}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="ld-sub-secure-note">{t.noEditions}</p>
              )}
            </div>
          ) : (
            <>
              <div className="ld-sub-hero">
                <span className="ld-sub-badge">{t.badge}</span>
                <h1 className="ld-sub-title">{t.title}</h1>
                <ul className="ld-sub-perks">
                  {t.perks.map((perk) => (
                    <li key={perk}>
                      <span className="ld-sub-check" aria-hidden="true">✓</span>
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="ld-sub-plans-grid" role="radiogroup" aria-label={t.title}>
                {planList.map((plan) => {
                  const info = t.plans[plan.id];
                  const isSelected = selectedPlan === plan.id;
                  return (
                    <button
                      key={plan.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      className={`ld-nf-card ${plan.theme} ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => setSelectedPlan(plan.id)}
                    >
                      {plan.badge && <span className="ld-nf-ribbon">{plan.badge}</span>}

                      <div className="ld-nf-card-header">
                        <div className="ld-nf-head-text">
                          <span className="ld-nf-plan-name">{info.name}</span>
                          <span className="ld-nf-plan-sub">{info.sub}</span>
                        </div>
                      </div>

                      <div className="ld-nf-card-rows">
                        <div className="ld-nf-row">
                          <span className="ld-nf-row-label">{t.rows.price}</span>
                          <span className="ld-nf-row-val is-price">₹{plan.price}</span>
                        </div>
                        <div className="ld-nf-row">
                          <span className="ld-nf-row-label">{t.rows.duration}</span>
                          <span className="ld-nf-row-val">{info.durationText}</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="ld-sub-cta-area">
                {errorMsg && <p className="ld-sub-msg is-err">{errorMsg}</p>}
                {successMsg && <p className="ld-sub-msg is-ok">{successMsg}</p>}

                <button
                  type="button"
                  className="ld-nf-continue-btn"
                  disabled={busy}
                  onClick={() => startCheckout(activePlanObj.id)}
                >
                  {busy
                    ? t.processing
                    : t.payCta.replace('{amount}', String(activePlanObj.price))}
                </button>

                <p className="ld-sub-secure-note">{t.secureNote}</p>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
