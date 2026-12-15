import { useCallback, useEffect, useState } from 'react';
import AdminDashboard from './admin/AdminDashboard';
import AdminNewspaper from './admin/AdminNewspaper';
import AdminReaders from './admin/AdminReaders';
import AdminCrm from './admin/AdminCrm';
import AdminPurchases from './admin/AdminPurchases';
import AdminManageHome from './admin/AdminManageHome';
import AdminGames from './admin/AdminGames';
import AdminAdvertise from './admin/AdminAdvertise';
import AdminWritings from './admin/AdminWritings';
import AdminWriters from './admin/AdminWriters';
import AdminAnnouncements from './admin/AdminAnnouncements';
import AdminSubscription from './admin/AdminSubscription';
import './AdminPanel.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const ADMIN_TOKEN_KEY = 'ld_admin_token';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', subtitle: 'Overview & recent activity' },
  { id: 'newspaper', label: 'Newspaper', subtitle: 'Upload & manage daily e-paper PDFs' },
  { id: 'manage-home', label: 'Manage Home', subtitle: 'Edit hero card background image & taglines' },
  { id: 'games', label: 'Games', subtitle: 'Manage active games & quiz questions' },
  { id: 'readers', label: 'Readers', subtitle: 'Registered users & subscriptions' },
  { id: 'crm', label: 'CRM Database', subtitle: 'Contacts, phone numbers, stages, notes & export' },
  { id: 'purchases', label: 'Purchases', subtitle: 'Paid orders & revenue' },
  { id: 'subscription', label: 'Subscription', subtitle: 'Manage newspaper covers & latest banner' },
  { id: 'advertise', label: 'Advertise', subtitle: 'Advertising inquiries & status' },
  { id: 'writings', label: 'Submissions', subtitle: 'Reader writing submissions & editorial review' },
  { id: 'writers', label: 'Writers', subtitle: 'Add, edit, or remove featured writers' },
  { id: 'announcements', label: 'Announcements', subtitle: 'Publish notices with image or PDF attachments' },
];

function NavIcon({ id }) {
  if (id === 'dashboard') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="3" y="3" width="7" height="9" rx="1.5" />
        <rect x="14" y="3" width="7" height="5" rx="1.5" />
        <rect x="14" y="12" width="7" height="9" rx="1.5" />
        <rect x="3" y="16" width="7" height="5" rx="1.5" />
      </svg>
    );
  }
  if (id === 'newspaper') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" />
        <path d="M18 14h-8" />
        <path d="M15 18h-5" />
        <path d="M10 6h8v4h-8V6Z" />
      </svg>
    );
  }
  if (id === 'manage-home') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M3 10.5L12 3l9 7.5" />
        <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
        <path d="M9 21v-6h6v6" />
      </svg>
    );
  }
  if (id === 'games') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="2" y="6" width="20" height="12" rx="4" />
        <line x1="6" y1="12" x2="10" y2="12" />
        <line x1="8" y1="10" x2="8" y2="14" />
        <circle cx="15.5" cy="11" r="1" fill="currentColor" />
        <circle cx="17.5" cy="13" r="1" fill="currentColor" />
      </svg>
    );
  }
  if (id === 'readers') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    );
  }
  if (id === 'crm') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <ellipse cx="12" cy="5" rx="9" ry="3" />
        <path d="M3 5v14a9 3 0 0 0 18 0V5" />
        <path d="M3 12a9 3 0 0 0 18 0" />
      </svg>
    );
  }
  if (id === 'advertise') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M3 11v2a2 2 0 0 0 2 2h2l5 4V5L7 9H5a2 2 0 0 0-2 2z" />
        <path d="M16 8.5a5 5 0 0 1 0 7" />
      </svg>
    );
  }
  if (id === 'writings') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
      </svg>
    );
  }
  if (id === 'writers') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z" />
        <line x1="16" y1="8" x2="2" y2="22" />
        <line x1="17.5" y1="15" x2="9" y2="15" />
      </svg>
    );
  }
  if (id === 'announcements') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 11v2a2 2 0 0 0 2 2h2l5 4V5L7 9H5a2 2 0 0 0-2 2z" />
        <path d="M16 8.5a5 5 0 0 1 0 7" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <line x1="2" y1="10" x2="22" y2="10" />
    </svg>
  );
}

