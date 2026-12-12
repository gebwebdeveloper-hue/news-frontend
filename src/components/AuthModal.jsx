import { useCallback, useEffect, useRef, useState } from 'react';
import './AuthModal.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  '37631029927-bhm4d1cif9nhphia6ngif8nkeb6o2f4q.apps.googleusercontent.com';

const LABELS = {
  bn: {
    authTitleLogin: 'পাঠক লগইন',
    authTitleRegister: 'নতুন অ্যাকাউন্ট তৈরি করুন',
    nameLabel: 'পূর্ণ নাম',
    emailLabel: 'ইমেইল',
    passwordLabel: 'পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)',
    loginSubmit: 'লগইন করুন',
    registerSubmit: 'নিবন্ধন করুন',
    switchToRegister: 'নতুন পাঠক? নিবন্ধন করুন',
    switchToLogin: 'আগে থেকেই অ্যাকাউন্ট আছে? লগইন করুন',
    or: 'অথবা',
  },
  en: {
    authTitleLogin: 'Reader Sign In',
    authTitleRegister: 'Create Account',
    nameLabel: 'Full Name',
    emailLabel: 'Email',
    passwordLabel: 'Password (min 6 characters)',
    loginSubmit: 'Sign In',
    registerSubmit: 'Register',
    switchToRegister: 'New reader? Create an account',
    switchToLogin: 'Already have an account? Sign In',
    or: 'or',
  },
};

export default function AuthModal({ isOpen, langCode = 'bn', onClose, onAuthSuccess }) {
  const t = LABELS[langCode] || LABELS.bn;
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [authError, setAuthError] = useState('');
  const googleBtnRef = useRef(null);

  const formatAuthError = useCallback(
    (err) => {
      if (err?.name === 'TypeError' || /failed to fetch/i.test(err?.message || '')) {
        return langCode === 'bn'
          ? 'ব্যাকএন্ড সার্ভার (localhost:5000) চালু নেই। টার্মিনালে "cd backend && npm run dev" চালান।'
          : 'Backend server (http://localhost:5000) is not running. Start it with: cd backend && npm run dev';
      }
      return err?.message || 'Authentication failed';
    },
    [langCode]
  );

  const handleGoogleCredential = useCallback(
    async (response) => {
      setAuthError('');
      try {
        const res = await fetch(`${API_BASE}/api/auth/google`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ credential: response.credential }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Google authentication failed');
        setAuthForm({ name: '', email: '', password: '' });
        onAuthSuccess?.(json);
      } catch (err) {
        setAuthError(formatAuthError(err));
      }
    },
    [onAuthSuccess, formatAuthError]
  );

  useEffect(() => {
    if (!isOpen || !googleBtnRef.current) return;

    const renderGoogleButton = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return false;
      googleBtnRef.current.innerHTML = '';
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleGoogleCredential,
      });
      const containerWidth = googleBtnRef.current.parentElement?.clientWidth || 320;
      const btnWidth = Math.max(220, Math.min(368, Math.floor(containerWidth)));
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        text: 'continue_with',
        shape: 'rectangular',
        logo_alignment: 'left',
        width: btnWidth,
      });
      return true;
    };

    if (!renderGoogleButton()) {
      const timer = setInterval(() => {
        if (renderGoogleButton()) clearInterval(timer);
      }, 200);
      return () => clearInterval(timer);
    }
  }, [isOpen, handleGoogleCredential]);

  if (!isOpen) return null;

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload =
        authMode === 'login'
          ? { email: authForm.email, password: authForm.password }
          : authForm;

      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Authentication failed');
      setAuthForm({ name: '', email: '', password: '' });
      onAuthSuccess?.(json);
    } catch (err) {
      setAuthError(formatAuthError(err));
    }
  };

  return (
    <div className="ld-auth-modal-backdrop" role="dialog" aria-modal="true">
      <div className="ld-auth-modal">
        <button
          type="button"
          className="ld-auth-modal-close"
          onClick={onClose}
          aria-label="Close"
        >
          ×
        </button>
        <h2>{authMode === 'login' ? t.authTitleLogin : t.authTitleRegister}</h2>

        <div className="ld-auth-google-wrap">
          <div ref={googleBtnRef} className="ld-auth-google-btn" />
        </div>

        <div className="ld-auth-divider">
          <span>{t.or}</span>
        </div>

        <form onSubmit={handleAuthSubmit} className="ld-auth-form">
          {authMode === 'register' && (
            <label>
              <span>{t.nameLabel}</span>
              <input
                type="text"
                required
                value={authForm.name}
                onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
              />
            </label>
          )}
          <label>
            <span>{t.emailLabel}</span>
            <input
              type="email"
              required
              value={authForm.email}
              onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
            />
          </label>
          <label>
            <span>{t.passwordLabel}</span>
            <input
              type="password"
              minLength={6}
              required
              value={authForm.password}
              onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
            />
          </label>
          {authError && <p className="ld-auth-msg-err">{authError}</p>}
          <button type="submit" className="ld-auth-submit-btn">
            {authMode === 'login' ? t.loginSubmit : t.registerSubmit}
          </button>
        </form>

        <button
          type="button"
          className="ld-auth-switch-btn"
          onClick={() => {
            setAuthError('');
            setAuthMode((prev) => (prev === 'login' ? 'register' : 'login'));
          }}
        >
          {authMode === 'login' ? t.switchToRegister : t.switchToLogin}
        </button>
      </div>
    </div>
  );
}
