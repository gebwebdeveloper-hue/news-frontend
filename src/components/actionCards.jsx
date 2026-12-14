import { useEffect, useRef, useState } from 'react';
import './actionCards.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const INITIAL_WRITING_FORM = {
  name: '',
  email: '',
  phone: '',
  category: 'story',
  title: '',
  content: '',
};

const CONTENT = {
  bn: {
    sectionAria: 'যুক্ত হোন ও সেবা নিন',
    cards: [
      {
        id: 'submit-writing',
        title: 'লেখা পাঠান',
        description: 'আপনার লেখা পাঠিয়ে হোন আমাদের অংশ',
        cta: 'লেখা পাঠান এখনই',
        href: '#submit-writing',
      },
      {
        id: 'subscription',
        title: 'সাবস্ক্রিপশন',
        description: 'সারা বছরের জন্য সাবস্ক্রিপশন নিন',
        cta: 'সদস্য হোন',
        href: '#subscription',
      },
    ],
    modalTitle: 'আপনার লেখা পাঠান',
    modalSubtitle: 'গল্প, কবিতা, প্রবন্ধ বা ধারাবাহিক লেখা পাঠিয়ে দিন লেখক দর্পণের সম্পাদকীয় দলের কাছে।',
    nameLabel: 'লেখকের নাম',
    emailLabel: 'ইমেইল',
    phoneLabel: 'ফোন নম্বর (ঐচ্ছিক)',
    categoryLabel: 'বিভাগ',
    categories: [
      { value: 'story', label: 'গল্প' },
      { value: 'poem', label: 'কবিতা' },
      { value: 'essay', label: 'প্রবন্ধ / নিবন্ধ' },
      { value: 'novel', label: 'উপন্যাস / ধারাবাহিক' },
      { value: 'other', label: 'অন্যান্য' },
    ],
    titleLabel: 'লেখার শিরোনাম',
    contentLabel: 'আপনার লেখা',
    contentPlaceholder: 'এখানে আপনার সম্পূর্ণ লেখা লিখুন বা পেস্ট করুন...',
    submitBtn: 'লেখা পাঠান',
    submittingBtn: 'পাঠানো হচ্ছে...',
    closeBtn: 'বন্ধ করুন',
    successMsg: 'আপনার লেখা সফলভাবে জমা হয়েছে! আপনার ইমেইলেও একটি নিশ্চিতকরণ বার্তা পাঠানো হয়েছে।',
  },
  en: {
    sectionAria: 'Get Involved',
    cards: [
      {
        id: 'submit-writing',
        title: 'Submit Writing',
        description: 'Send your piece and be part of us',
        cta: 'Submit Now',
        href: '#submit-writing',
      },
      {
        id: 'subscription',
        title: 'Subscription',
        description: 'Get an annual journal subscription',
        cta: 'Join Now',
        href: '#subscription',
      },
    ],
    modalTitle: 'Submit Your Writing',
    modalSubtitle: 'Send your story, poem, essay, or serialized piece to the Lekhak Darpan editorial team.',
    nameLabel: 'Author Name',
    emailLabel: 'Email',
    phoneLabel: 'Phone Number (Optional)',
    categoryLabel: 'Category',
    categories: [
      { value: 'story', label: 'Story' },
      { value: 'poem', label: 'Poem' },
      { value: 'essay', label: 'Essay / Article' },
      { value: 'novel', label: 'Novel / Serial' },
      { value: 'other', label: 'Other' },
    ],
    titleLabel: 'Title of Writing',
    contentLabel: 'Your Piece',
    contentPlaceholder: 'Write or paste your full piece here...',
    submitBtn: 'Submit Writing',
    submittingBtn: 'Submitting...',
    closeBtn: 'Close',
    successMsg: 'Your writing has been submitted! A confirmation email has also been sent to your inbox.',
  },
};

function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="13 6 19 12 13 18" />
    </svg>
  );
}

function ActionIcon({ id }) {
  if (id === 'submit-writing') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z" />
        <line x1="16" y1="8" x2="2" y2="22" />
        <line x1="17.5" y1="15" x2="9" y2="15" />
      </svg>
    );
  }
  if (id === 'subscription') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 11l18-5v12L3 13v-2z" />
      <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
    </svg>
  );
}