function getInitialTab() {
  const hash = window.location.hash.replace('#', '');
  return NAV_ITEMS.some((item) => item.id === hash) ? hash : 'dashboard';
}

export default function AdminPanel({ onBackHome }) {
  const [adminToken, setAdminToken] = useState(() => localStorage.getItem(ADMIN_TOKEN_KEY) || '');
  const [admin, setAdmin] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(Boolean(localStorage.getItem(ADMIN_TOKEN_KEY)));
  const [activeTab, setActiveTab] = useState(getInitialTab);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const [overview, setOverview] = useState({
    stats: { totalUsers: 0, activeSubscribers: 0, totalEditions: 0, paidPurchases: 0 },
    editions: [],
    users: [],
    purchases: [],
    pricing: { monthlyInr: 59, quarterlyInr: 159, yearlyInr: 599 },
    inquiries: [],
  });
  const [overviewLoading, setOverviewLoading] = useState(false);
  const [overviewError, setOverviewError] = useState('');

  const loadOverview = useCallback(async (token) => {
    if (!token) return;
    setOverviewLoading(true);
    setOverviewError('');
    try {
      const res = await fetch(`${API_BASE}/api/admin/overview`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load admin data');
      setOverview(json);
    } catch (err) {
      setOverviewError(err.message);
    } finally {
      setOverviewLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!adminToken) {
      setAdmin(null);
      setCheckingAuth(false);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/api/admin/me`, {
          headers: { Authorization: `Bearer ${adminToken}` },
        });
        const json = await res.json();
        if (!res.ok) throw new Error('Session expired');
        if (!cancelled) {
          setAdmin(json.admin);
          loadOverview(adminToken);
        }
      } catch {
        if (!cancelled) {
          localStorage.removeItem(ADMIN_TOKEN_KEY);
          setAdminToken('');
          setAdmin(null);
        }
      } finally {
        if (!cancelled) setCheckingAuth(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [adminToken, loadOverview]);

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
    if (window.location.pathname === '/admin') {
      window.history.replaceState({}, '', `/admin#${tabId}`);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Admin login failed');

      localStorage.setItem(ADMIN_TOKEN_KEY, json.token);
      setAdminToken(json.token);
      setAdmin(json.admin);
      setLoginForm({ email: '', password: '' });
    } catch (err) {
      const isNetwork = err.name === 'TypeError' || /failed to fetch/i.test(err.message);
      setLoginError(
        isNetwork
          ? 'Backend server (http://localhost:5000) is not running. Start it with: cd backend && npm run dev'
          : err.message
      );
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    setAdminToken('');
    setAdmin(null);
  };

  if (checkingAuth) {
    return (
      <section className="ld-admin-auth-page">
        <div className="ld-admin-login-card">
          <p className="ld-adm-empty">Verifying admin session...</p>
        </div>
      </section>
    );
  }

  if (!admin) {
    return (
      <section className="ld-admin-auth-page">
        <div className="ld-admin-login-card">
          <div className="ld-admin-login-header">
            <span className="ld-admin-login-kicker">Lekhak Darpan</span>
            <h1>Admin Portal</h1>
            <p>Sign in with your administrator credentials</p>
          </div>

          <form onSubmit={handleLogin} className="ld-admin-login-form">
            <label>
              <span>Admin Email</span>
              <input
                type="email"
                required
                placeholder="admin@example.com"
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
              />
            </label>

            <label>
              <span>Password</span>
              <div className="ld-admin-password-wrap">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                />
                <button
                  type="button"
                  className="ld-admin-eye-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </label>

            {loginError && <p className="ld-adm-alert is-error">{loginError}</p>}

            <button type="submit" className="ld-adm-btn-primary" disabled={loginLoading}>
              {loginLoading && <span className="ld-adm-spinner" aria-hidden="true" />}
              <span>{loginLoading ? 'Signing in...' : 'Sign In to Admin Panel'}</span>
            </button>
          </form>

          {onBackHome && (
            <button type="button" className="ld-admin-back-link" onClick={onBackHome}>
              ← Back to Website
            </button>
          )}
        </div>
      </section>
    );
  }

  const activeNav = NAV_ITEMS.find((item) => item.id === activeTab) || NAV_ITEMS[0];

  return (
    <div className="ld-admin-shell">
      {mobileMenuOpen && (
        <div
          className="ld-admin-sidebar-backdrop"
          role="presentation"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <aside
        className={`ld-admin-sidebar ${mobileMenuOpen ? 'is-open' : ''}`}
        aria-label="Admin navigation"
      >
        <div className="ld-admin-brand">
          <div className="ld-admin-brand-logo-wrap">
            <img
              src="/Bengali Author Mirror Logo.png"
              alt="Lekhak Darpan"
              className="ld-admin-brand-logo"
            />
          </div>
          <div className="ld-admin-brand-text">
            <strong>Lekhak Darpan</strong>
            <span>Admin Console</span>
          </div>
          <button
            type="button"
            className="ld-admin-drawer-close"
            aria-label="Close menu"
            onClick={() => setMobileMenuOpen(false)}
          >
            ×
          </button>
        </div>

        <nav className="ld-admin-nav">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`ld-admin-nav-btn ${isActive ? 'is-active' : ''}`}
                onClick={() => handleSelectTab(item.id)}
              >
                <span className="ld-admin-nav-icon">
                  <NavIcon id={item.id} />
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="ld-admin-sidebar-footer">
          <div className="ld-admin-user-chip">
            <span className="ld-admin-user-label">Signed in as</span>
            <strong title={admin.email}>{admin.email}</strong>
          </div>

          {onBackHome && (
            <button type="button" className="ld-admin-side-btn" onClick={onBackHome}>
              ← Back to Website
            </button>
          )}

          <button type="button" className="ld-admin-side-btn is-logout" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </aside>

      <div className="ld-admin-main">
        <header className="ld-admin-header">
          <div className="ld-admin-header-left">
            <button
              type="button"
              className="ld-admin-menu-btn"
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen(true)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <div>
              <h1 className="ld-admin-page-title">{activeNav.label}</h1>
              <p className="ld-admin-page-sub">{activeNav.subtitle}</p>
            </div>
          </div>

          <div className="ld-admin-header-actions">
            <button
              type="button"
              className="ld-adm-btn-secondary"
              onClick={() => loadOverview(adminToken)}
              disabled={overviewLoading}
            >
              {overviewLoading ? 'Syncing...' : 'Sync Data'}
            </button>
            {onBackHome && (
              <button
                type="button"
                className="ld-adm-btn-secondary ld-admin-mobile-only"
                onClick={onBackHome}
              >
                Website
              </button>
            )}
            <button
              type="button"
              className="ld-adm-btn-secondary ld-admin-mobile-only"
              onClick={handleLogout}
            >
              Sign Out
            </button>
          </div>
        </header>

        <main className="ld-admin-content">
          {overviewError && <p className="ld-adm-alert is-error">{overviewError}</p>}

          {activeTab === 'dashboard' && (
            <AdminDashboard
              overview={overview}
              onNavigate={handleSelectTab}
              onRefresh={() => loadOverview(adminToken)}
              loading={overviewLoading}
            />
          )}

          {activeTab === 'newspaper' && (
            <AdminNewspaper
              adminToken={adminToken}
              editions={overview.editions}
              loading={overviewLoading}
              onRefresh={() => loadOverview(adminToken)}
            />
          )}

          {activeTab === 'manage-home' && <AdminManageHome adminToken={adminToken} />}

          {activeTab === 'games' && <AdminGames adminToken={adminToken} />}

          {activeTab === 'readers' && (
            <AdminReaders
              users={overview.users}
              loading={overviewLoading}
              onRefresh={() => loadOverview(adminToken)}
            />
          )}

          {activeTab === 'crm' && <AdminCrm adminToken={adminToken} />}

          {activeTab === 'purchases' && (
            <AdminPurchases
              adminToken={adminToken}
              pricing={overview.pricing}
              purchases={overview.purchases}
              loading={overviewLoading}
              onRefresh={() => loadOverview(adminToken)}
            />
          )}

          {activeTab === 'advertise' && (
            <AdminAdvertise
              adminToken={adminToken}
              inquiries={overview.inquiries}
              loading={overviewLoading}
              onRefresh={() => loadOverview(adminToken)}
            />
          )}

          {activeTab === 'writings' && <AdminWritings adminToken={adminToken} />}

          {activeTab === 'subscription' && <AdminSubscription adminToken={adminToken} />}

          {activeTab === 'writers' && <AdminWriters adminToken={adminToken} />}

          {activeTab === 'announcements' && <AdminAnnouncements adminToken={adminToken} />}
        </main>
      </div>
    </div>
  );
}
