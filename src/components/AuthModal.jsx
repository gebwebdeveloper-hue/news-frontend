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
    authTitleGooglePhone: 'ফোন নম্বর দিন',
    firstNameLabel: 'প্রথম নাম',
    lastNameLabel: 'শেষ নাম',
    phoneLabel: 'ফোন নম্বর',
    emailLabel: 'ইমেইল',
    passwordLabel: 'পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)',
    otpLabel: '৬-অঙ্কের ইমেইল OTP',
    verifyHint: 'আপনার ইমেইলে পাঠানো ৬-অঙ্কের OTP দিন:',
    googlePhoneHint: 'Google দিয়ে সাইন ইন সম্পন্ন করতে আপনার ফোন নম্বর সংরক্ষণ করুন:',
    resetCodeLabel: '৬-অঙ্কের ভেরিফিকেশন কোড',
    newPasswordLabel: 'নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)',
    loginSubmit: 'লগইন করুন',
    registerSubmit: 'সাইন ইন করুন',
    verifySubmit: 'OTP যাচাই করুন',
    resendOtp: 'আবার OTP পাঠান',
    forgotSubmit: 'রিসেট কোড পাঠান',
    resetSubmit: 'পাসওয়ার্ড পরিবর্তন করুন',
    savePhoneSubmit: 'সংরক্ষণ করুন ও এগিয়ে যান',
    forgotLink: 'পাসওয়ার্ড ভুলে গেছেন?',
    backToLogin: 'লগইনে ফিরে যান',
    switchToRegister: 'নতুন পাঠক? সাইন ইন করুন',
    switchToLogin: 'আগে থেকেই অ্যাকাউন্ট আছে? লগইন করুন',
    or: 'অথবা',
    showPassword: 'পাসওয়ার্ড দেখুন',
    hidePassword: 'পাসওয়ার্ড লুকান',
  },
  en: {
    tabLogin: 'Login',
    tabSignIn: 'Sign In',
    authTitleLogin: 'Reader Login',
    authTitleRegister: 'New Reader Sign In',
    authTitleVerify: 'Verify Your Email',
    authTitleForgot: 'Forgot Password',
    authTitleReset: 'Set New Password',
    authTitleGooglePhone: 'Phone Number Required',
    firstNameLabel: 'First Name',
    lastNameLabel: 'Last Name',
    phoneLabel: 'Phone Number',
    emailLabel: 'Email',
    passwordLabel: 'Password (min 6 characters)',
    otpLabel: '6-Digit Email OTP',
    verifyHint: 'Enter the 6-digit OTP sent to',
    googlePhoneHint: 'Please save your phone number to complete Google Sign-In:',
    resetCodeLabel: '6-Digit Verification Code',
    newPasswordLabel: 'New Password (min 6 characters)',
    loginSubmit: 'Login',
    registerSubmit: 'Sign In',
    verifySubmit: 'Verify OTP',
    resendOtp: 'Resend OTP',
    forgotSubmit: 'Send Reset Code',
    resetSubmit: 'Reset Password',
    savePhoneSubmit: 'Save & Continue',
    forgotLink: 'Forgot password?',
    backToLogin: 'Back to Login',
    switchToRegister: 'New user? Sign In',
    switchToLogin: 'Already signed in before? Login',
    or: 'or',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
  },
};

function EyeIcon({ visible }) {
  if (visible) {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </svg>
    );
  }
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

const INITIAL_FORM = {
  firstName: '',
  lastName: '',
  phone: '',
  email: '',
  password: '',
  code: '',
  newPassword: '',
};

