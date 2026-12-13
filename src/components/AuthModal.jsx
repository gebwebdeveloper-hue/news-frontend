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
    authTitleForgot: 'পাসওয়ার্ড পুনরুদ্ধার',
    authTitleReset: 'নতুন পাসওয়ার্ড সেট করুন',
    nameLabel: 'পূর্ণ নাম',
    emailLabel: 'ইমেইল',
    passwordLabel: 'পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)',
    resetCodeLabel: '৬-অঙ্কের ভেরিফিকেশন কোড',
    newPasswordLabel: 'নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)',
    loginSubmit: 'লগইন করুন',
    registerSubmit: 'নিবন্ধন করুন',
    forgotSubmit: 'রিসেট কোড পাঠান',
    resetSubmit: 'পাসওয়ার্ড পরিবর্তন করুন',
    forgotLink: 'পাসওয়ার্ড ভুলে গেছেন?',
    backToLogin: 'লগইনে ফিরে যান',
    switchToRegister: 'নতুন পাঠক? নিবন্ধন করুন',
    switchToLogin: 'আগে থেকেই অ্যাকাউন্ট আছে? লগইন করুন',
    or: 'অথবা',
  },
  en: {
    authTitleLogin: 'Reader Sign In',
    authTitleRegister: 'Create Account',
    authTitleForgot: 'Forgot Password',
    authTitleReset: 'Set New Password',
    nameLabel: 'Full Name',
    emailLabel: 'Email',
    passwordLabel: 'Password (min 6 characters)',
    resetCodeLabel: '6-Digit Verification Code',
    newPasswordLabel: 'New Password (min 6 characters)',
    loginSubmit: 'Sign In',
    registerSubmit: 'Register',
    forgotSubmit: 'Send Reset Code',
    resetSubmit: 'Reset Password',
    forgotLink: 'Forgot password?',
    backToLogin: 'Back to Sign In',
    switchToRegister: 'New reader? Create an account',
    switchToLogin: 'Already have an account? Sign In',
    or: 'or',
  },
};

export default function AuthModal({ isOpen, langCode = 'bn', onClose, onAuthSuccess }) {
  const t = LABELS[langCode] || LABELS.bn;
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({
    name: '',
    email: '',
    password: '',
    code: '',
    newPassword: '',
  });
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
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
    setAuthSuccess('');
    setSubmitting(true);
    try {
      if (authMode === 'forgot') {
        const res = await fetch(`${API_BASE}/api/auth/forgot-password`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: authForm.email }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to send reset code');
        setAuthSuccess(json.message);
        setAuthMode('reset');
        return;
      }

      if (authMode === 'reset') {
        const res = await fetch(`${API_BASE}/api/auth/reset-password`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: authForm.email,
            code: authForm.code,
            newPassword: authForm.newPassword,
          }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to reset password');
        setAuthForm((prev) => ({ ...prev, password: '', code: '', newPassword: '' }));
        setAuthSuccess(json.message);
        setAuthMode('login');
        return;
      }

      const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload =
        authMode === 'login'
          ? { email: authForm.email, password: authForm.password }
          : { name: authForm.name, email: authForm.email, password: authForm.password };

      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Authentication failed');
      setAuthForm({ name: '', email: '', password: '', code: '', newPassword: '' });
      onAuthSuccess?.(json);
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const titleByMode = {
    login: t.authTitleLogin,
    register: t.authTitleRegister,
    forgot: t.authTitleForgot,
    reset: t.authTitleReset,
  };

  const submitLabelByMode = {
    login: t.loginSubmit,
    register: t.registerSubmit,
    forgot: t.forgotSubmit,
    reset: t.resetSubmit,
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
        <h2>{titleByMode[authMode] || t.authTitleLogin}</h2>

        {(authMode === 'login' || authMode === 'register') && (
          <>
            <div className="ld-auth-google-wrap">
              <div ref={googleBtnRef} className="ld-auth-google-btn" />
            </div>

            <div className="ld-auth-divider">
              <span>{t.or}</span>
            </div>
          </>
        )}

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
          {(authMode === 'login' || authMode === 'register') && (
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
          )}
          {authMode === 'reset' && (
            <>
              <label>
                <span>{t.resetCodeLabel}</span>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  value={authForm.code}
                  onChange={(e) => setAuthForm({ ...authForm, code: e.target.value })}
                />
              </label>
              <label>
                <span>{t.newPasswordLabel}</span>
                <input
                  type="password"
                  minLength={6}
                  required
                  value={authForm.newPassword}
                  onChange={(e) => setAuthForm({ ...authForm, newPassword: e.target.value })}
                />
              </label>
            </>
          )}
          {authMode === 'login' && (
            <button
              type="button"
              className="ld-auth-forgot-link"
              onClick={() => {
                setAuthError('');
                setAuthSuccess('');
                setAuthMode('forgot');
              }}
            >
              {t.forgotLink}
            </button>
          )}
          {authError && <p className="ld-auth-msg-err">{authError}</p>}
          {authSuccess && <p className="ld-auth-msg-ok">{authSuccess}</p>}
          <button type="submit" className="ld-auth-submit-btn" disabled={submitting}>
            {submitting ? '...' : submitLabelByMode[authMode]}
          </button>
        </form>

        <button
          type="button"
          className="ld-auth-switch-btn"
          onClick={() => {
            setAuthError('');
            setAuthSuccess('');
            setAuthMode((prev) => (prev === 'login' ? 'register' : 'login'));
          }}
        >
          {authMode === 'login'
            ? t.switchToRegister
            : authMode === 'register'
            ? t.switchToLogin
            : t.backToLogin}
        </button>
      </div>
    </div>
  );
}
