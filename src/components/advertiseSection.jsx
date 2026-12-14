import { useEffect, useRef, useState } from 'react';
import './advertiseSection.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const CONTENT = {
  bn: {
    sectionAria: 'বিজ্ঞাপন দিন',
    headerTitle: 'বিজ্ঞাপন দিন',
    headerTag: 'প্রিন্ট ও ডিজিটাল সংস্করণ',
    leadTitle: 'সাহিত্য ও সংস্কৃতিমনস্ক পাঠকের কাছে পৌঁছে দিন আপনার বার্তা',
    leadDesc:
      'ত্রিপুরা ও বৃহত্তর বাঙালি পাঠক সমাজের কাছে আপনার প্রতিষ্ঠান, বই, শিক্ষা প্রতিষ্ঠান বা ব্র্যান্ডের প্রচারের জন্য লেখক দর্পণে বিজ্ঞাপন দিন।',
    placementsTitle: 'বিজ্ঞাপনের স্থান নির্বাচন করুন',
    placements: [
      {
        id: 'banner',
        name: 'ডিজিটাল ব্যানার',
        detail: 'পোর্টালের শীর্ষ ও বিভাগীয় পাতায় উচ্চ দৃশ্যমানতা',
        tag: 'ডিজিটাল',
      },
      {
        id: 'sidebar',
        name: 'সাইডবার ও প্রবন্ধ কার্ড',
        detail: 'আলোচনা কেন্দ্র ও জনপ্রিয় বিভাগের পাশে বিশেষ স্থান',
        tag: 'স্পনসরড',
      },
      {
        id: 'print',
        name: 'মুদ্রিত ও ই-পত্রিকা পৃষ্ঠা',
        detail: 'মাসিক মুদ্রিত সংখ্যা এবং অনলাইন পত্রিকায় পূর্ণ/অর্ধ পৃষ্ঠা',
        tag: 'প্রিন্ট + ই-ম্যাগ',
      },
    ],
    contactLabel: 'সরাসরি যোগাযোগ:',
    formTitle: 'বিজ্ঞাপনের আবেদন ফর্ম',
    nameLabel: 'নাম / প্রতিষ্ঠানের নাম',
    namePlaceholder: 'যেমন: আগরতলা বুক হাউস',
    contactInputLabel: 'ইমেইল বা ফোন নম্বর',
    contactPlaceholder: 'example@domain.com বা +91...',
    placementLabel: 'বিজ্ঞাপনের ধরন',
    messageLabel: 'বিজ্ঞাপনের বিবরণ',
    messagePlaceholder: 'আপনার বিজ্ঞাপনের বিষয়বস্তু, সময়কাল বা বিশেষ কোনো নির্দেশনা লিখুন...',
    submitBtn: 'বিজ্ঞাপনের আবেদন পাঠান',
    errorRequired: 'অনুগ্রহ করে নাম এবং ইমেইল বা ফোন নম্বর লিখুন।',
    successTitle: 'আপনার বিজ্ঞাপনের আবেদন গৃহীত হয়েছে!',
    successBody: 'আমাদের সম্পাদকীয় ও বিজ্ঞাপন দল শীঘ্রই আপনার সাথে যোগাযোগ করবে।',
    resetBtn: 'নতুন আবেদন করুন',
  },
  en: {
    sectionAria: 'Advertise With Us',
    headerTitle: 'Advertise With Us',
    headerTag: 'Print & Digital Editions',
    leadTitle: 'Reach Engaged Readers, Writers & Cultural Communities',
    leadDesc:
      'Promote your books, educational institutions, cultural events, or brand across Tripura and our wider Bengali literary readership.',
    placementsTitle: 'Choose an Ad Placement',
    placements: [
      {
        id: 'banner',
        name: 'Digital Banner Spot',
        detail: 'High-visibility placement across portal headers & category pages',
        tag: 'Digital',
      },
      {
        id: 'sidebar',
        name: 'In-Article & Sidebar Card',
        detail: 'Featured alongside Discussion Center & Popular Sections',
        tag: 'Sponsored',
      },
      {
        id: 'print',
        name: 'Print & E-Magazine Page',
        detail: 'Full or half-page placement in our monthly print & online issue',
        tag: 'Print + E-Mag',
      },
    ],
    contactLabel: 'Direct Desk:',
    formTitle: 'Advertising Inquiry',
    nameLabel: 'Your Name / Organization',
    namePlaceholder: 'e.g. Agartala Book House',
    contactInputLabel: 'Email or Phone Number',
    contactPlaceholder: 'you@example.com or +91...',
    placementLabel: 'Ad Placement',
    messageLabel: 'Campaign Details',
    messagePlaceholder: 'Share your ad topic, preferred duration, or any specific requirements...',
    submitBtn: 'Submit Ad Inquiry',
    errorRequired: 'Please enter your name and an email or phone number.',
    successTitle: 'Your advertising inquiry has been received!',
    successBody: 'Our editorial and advertising desk will reach out to you shortly.',
    resetBtn: 'Submit Another Inquiry',
  },
};

function MegaphoneIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 11l14-5v12L3 13v-2z" />
      <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
      <line x1="20" y1="9" x2="22" y2="8" />
      <line x1="20" y1="12" x2="22" y2="12" />
      <line x1="20" y1="15" x2="22" y2="16" />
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

export default function AdvertiseSection({ langCode = 'bn', isOpen = false, onClose }) {
  const t = CONTENT[langCode] || CONTENT.bn;
  const [selectedPlacement, setSelectedPlacement] = useState('banner');
  const [placementMenuOpen, setPlacementMenuOpen] = useState(false);
  const placementDropdownRef = useRef(null);
  const closeTimerRef = useRef(null);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const currentPlacement =
    t.placements.find((item) => item.id === selectedPlacement) || t.placements[0];

  useEffect(() => {
    function handleOutsideClick(event) {
      if (placementDropdownRef.current && !placementDropdownRef.current.contains(event.target)) {
        setPlacementMenuOpen(false);
      }
    }
    function handleEscape(event) {
      if (event.key === 'Escape') {
        setPlacementMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  function handleReset() {
    setName('');
    setContact('');
    setMessage('');
    setError('');
    setSubmitted(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!name.trim() || !contact.trim()) {
      setError(t.errorRequired);
      return;
    }
    setError('');
    try {
      const res = await fetch(`${API_BASE}/api/contact/inquiry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'Advertise Inquiry',
          name: name.trim(),
          contact: contact.trim(),
          placement: selectedPlacement,
          message: message.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to send inquiry');
      setSubmitted(true);
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
      }
      closeTimerRef.current = setTimeout(() => {
        handleReset();
        onClose?.();
      }, 1500);
    } catch (err) {
      setError(err.message || 'Failed to send inquiry');
    }
  }

  if (!isOpen) {
    return null;
  }

  return (
    <section id="advertise" className="ld-adv-section" aria-label={t.sectionAria}>
      <div className="ld-container">
        <div className="ld-adv-card">
          <header className="ld-adv-header">
            <div className="ld-adv-title-wrap">
              <span className="ld-adv-icon">
                <MegaphoneIcon />
              </span>
              <h2 className="ld-adv-heading">{t.headerTitle}</h2>
            </div>
            <span className="ld-adv-header-tag">{t.headerTag}</span>
          </header>

          <div className="ld-adv-body">
            <div className="ld-adv-info">
              <h3 className="ld-adv-lead-title">{t.leadTitle}</h3>
              <p className="ld-adv-lead-desc">{t.leadDesc}</p>

              <p className="ld-adv-placements-label">{t.placementsTitle}</p>
              <div className="ld-adv-placements" role="radiogroup" aria-label={t.placementsTitle}>
                {t.placements.map((item) => {
                  const isActive = selectedPlacement === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      className={`ld-adv-placement-btn ${isActive ? 'is-selected' : ''}`}
                      onClick={() => setSelectedPlacement(item.id)}
                    >
                      <div className="ld-adv-placement-top">
                        <span className="ld-adv-placement-name">{item.name}</span>
                        <span className="ld-adv-placement-tag">{item.tag}</span>
                      </div>
                      <span className="ld-adv-placement-detail">{item.detail}</span>
                    </button>
                  );
                })}
              </div>

              <div className="ld-adv-direct">
                <span className="ld-adv-direct-label">{t.contactLabel}</span>
                <a href="mailto:lekhakdarpan@gmail.com">lekhakdarpan@gmail.com</a>
                <span aria-hidden="true">•</span>
                <a href="tel:+916033550539">+91 6033550539</a>
              </div>
            </div>

            <div className="ld-adv-form-wrap">
              {submitted ? (
                <div className="ld-adv-success" role="status">
                  <div className="ld-adv-success-badge" aria-hidden="true">✓</div>
                  <h4 className="ld-adv-success-title">{t.successTitle}</h4>
                  <p className="ld-adv-success-body">{t.successBody}</p>
                  <button type="button" className="ld-adv-submit-btn" onClick={handleReset}>
                    {t.resetBtn}
                  </button>
                </div>
              ) : (
                <form className="ld-adv-form" onSubmit={handleSubmit} noValidate>
                  <h4 className="ld-adv-form-title">{t.formTitle}</h4>

                  <label className="ld-adv-field">
                    <span>{t.nameLabel}</span>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t.namePlaceholder}
                      required
                    />
                  </label>

                  <label className="ld-adv-field">
                    <span>{t.contactInputLabel}</span>
                    <input
                      type="text"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder={t.contactPlaceholder}
                      required
                    />
                  </label>

                  <div className="ld-adv-field">
                    <span>{t.placementLabel}</span>
                    <div className="ld-adv-select" ref={placementDropdownRef}>
                      <button
                        type="button"
                        className={`ld-adv-select-trigger ${placementMenuOpen ? 'is-open' : ''}`}
                        onClick={() => setPlacementMenuOpen((prev) => !prev)}
                        aria-haspopup="listbox"
                        aria-expanded={placementMenuOpen}
                        aria-label={t.placementLabel}
                      >
                        <span className="ld-adv-select-value">
                          <span>{currentPlacement.name}</span>
                          <span className="ld-adv-select-tag">{currentPlacement.tag}</span>
                        </span>
                        <span className="ld-adv-select-caret" aria-hidden="true">▾</span>
                      </button>

                      {placementMenuOpen && (
                        <ul className="ld-adv-select-menu" role="listbox" aria-label={t.placementLabel}>
                          {t.placements.map((item) => {
                            const isSelected = item.id === selectedPlacement;
                            return (
                              <li key={item.id} role="option" aria-selected={isSelected}>
                                <button
                                  type="button"
                                  className={`ld-adv-select-option ${isSelected ? 'is-selected' : ''}`}
                                  onClick={() => {
                                    setSelectedPlacement(item.id);
                                    setPlacementMenuOpen(false);
                                  }}
                                >
                                  <span className="ld-adv-select-opt-main">
                                    <span className="ld-adv-select-opt-name">{item.name}</span>
                                    <span className="ld-adv-select-opt-tag">{item.tag}</span>
                                  </span>
                                  {isSelected && (
                                    <span className="ld-adv-select-check" aria-hidden="true">✓</span>
                                  )}
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  </div>

                  <label className="ld-adv-field">
                    <span>{t.messageLabel}</span>
                    <textarea
                      rows="3"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={t.messagePlaceholder}
                    />
                  </label>

                  {error && (
                    <p className="ld-adv-error" role="alert">
                      {error}
                    </p>
                  )}

                  <button type="submit" className="ld-adv-submit-btn">
                    <span>{t.submitBtn}</span>
                    <span className="ld-adv-arrow">
                      <ArrowRightIcon />
                    </span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
