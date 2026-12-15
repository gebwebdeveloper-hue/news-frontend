import { useState } from 'react';
import './footer.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const FOOTER_CONTENT = {
  bn: {
    ariaLabel: 'ফুটার',
    aboutHeading: 'আমাদের সম্পর্কে',
    tagline: 'সাহিত্যের আলোয়, সৃষ্টির আয়নায়',
    aboutText:
      'লেখক দর্পণ একটি বাংলা মাসিক সাহিত্য পত্রিকা। বাংলা ভাষা, সাহিত্য, সংস্কৃতি ও সৃজনশীল চিন্তাধারার প্রসারে আমরা প্রতিশ্রুতিবদ্ধ। নতুন ও প্রতিষ্ঠিত লেখকদের সাহিত্যকর্ম প্রকাশ, অজানা গল্পের সন্ধান এবং সাহিত্যের বিভিন্ন ধারাকে পাঠকের কাছে পৌঁছে দেওয়াই আমাদের মূল উদ্দেশ্য।\nগল্প, কবিতা, উপন্যাস, প্রবন্ধ, ভ্রমণকাহিনি, স্মৃতিকথা ও মননশীল সাহিত্যচর্চার এক সম্মিলিত মঞ্চ—লেখক দর্পণ।\nআমাদের লক্ষ্য: নতুন লেখকের প্রতিভাকে পরিচিতি দেওয়া এবং বাংলা সাহিত্যকে আরও সমৃদ্ধ করে তোলা।',
    quickLinksTitle: 'দ্রুত লিঙ্ক',
    quickLinks: [
      { label: 'হোম', href: '#home', page: 'home' },
      { label: 'পত্রিকা পড়ুন', href: '#read-newspaper', page: 'read-newspaper' },
      { label: 'লেখকদের জানুন', href: '#know-writers', page: 'know-writers' },
      { label: 'ঘোষণা ও বিজ্ঞপ্তি', href: '#announcements', page: 'announcements' },
      { label: 'সাবস্ক্রিপশন', href: '#subscription', page: 'subscription' },
      { label: 'খেলা ও কুইজ', href: '#games', page: 'games' },
      { label: 'নিউজলেটার', href: '#newsletter' },
    ],
    categoriesTitle: 'সাহিত্য বিভাগ',
    categories: [
      { label: 'গল্প', icon: 'doc', href: '#read-newspaper', page: 'read-newspaper' },
      { label: 'কবিতা', icon: 'doc', href: '#read-newspaper', page: 'read-newspaper' },
      { label: 'উপন্যাস', icon: 'doc', href: '#read-newspaper', page: 'read-newspaper' },
      { label: 'প্রবন্ধ', icon: 'doc', href: '#read-newspaper', page: 'read-newspaper' },
      { label: 'ভ্রমণকাহিনি', icon: 'leaf', href: '#read-newspaper', page: 'read-newspaper' },
      { label: 'স্মৃতিকথা', icon: 'info', href: '#read-newspaper', page: 'read-newspaper' },
    ],
    aboutLinksTitle: 'আরও জানুন',
    aboutLinks: [
      { label: 'আমাদের পরিচয়', icon: 'info', href: '#footer-about' },
      { label: 'আলোচনা কেন্দ্র', icon: 'users', href: '#discussion-center', page: 'home' },
      { label: 'লেখা পাঠান', icon: 'doc', href: '#submit-writing', page: 'home' },
      { label: 'বিজ্ঞাপন দিন', icon: 'megaphone', href: '#advertise', action: 'advertise' },
      { label: 'যোগাযোগ করুন', icon: 'mail', href: '#footer-contact' },
    ],
    contactTitle: 'যোগাযোগ',
    addressLine1: 'ত্রিপুরা, ভারত',
    addressLine2: 'পিন – 799203',
    phone: '+91 6033550539',
    email: 'lekhakdarpan@gmail.com',
    newsletterTitle: 'নিউজলেটার',
    newsletterPlaceholder: 'আপনার ইমেইল লিখুন',
    newsletterBtn: 'সাবস্ক্রাইব',
    newsletterSuccess: 'নিউজলেটার সাবস্ক্রিপশন সম্পন্ন হয়েছে!',
    copyright: '© ২০২৬ লেখক দর্পণ. সর্বস্বত্ব সংরক্ষিত.',
    bottomLinks: [
      { label: 'হোম', href: '#home', page: 'home' },
      { label: 'পত্রিকা পড়ুন', href: '#read-newspaper', page: 'read-newspaper' },
      { label: 'বিজ্ঞাপন', href: '#advertise', action: 'advertise' },
      { label: 'যোগাযোগ', href: '#footer-contact' },
    ],
  },
  en: {
    ariaLabel: 'Footer',
    aboutHeading: 'About Us',
    tagline: 'In the Light of Literature, In the Mirror of Creation',
    aboutText:
      'Lekhak Darpan is a Bengali monthly literary magazine. We are committed to promoting Bengali language, literature, culture, and creative thought. Our primary purpose is to publish the literary works of both emerging and established writers, uncover untold stories, and bring diverse literary genres to readers.\nA collective platform for stories, poems, novels, essays, travelogues, memoirs, and thoughtful literary practice—Lekhak Darpan.\nOur goal: to introduce the talent of new writers and further enrich Bengali literature.',
    quickLinksTitle: 'Quick Links',
    quickLinks: [
      { label: 'Home', href: '#home', page: 'home' },
      { label: 'Read Magazine', href: '#read-newspaper', page: 'read-newspaper' },
      { label: 'Know Writers', href: '#know-writers', page: 'know-writers' },
      { label: 'Announcements', href: '#announcements', page: 'announcements' },
      { label: 'Subscription', href: '#subscription', page: 'subscription' },
      { label: 'Games & Quiz', href: '#games', page: 'games' },
      { label: 'Newsletter', href: '#newsletter' },
    ],
    categoriesTitle: 'Literary Genres',
    categories: [
      { label: 'Stories', icon: 'doc', href: '#read-newspaper', page: 'read-newspaper' },
      { label: 'Poems', icon: 'doc', href: '#read-newspaper', page: 'read-newspaper' },
      { label: 'Novels', icon: 'doc', href: '#read-newspaper', page: 'read-newspaper' },
      { label: 'Essays', icon: 'doc', href: '#read-newspaper', page: 'read-newspaper' },
      { label: 'Travelogues', icon: 'leaf', href: '#read-newspaper', page: 'read-newspaper' },
      { label: 'Memoirs', icon: 'info', href: '#read-newspaper', page: 'read-newspaper' },
    ],
    aboutLinksTitle: 'Explore More',
    aboutLinks: [
      { label: 'Who We Are', icon: 'info', href: '#footer-about' },
      { label: 'Discussion Center', icon: 'users', href: '#discussion-center', page: 'home' },
      { label: 'Submit Writing', icon: 'doc', href: '#submit-writing', page: 'home' },
      { label: 'Advertise With Us', icon: 'megaphone', href: '#advertise', action: 'advertise' },
      { label: 'Contact Us', icon: 'mail', href: '#footer-contact' },
    ],
    contactTitle: 'Contact',
    addressLine1: 'Tripura, India',
    addressLine2: 'PIN – 799203',
    phone: '+91 6033550539',
    email: 'lekhakdarpan@gmail.com',
    newsletterTitle: 'Newsletter',
    newsletterPlaceholder: 'Enter your email',
    newsletterBtn: 'Subscribe',
    newsletterSuccess: 'Subscribed to newsletter!',
    copyright: '© 2026 Lekhak Darpan. All rights reserved.',
    bottomLinks: [
      { label: 'Home', href: '#home', page: 'home' },
      { label: 'Read Magazine', href: '#read-newspaper', page: 'read-newspaper' },
      { label: 'Advertise', href: '#advertise', action: 'advertise' },
      { label: 'Contact', href: '#footer-contact' },
    ],
  },
};

