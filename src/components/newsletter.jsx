import { useState } from 'react';
import './newsletter.css';

const NEWSLETTER_CONTENT = {
  bn: {
    ariaLabel: 'দৈনিক ব্রিফ ও নিউজলেটার',
    title: 'দৈনিক ব্রিফ / নিউজলেটার',
    subtitle: 'NEWSLETTER',
    description: 'প্রতিদিনের গুরুত্বপূর্ণ সংবাদ, বিশেষ প্রতিবেদন ও বিশ্লেষণ সরাসরি আপনার ইনবক্সে।',
    placeholder: 'আপনার ই-মেইল ঠিকানা লিখুন',
    emailAria: 'ই-মেইল ঠিকানা',
    cta: 'সাবস্ক্রাইব করুন',
    invalidEmail: 'অনুগ্রহ করে একটি সঠিক ই-মেইল ঠিকানা লিখুন।',
    successMsg: 'ধন্যবাদ! আপনি সফলভাবে দৈনিক ব্রিফ নিউজলেটারে সাবস্ক্রাইব করেছেন।',
    features: [
      { id: 'summary', label: 'দৈনিক সংবাদ সারাংশ', icon: 'bell' },
      { id: 'special', label: 'বিশেষ প্রতিবেদন', icon: 'star' },
      { id: 'analysis', label: 'নির্বাচিত বিশ্লেষণ', icon: 'tag' },
    ],
  },
  en: {
    ariaLabel: 'Daily Brief & Newsletter',
    title: 'Daily Brief / Newsletter',
    subtitle: 'NEWSLETTER',
    description:
      "Get each day's top news, special reports, and curated analysis delivered straight to your inbox.",
    placeholder: 'Enter your email address',
    emailAria: 'Email address',
    cta: 'Subscribe Now',
    invalidEmail: 'Please enter a valid email address.',
    successMsg: 'Thank you! You have successfully subscribed to the Daily Brief newsletter.',
    features: [
      { id: 'summary', label: 'Daily News Digest', icon: 'bell' },
      { id: 'special', label: 'Special Reports', icon: 'star' },
      { id: 'analysis', label: 'Curated Analysis', icon: 'tag' },
    ],
  },
};

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <polyline points="3 7 12 13.5 21 7" />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="13 6 19 12 13 18" />
    </svg>
  );
}

function FeatureIcon({ type }) {
  switch (type) {
    case 'bell':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
      );
    case 'star':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      );
    case 'tag':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <path d="M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
          <circle cx="7" cy="7" r="1.3" fill="currentColor" />
        </svg>
      );
  }
}

export default function Newsletter({ langCode = 'bn' }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ type: '', message: '' });
  const t = NEWSLETTER_CONTENT[langCode] || NEWSLETTER_CONTENT.bn;

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = email.trim();
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    if (!isValid) {
      setStatus({ type: 'error', message: t.invalidEmail });
      return;
    }
    setStatus({ type: 'success', message: t.successMsg });
    setEmail('');
  }

  return (
    <section className="nl-section" aria-label={t.ariaLabel}>
      <div className="nl-container">
        <div className="nl-card">
          {/* Left Newspaper Desk Visual + Jagged Crimson Divider */}
          <div className="nl-visual-panel" aria-hidden="true">
            <div className="nl-desk-bg">
              <div className="nl-coffee-cup">
                <span className="nl-cup-rim" />
              </div>
              <div className="nl-newspaper-stack">
                <div className="nl-paper-sheet">
                  <img
                    src="/Bengali Author Mirror Logo.png"
                    alt=""
                    className="nl-paper-masthead"
                  />
                  <div className="nl-paper-columns">
                    <div className="nl-paper-col">
                      <span className="nl-paper-line nl-line-bold" />
                      <span className="nl-paper-line" />
                      <span className="nl-paper-line" />
                      <span className="nl-paper-line short" />
                    </div>
                    <div className="nl-paper-photo-box" />
                    <div className="nl-paper-col">
                      <span className="nl-paper-line nl-line-bold" />
                      <span className="nl-paper-line" />
                      <span className="nl-paper-line short" />
                    </div>
                  </div>
                </div>
              </div>
              <div className="nl-pen" />
            </div>

            <svg
              className="nl-jagged-divider"
              viewBox="0 0 60 280"
              preserveAspectRatio="none"
            >
              <polygon points="44,0 60,0 60,280 0,280 18,178 4,178 44,0" fill="#fcfaf7" />
              <polyline
                points="44,0 4,178 18,178 0,280"
                fill="none"
                stroke="#b80d12"
                strokeWidth="7"
                strokeLinejoin="miter"
              />
            </svg>
          </div>

          {/* Right Form & Highlights */}
          <div className="nl-content">
            <div className="nl-top-row">
              <div className="nl-heading-block">
                <span className="nl-mail-badge">
                  <MailIcon />
                </span>
                <div>
                  <h2 className="nl-title">{t.title}</h2>
                  <span className="nl-subtitle">{t.subtitle}</span>
                </div>
              </div>

              <span className="nl-top-divider" aria-hidden="true" />

              <p className="nl-description">{t.description}</p>
            </div>

            <form className="nl-form" onSubmit={handleSubmit} noValidate>
              <div className="nl-input-wrap">
                <span className="nl-input-icon">
                  <MailIcon />
                </span>
                <input
                  type="email"
                  className="nl-input"
                  placeholder={t.placeholder}
                  aria-label={t.emailAria}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status.message) setStatus({ type: '', message: '' });
                  }}
                />
              </div>

              <button type="submit" className="nl-submit-btn">
                <span>{t.cta}</span>
                <span className="nl-submit-arrow">
                  <ArrowRightIcon />
                </span>
              </button>
            </form>

            {status.message && (
              <p className={`nl-status ${status.type === 'error' ? 'is-error' : 'is-success'}`} role="status">
                {status.message}
              </p>
            )}

            <ul className="nl-features">
              {t.features.map((feat) => (
                <li key={feat.id} className="nl-feature-item">
                  <span className="nl-feature-icon">
                    <FeatureIcon type={feat.icon} />
                  </span>
                  <span>{feat.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
