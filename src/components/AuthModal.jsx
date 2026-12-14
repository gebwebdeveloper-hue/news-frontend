import { useCallback, useEffect, useRef, useState } from 'react';
import './AuthModal.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  '37631029927-bhm4d1cif9nhphia6ngif8nkeb6o2f4q.apps.googleusercontent.com';

const LABELS = {
  bn: {
    tabLogin: 'লগইন',
    tabSignIn: 'সাইন ইন',
    authTitleLogin: 'পাঠক লগইন',
    authTitleRegister: 'নতুন পাঠক সাইন ইন',
    authTitleVerify: 'ইমেইল যাচাই করুন',
    authTitleForgot: 'পাসওয়ার্ড পুনরুদ্ধার',
    authTitleReset: 'নতুন পাসওয়ার্ড সেট করুন',
    nameLabel: 'পূর্ণ নাম',
    emailLabel: 'ইমেইল',
    passwordLabel: 'পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)',
    otpLabel: '৬-অঙ্কের ইমেইল OTP',
    verifyHint: 'আপনার ইমেইলে পাঠানো ৬-অঙ্কের OTP দিন:',
    resetCodeLabel: '৬-অঙ্কের ভেরিফিকেশন কোড',
    newPasswordLabel: 'নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)',
    loginSubmit: 'লগইন করুন',
    registerSubmit: 'সাইন ইন করুন',
    verifySubmit: 'OTP যাচাই করুন',
    resendOtp: 'আবার OTP পাঠান',
    forgotSubmit: 'রিসেট কোড পাঠান',
    resetSubmit: 'পাসওয়ার্ড পরিবর্তন করুন',
    forgotLink: 'পাসওয়ার্ড ভুলে গেছেন?',
    backToLogin: 'লগইনে ফিরে যান',
    switchToRegister: 'নতুন পাঠক? সাইন ইন করুন',
    switchToLogin: 'আগে থেকেই অ্যাকাউন্ট আছে? লগইন করুন',
    or: 'অথবা',
  },
  en: {
    tabLogin: 'Login',
    tabSignIn: 'Sign In',
    authTitleLogin: 'Reader Login',
    authTitleRegister: 'New Reader Sign In',
    authTitleVerify: 'Verify Your Email',
    authTitleForgot: 'Forgot Password',
    authTitleReset: 'Set New Password',
    nameLabel: 'Full Name',
    emailLabel: 'Email',
    passwordLabel: 'Password (min 6 characters)',
    otpLabel: '6-Digit Email OTP',
    verifyHint: 'Enter the 6-digit OTP sent to',
    resetCodeLabel: '6-Digit Verification Code',
    newPasswordLabel: 'New Password (min 6 characters)',
    loginSubmit: 'Login',
    registerSubmit: 'Sign In',
    verifySubmit: 'Verify OTP',
    resendOtp: 'Resend OTP',
    forgotSubmit: 'Send Reset Code',
    resetSubmit: 'Reset Password',
    forgotLink: 'Forgot password?',
    backToLogin: 'Back to Login',
    switchToRegister: 'New user? Sign In',
    switchToLogin: 'Already signed in before? Login',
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
        const isLocal = /localhost|127\.0\.0\.1/i.test(API_BASE);
        if (isLocal) {
          return langCode === 'bn'
            ? `ব্যাকএন্ড সার্ভার (${API_BASE}) চালু নেই। টার্মিনালে "cd backend && npm run dev" চালান।`
            : `Backend server (${API_BASE}) is not running. Start it with: cd backend && npm run dev`;
        }
        return langCode === 'bn'
          ? 'সার্ভারের সাথে সংযোগ করা যাচ্ছে না। অনুগ্রহ করে একটু পরে আবার চেষ্টা করুন।'
          : 'Unable to reach the server right now. Please try again in a moment.';
      }
      return err?.message || 'Authentication failed';
    },
    [langCode]
  );

  const handleGoogleCredential = useCallback(
    async (response) => {
      setAuthError('');
      setAuthSuccess('');
      try {
        const res = await fetch(`${API_BASE}/api/auth/google`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ credential: response.credential, mode: authMode }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Google authentication failed');
        setAuthForm({ name: '', email: '', password: '', code: '', newPassword: '' });
        onAuthSuccess?.(json);
      } catch (err) {
        setAuthError(formatAuthError(err));
      }
    },
    [authMode, onAuthSuccess, formatAuthError]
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
  }, [isOpen, authMode, handleGoogleCredential]);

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

      if (authMode === 'verify') {
        const res = await fetch(`${API_BASE}/api/auth/verify-email`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: authForm.email,
            code: authForm.code,
          }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'OTP verification failed');
        setAuthForm({ name: '', email: '', password: '', code: '', newPassword: '' });
        setAuthMode('login');
        onAuthSuccess?.(json);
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

      if (json.requiresVerification) {
        setAuthForm((prev) => ({
          ...prev,
          email: json.email || prev.email,
          code: '',
        }));
        setAuthMode('verify');
        if (res.ok) {
          setAuthSuccess(json.message);
        } else {
          setAuthError(json.error || 'Please verify your email via OTP');
        }
        return;
      }

      if (!res.ok) throw new Error(json.error || 'Authentication failed');
      setAuthForm({ name: '', email: '', password: '', code: '', newPassword: '' });
      onAuthSuccess?.(json);
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    setAuthError('');
    setAuthSuccess('');
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/resend-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: authForm.email }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to resend OTP');
      setAuthSuccess(json.message);
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const titleByMode = {
    login: t.authTitleLogin,
    register: t.authTitleRegister,
    verify: t.authTitleVerify,
    forgot: t.authTitleForgot,
    reset: t.authTitleReset,
  };

  const submitLabelByMode = {
    login: t.loginSubmit,
    register: t.registerSubmit,
    verify: t.verifySubmit,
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
            <div className="ld-auth-mode-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={authMode === 'login'}
                className={`ld-auth-mode-tab ${authMode === 'login' ? 'is-active' : ''}`}
                onClick={() => {
                  setAuthError('');
                  setAuthSuccess('');
                  setAuthMode('login');
                }}
              >
                {t.tabLogin}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={authMode === 'register'}
                className={`ld-auth-mode-tab ${authMode === 'register' ? 'is-active' : ''}`}
                onClick={() => {
                  setAuthError('');
                  setAuthSuccess('');
                  setAuthMode('register');
                }}
              >
                {t.tabSignIn}
              </button>
            </div>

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
          {authMode !== 'verify' && (
            <label>
              <span>{t.emailLabel}</span>
              <input
                type="email"
                required
                value={authForm.email}
                onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
              />
            </label>
          )}
          {authMode === 'verify' && (
            <>
              <p className="ld-auth-verify-hint">
                {t.verifyHint} <strong>{authForm.email}</strong>
              </p>
              <label>
                <span>{t.otpLabel}</span>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={authForm.code}
                  onChange={(e) => setAuthForm({ ...authForm, code: e.target.value })}
                />
              </label>
              <button
                type="button"
                className="ld-auth-forgot-link"
                onClick={handleResendOtp}
                disabled={submitting}
              >
                {t.resendOtp}
              </button>
            </>
          )}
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