function SocialIcon({ name }) {
  switch (name) {
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M13.5 21v-8.2h2.7l.4-3.2h-3.1V7.6c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.5v3.2h2.6V21h3.4z" />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5A2.7 2.7 0 0 0 2.4 7.2C2 8.9 2 12 2 12s0 3.1.4 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9c.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8zM10 15.1V8.9l5.2 3.1-5.2 3.1z" />
        </svg>
      );
    case 'x':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M18.2 3h3.3l-7.2 8.2L22.8 21h-6.6l-5.2-6.8L5 21H1.7l7.7-8.8L1.2 3H8l4.7 6.2L18.2 3zm-1.2 16h1.8L7.1 4.9H5.2L17 19z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'whatsapp':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.5 14.1c-.2.6-1.3 1.2-1.8 1.3-.5.1-1.1.1-1.8-.1-.4-.1-1-.3-1.7-.7-3-1.3-5-4.3-5.1-4.5-.2-.2-1.2-1.6-1.2-3s.8-2.1 1-2.4c.3-.3.6-.4.8-.4h.6c.2 0 .5-.1.7.5.2.6.8 2 .9 2.1.1.2.1.4 0 .6-.1.2-.2.3-.4.5l-.5.6c-.2.2-.3.4-.1.7.2.3.8 1.4 1.8 2.2 1.2 1.1 2.2 1.4 2.5 1.6.3.1.5.1.7-.1.2-.2.8-.9 1-1.2.2-.3.4-.3.7-.2.3.1 1.8.9 2.1 1 .3.2.5.2.6.4.1.2.1.8-.1 1.4z" />
        </svg>
      );
  }
}