export default function AuthModal({ isOpen, langCode = 'bn', onClose, onAuthSuccess }) {
  const t = LABELS[langCode] || LABELS.bn;
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState(INITIAL_FORM);
  const [pendingGoogleAuth, setPendingGoogleAuth] = useState(null);
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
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
        if (!json.user?.phone) {
          setPendingGoogleAuth(json);
          setAuthForm((prev) => ({ ...prev, phone: '' }));
          setAuthMode('google-phone');
          return;
        }
        setAuthForm(INITIAL_FORM);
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

      if (authMode === 'google-phone') {
        const res = await fetch(`${API_BASE}/api/auth/phone`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${pendingGoogleAuth?.token || ''}`,
          },
          body: JSON.stringify({ phone: authForm.phone }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to save phone number');
        const completedAuth = { token: pendingGoogleAuth.token, user: json.user };
        setPendingGoogleAuth(null);
        setAuthForm(INITIAL_FORM);
        setAuthMode('login');
        onAuthSuccess?.(completedAuth);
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
        setAuthForm(INITIAL_FORM);
        setAuthMode('login');
        onAuthSuccess?.(json);
        return;
      }

      const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload =
        authMode === 'login'
          ? { email: authForm.email, password: authForm.password }
          : {
              firstName: authForm.firstName,
              lastName: authForm.lastName,
              phone: authForm.phone,
              email: authForm.email,
              password: authForm.password,
            };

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
      setAuthForm(INITIAL_FORM);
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
    'google-phone': t.authTitleGooglePhone,
  };

  const submitLabelByMode = {
    login: t.loginSubmit,
    register: t.registerSubmit,
    verify: t.verifySubmit,
    forgot: t.forgotSubmit,
    reset: t.resetSubmit,
    'google-phone': t.savePhoneSubmit,
  };

  return (
    <div className="ld-auth-modal-backdrop" role="dialog" aria-modal="true">
      <div className="ld-auth-modal">
        {authMode !== 'google-phone' && (
          <button
            type="button"
            className="ld-auth-modal-close"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        )}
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
            <>
              <div className="ld-auth-name-row">
                <label>
                  <span>{t.firstNameLabel}</span>
                  <input
                    type="text"
                    required
                    value={authForm.firstName}
                    onChange={(e) => setAuthForm({ ...authForm, firstName: e.target.value })}
                  />
                </label>
                <label>
                  <span>{t.lastNameLabel}</span>
                  <input
                    type="text"
                    required
                    value={authForm.lastName}
                    onChange={(e) => setAuthForm({ ...authForm, lastName: e.target.value })}
                  />
                </label>
              </div>
              <label>
                <span>{t.phoneLabel}</span>
                <input
                  type="tel"
                  required
                  value={authForm.phone}
                  onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })}
                />
              </label>
            </>
          )}
          {authMode === 'google-phone' && (
            <>
              <p className="ld-auth-verify-hint">{t.googlePhoneHint}</p>
              <label>
                <span>{t.phoneLabel}</span>
                <input
                  type="tel"
                  required
                  autoFocus
                  value={authForm.phone}
                  onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })}
                />
              </label>
            </>
          )}
          {authMode !== 'verify' && authMode !== 'google-phone' && (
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
              <div className="ld-auth-password-wrap">
                <input
                  type={showPassword ? 'text' : 'password'}
                  minLength={6}
                  required
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                />
                <button
                  type="button"
                  className="ld-auth-eye-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? t.hidePassword : t.showPassword}
                  aria-pressed={showPassword}
                >
                  <EyeIcon visible={showPassword} />
                </button>
              </div>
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
                <div className="ld-auth-password-wrap">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    minLength={6}
                    required
                    value={authForm.newPassword}
                    onChange={(e) => setAuthForm({ ...authForm, newPassword: e.target.value })}
                  />
                  <button
                    type="button"
                    className="ld-auth-eye-btn"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    aria-label={showNewPassword ? t.hidePassword : t.showPassword}
                    aria-pressed={showNewPassword}
                  >
                    <EyeIcon visible={showNewPassword} />
                  </button>
                </div>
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

        {authMode !== 'google-phone' && (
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
        )}
      </div>
    </div>
  );
}