export default function ActionCards({ langCode = 'bn' }) {
  const t = CONTENT[langCode] || CONTENT.bn;
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(INITIAL_WRITING_FORM);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const categoryRef = useRef(null);

  useEffect(() => {
    if (!modalOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (categoryOpen) {
          setCategoryOpen(false);
        } else {
          setModalOpen(false);
        }
      }
    };
    const onClickOutside = (e) => {
      if (categoryRef.current && !categoryRef.current.contains(e.target)) {
        setCategoryOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [modalOpen, categoryOpen]);

  const openModal = () => {
    setError('');
    setSuccess('');
    setCategoryOpen(false);
    setModalOpen(true);
  };

  const selectedCategory =
    t.categories.find((cat) => cat.value === form.category) || t.categories[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/contact/writing`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to submit writing');
      setForm(INITIAL_WRITING_FORM);
      setSuccess(t.successMsg);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="submit-writing" className="ld-actions-section" aria-label={t.sectionAria}>
      <div id="subscription" />
      <div className="ld-container">
        <div className="ld-actions-grid">
          {t.cards.map((card) => {
            const cardInner = (
              <div className="ld-action-card-content">
                <div className="ld-action-card-header">
                  <span className="ld-action-card-icon">
                    <ActionIcon id={card.id} />
                  </span>
                  <h3 className="ld-action-card-title">{card.title}</h3>
                </div>
                <p className="ld-action-card-desc">{card.description}</p>
                <span className="ld-action-card-cta">
                  <span>{card.cta}</span>
                  <span className="ld-action-arrow">
                    <ArrowRightIcon />
                  </span>
                </span>
              </div>
            );

            if (card.id === 'submit-writing') {
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={openModal}
                  className="ld-action-card ld-action-card-btn"
                >
                  {cardInner}
                </button>
              );
            }

            return (
              <a
                key={card.id}
                href={card.href}
                className="ld-action-card"
              >
                {cardInner}
              </a>
            );
          })}
        </div>
      </div>

      {modalOpen && (
        <div
          className="ld-writing-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ld-writing-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="ld-writing-modal">
            <header className="ld-writing-modal-header">
              <div>
                <h3 id="ld-writing-modal-title">{t.modalTitle}</h3>
                <p>{t.modalSubtitle}</p>
              </div>
              <button
                type="button"
                className="ld-writing-modal-close"
                onClick={() => setModalOpen(false)}
                aria-label={t.closeBtn}
              >
                ×
              </button>
            </header>

            <form onSubmit={handleSubmit} className="ld-writing-form">
              <div className="ld-writing-form-row">
                <label>
                  <span>{t.nameLabel}</span>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </label>
                <label>
                  <span>{t.emailLabel}</span>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </label>
              </div>

              <div className="ld-writing-form-row">
                <label>
                  <span>{t.phoneLabel}</span>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </label>
                <div className="ld-writing-select-field" ref={categoryRef}>
                  <span className="ld-writing-field-label">{t.categoryLabel}</span>
                  <div className={`ld-writing-select ${categoryOpen ? 'is-open' : ''}`}>
                    <button
                      type="button"
                      className="ld-writing-select-trigger"
                      aria-haspopup="listbox"
                      aria-expanded={categoryOpen}
                      onClick={() => setCategoryOpen((prev) => !prev)}
                    >
                      <span>{selectedCategory?.label}</span>
                      <svg
                        className="ld-writing-select-chevron"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        aria-hidden="true"
                      >
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </button>

                    {categoryOpen && (
                      <ul className="ld-writing-select-menu" role="listbox" aria-label={t.categoryLabel}>
                        {t.categories.map((cat) => {
                          const isSelected = cat.value === form.category;
                          return (
                            <li
                              key={cat.value}
                              role="option"
                              aria-selected={isSelected}
                              className={`ld-writing-select-option ${isSelected ? 'is-selected' : ''}`}
                              onClick={() => {
                                setForm({ ...form, category: cat.value });
                                setCategoryOpen(false);
                              }}
                            >
                              <span>{cat.label}</span>
                              {isSelected && (
                                <svg
                                  className="ld-writing-select-check"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2.5"
                                  aria-hidden="true"
                                >
                                  <polyline points="20 6 9 17 4 12" />
                                </svg>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                </div>
              </div>

              <label>
                <span>{t.titleLabel}</span>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </label>

              <label>
                <span>{t.contentLabel}</span>
                <textarea
                  rows={6}
                  required
                  placeholder={t.contentPlaceholder}
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                />
              </label>

              {error && <p className="ld-writing-msg-err">{error}</p>}
              {success && <p className="ld-writing-msg-ok">{success}</p>}

              <div className="ld-writing-form-actions">
                <button
                  type="button"
                  className="ld-writing-cancel-btn"
                  onClick={() => setModalOpen(false)}
                >
                  {t.closeBtn}
                </button>
                <button
                  type="submit"
                  className="ld-action-card-cta ld-writing-submit-btn"
                  disabled={submitting}
                >
                  <span>{submitting ? t.submittingBtn : t.submitBtn}</span>
                  <span className="ld-action-arrow">
                    <ArrowRightIcon />
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