function FooterItemIcon({ type }) {
  switch (type) {
    case 'building':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2 3 7v2h18V7l-9-5zM5 11v7H3v2h18v-2h-2v-7h-3v7h-2.5v-7h-3v7H8v-7H5z" />
        </svg>
      );
    case 'chart':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <rect x="4" y="13" width="3.5" height="7" rx="0.8" />
          <rect x="10.2" y="8" width="3.5" height="12" rx="0.8" />
          <rect x="16.5" y="4" width="3.5" height="16" rx="0.8" />
        </svg>
      );
    case 'graduation':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 3 1 9l11 6 9-4.91V17h2V9L12 3zm-7 9.18V16l7 3.82L19 16v-3.82L12 16l-7-3.82z" />
        </svg>
      );
    case 'laptop':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <rect x="4" y="5" width="16" height="11" rx="1.5" />
          <path d="M2 19h20" />
        </svg>
      );
    case 'trend':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
          <polyline points="16 7 22 7 22 13" />
        </svg>
      );
    case 'leaf':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8z" />
        </svg>
      );
    case 'ball':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <polygon points="12 7.5 15.8 10.3 14.3 14.8 9.7 14.8 8.2 10.3" fill="currentColor" />
        </svg>
      );
    case 'masks':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M4 5h8v5a4 4 0 0 1-8 0V5z" />
          <path d="M12 9h8v5a4 4 0 0 1-8 0V9z" />
        </svg>
      );
    case 'info':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <line x1="12" y1="11" x2="12" y2="16" />
          <circle cx="12" cy="8" r="0.8" fill="currentColor" />
        </svg>
      );
    case 'users':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <circle cx="9" cy="8.5" r="3.2" />
          <path d="M3 19c0-3 2.7-5 6-5s6 2 6 5" />
          <circle cx="16.5" cy="9.5" r="2.5" />
          <path d="M16 14.2c2.8.3 5 1.9 5 4.8h-4.5" />
        </svg>
      );
    case 'doc':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <rect x="5" y="3" width="14" height="18" rx="2" />
          <line x1="8.5" y1="8.5" x2="15.5" y2="8.5" />
          <line x1="8.5" y1="12.5" x2="15.5" y2="12.5" />
        </svg>
      );
    case 'shield':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <path d="M12 3 4 6v6c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V6l-8-3z" />
          <polyline points="9 12 11 14 15 10" />
        </svg>
      );
    case 'mail':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <polyline points="3 7 12 13 21 7" />
        </svg>
      );
    case 'megaphone':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <path d="M3 11v2a2 2 0 0 0 2 2h2l5 4V5L7 9H5a2 2 0 0 0-2 2z" />
          <path d="M16 8.5a5 5 0 0 1 0 7" />
        </svg>
      );
  }
}

export default function Footer({ langCode = 'bn', onNavigate, onOpenAdvertise }) {
  const t = FOOTER_CONTENT[langCode] || FOOTER_CONTENT.bn;
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState({ type: '', text: '' });
  const [newsletterLoading, setNewsletterLoading] = useState(false);

  const handleLinkClick = (e, item) => {
    if (item.action === 'advertise' && onOpenAdvertise) {
      e.preventDefault();
      onNavigate?.('home', '#advertise');
      onOpenAdvertise();
      return;
    }
    if (item.page && onNavigate) {
      e.preventDefault();
      onNavigate(item.page, item.href);
      if (item.page === 'home' && item.href) {
        const targetId = item.href.replace('#', '');
        setTimeout(() => {
          document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      }
    }
  };

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    setNewsletterStatus({ type: '', text: '' });
    setNewsletterLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/contact/newsletter`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Subscription failed');
      setNewsletterEmail('');
      setNewsletterStatus({ type: 'success', text: t.newsletterSuccess });
    } catch (err) {
      setNewsletterStatus({ type: 'error', text: err.message });
    } finally {
      setNewsletterLoading(false);
    }
  };

  return (
    <footer className="ld-footer" aria-label={t.ariaLabel}>
      <div className="ld-footer-container">
        <div className="ld-footer-grid">
          {/* Column 1: Brand, About & Social */}
          <div id="footer-about" className="ld-footer-col ld-footer-brand-col">
            <a href="#home" className="ld-footer-logo-wrap" aria-label="লেখক দর্পণ">
              <img
                src="/Bengali Author Mirror Logo.png"
                alt="লেখক দর্পণ"
                className="ld-footer-logo"
              />
            </a>

            <h3 className="ld-footer-heading">{t.aboutHeading}</h3>

            <div className="ld-footer-tagline">
              <span className="ld-footer-tagline-bar" aria-hidden="true" />
              <span>{t.tagline}</span>
            </div>

            <p className="ld-footer-about">{t.aboutText}</p>

            <div className="ld-footer-socials">
              {['facebook', 'youtube', 'x', 'instagram', 'whatsapp'].map((social) => (
                <a
                  key={social}
                  href={`#${social}`}
                  className="ld-social-circle"
                  aria-label={social}
                >
                  <SocialIcon name={social} />
                </a>
              ))}
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="ld-footer-col">
            <h3 className="ld-footer-heading">{t.quickLinksTitle}</h3>
            <ul className="ld-footer-list">
              {t.quickLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="ld-footer-link"
                    onClick={(e) => handleLinkClick(e, link)}
                  >
                    <span className="ld-footer-chevron" aria-hidden="true">›</span>
                    <span>{link.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Categories */}
          <div className="ld-footer-col">
            <h3 className="ld-footer-heading">{t.categoriesTitle}</h3>
            <ul className="ld-footer-list">
              {t.categories.map((cat) => (
                <li key={cat.label}>
                  <a
                    href={cat.href}
                    className="ld-footer-link"
                    onClick={(e) => handleLinkClick(e, cat)}
                  >
                    <span className="ld-footer-item-icon">
                      <FooterItemIcon type={cat.icon} />
                    </span>
                    <span>{cat.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: About Us */}
          <div className="ld-footer-col">
            <h3 className="ld-footer-heading">{t.aboutLinksTitle}</h3>
            <ul className="ld-footer-list">
              {t.aboutLinks.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="ld-footer-link"
                    onClick={(e) => handleLinkClick(e, item)}
                  >
                    <span className="ld-footer-item-icon">
                      <FooterItemIcon type={item.icon} />
                    </span>
                    <span>{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 5: Contact */}
          <div id="footer-contact" className="ld-footer-col">
            <h3 className="ld-footer-heading">{t.contactTitle}</h3>
            <ul className="ld-footer-contact-list">
              <li className="ld-footer-contact-item">
                <span className="ld-contact-icon">
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
                  </svg>
                </span>
                <div>
                  <div>{t.addressLine1}</div>
                  <div>{t.addressLine2}</div>
                </div>
              </li>

              <li className="ld-footer-contact-item">
                <span className="ld-contact-icon">
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.3 1l-2.2 2.2z" />
                  </svg>
                </span>
                <a href="tel:+916033550539">{t.phone}</a>
              </li>

              <li className="ld-footer-contact-item">
                <span className="ld-contact-icon">
                  <FooterItemIcon type="mail" />
                </span>
                <a href={`mailto:${t.email}`}>{t.email}</a>
              </li>
            </ul>

            <div id="newsletter" className="ld-footer-newsletter">
              <div className="ld-footer-newsletter-title">{t.newsletterTitle}</div>
              <form className="ld-footer-newsletter-form" onSubmit={handleNewsletterSubmit}>
                <input
                  type="email"
                  required
                  placeholder={t.newsletterPlaceholder}
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                />
                <button type="submit" disabled={newsletterLoading}>
                  {newsletterLoading ? '...' : t.newsletterBtn}
                </button>
              </form>
              {newsletterStatus.text && (
                <p
                  className={`ld-footer-newsletter-msg ${
                    newsletterStatus.type === 'error' ? 'is-error' : 'is-success'
                  }`}
                >
                  {newsletterStatus.text}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Decorative Skyline Silhouette */}
      <div className="ld-footer-skyline" aria-hidden="true">
        <svg viewBox="0 0 1440 90" preserveAspectRatio="none">
          <path
            d="M0,90 L0,62 Q80,28 165,56 Q220,72 280,58 L310,58 L310,44 L322,44 L322,36 L336,24 L350,36 L350,44 L364,44 L364,34 L380,20 L396,34 L396,44 L410,44 L410,58 Q510,56 600,40 Q670,28 740,56 L775,56 L795,22 L815,56 L920,56 L940,22 L960,56 L1045,56 L1045,42 L1065,42 L1065,28 L1085,16 L1105,28 L1105,42 L1125,42 L1125,56 L1235,56 L1235,44 L1255,44 L1255,30 L1275,18 L1295,30 L1295,44 L1315,44 L1315,58 Q1380,44 1440,58 L1440,90 Z"
            fill="#4d1215"
          />
          {/* Cable-stayed bridge lines */}
          <line x1="795" y1="22" x2="755" y2="56" stroke="#8a181e" strokeWidth="1.5" />
          <line x1="795" y1="22" x2="840" y2="56" stroke="#8a181e" strokeWidth="1.5" />
          <line x1="795" y1="22" x2="865" y2="56" stroke="#8a181e" strokeWidth="1.2" />
          <line x1="940" y1="22" x2="890" y2="56" stroke="#8a181e" strokeWidth="1.2" />
          <line x1="940" y1="22" x2="985" y2="56" stroke="#8a181e" strokeWidth="1.5" />
          <rect x="0" y="86" width="1440" height="4" fill="#c21116" />
        </svg>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="ld-footer-bottom">
        <div className="ld-footer-container ld-footer-bottom-inner">
          <p className="ld-footer-copyright">{t.copyright}</p>

          <ul className="ld-footer-bottom-links">
            {t.bottomLinks.map((item) => (
              <li key={item.label}>
                <a href={item.href} onClick={(e) => handleLinkClick(e, item)}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
