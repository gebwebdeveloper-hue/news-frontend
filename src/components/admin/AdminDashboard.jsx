import './AdminDashboard.css';

export default function AdminDashboard({ overview, onNavigate, onRefresh, loading }) {
  const { stats, editions = [], users = [], purchases = [] } = overview;

  const recentEditions = editions.slice(0, 5);
  const recentPurchases = purchases.slice(0, 5);
  const recentReaders = users.slice(0, 5);

  return (
    <div className="ld-adm-dash">
      <div className="ld-adm-dash-stats">
        <button
          type="button"
          className="ld-adm-stat-card"
          onClick={() => onNavigate('readers')}
        >
          <div className="ld-adm-stat-top">
            <span className="ld-adm-stat-label">Total Readers</span>
            <span className="ld-adm-stat-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </span>
          </div>
          <strong className="ld-adm-stat-val">{stats.totalUsers}</strong>
          <span className="ld-adm-stat-hint">Manage readers →</span>
        </button>

        <button
          type="button"
          className="ld-adm-stat-card"
          onClick={() => onNavigate('readers')}
        >
          <div className="ld-adm-stat-top">
            <span className="ld-adm-stat-label">Active Subscribers</span>
            <span className="ld-adm-stat-icon is-green" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </span>
          </div>
          <strong className="ld-adm-stat-val">{stats.activeSubscribers}</strong>
          <span className="ld-adm-stat-hint">View active plans →</span>
        </button>

        <button
          type="button"
          className="ld-adm-stat-card"
          onClick={() => onNavigate('newspaper')}
        >
          <div className="ld-adm-stat-top">
            <span className="ld-adm-stat-label">Newspaper Editions</span>
            <span className="ld-adm-stat-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" />
                <path d="M18 14h-8" />
                <path d="M15 18h-5" />
                <path d="M10 6h8v4h-8V6Z" />
              </svg>
            </span>
          </div>
          <strong className="ld-adm-stat-val">{stats.totalEditions}</strong>
          <span className="ld-adm-stat-hint">Upload &amp; manage →</span>
        </button>

        <button
          type="button"
          className="ld-adm-stat-card"
          onClick={() => onNavigate('purchases')}
        >
          <div className="ld-adm-stat-top">
            <span className="ld-adm-stat-label">Paid Purchases</span>
            <span className="ld-adm-stat-icon is-amber" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="2" y="5" width="20" height="14" rx="2" />
                <line x1="2" y1="10" x2="22" y2="10" />
              </svg>
            </span>
          </div>
          <strong className="ld-adm-stat-val">{stats.paidPurchases}</strong>
          <span className="ld-adm-stat-hint">View transactions →</span>
        </button>
      </div>

      <div className="ld-adm-dash-quick">
        <div className="ld-adm-dash-quick-text">
          <h2>Quick Actions</h2>
          <p>Jump directly to an administrative section or refresh live counts.</p>
        </div>
        <div className="ld-adm-dash-quick-actions">
          <button
            type="button"
            className="ld-adm-btn-primary"
            onClick={() => onNavigate('newspaper')}
          >
            + Upload Newspaper PDF
          </button>
          <button
            type="button"
            className="ld-adm-btn-secondary"
            onClick={onRefresh}
            disabled={loading}
          >
            {loading ? 'Refreshing...' : 'Refresh Data'}
          </button>
        </div>
      </div>

      <div className="ld-adm-dash-grid">
        <div className="ld-adm-card">
          <div className="ld-adm-card-head">
            <h3>Recent Newspaper Editions</h3>
            <button
              type="button"
              className="ld-adm-link-btn"
              onClick={() => onNavigate('newspaper')}
            >
              Open Newspaper →
            </button>
          </div>
          {recentEditions.length === 0 ? (
            <p className="ld-adm-empty">No editions uploaded yet.</p>
          ) : (
            <ul className="ld-adm-mini-list">
              {recentEditions.map((ed) => (
                <li key={ed._id || ed.date} className="ld-adm-mini-item">
                  <div>
                    <strong>{ed.title || 'Daily Edition'}</strong>
                    <span>{ed.date}</span>
                  </div>
                  <span className="ld-adm-pill">PDF</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="ld-adm-card">
          <div className="ld-adm-card-head">
            <h3>Recent Readers</h3>
            <button
              type="button"
              className="ld-adm-link-btn"
              onClick={() => onNavigate('readers')}
            >
              Open Readers →
            </button>
          </div>
          {recentReaders.length === 0 ? (
            <p className="ld-adm-empty">No registered readers yet.</p>
          ) : (
            <ul className="ld-adm-mini-list">
              {recentReaders.map((u) => {
                const isSub =
                  u.subscription?.active &&
                  u.subscription?.expiresAt &&
                  new Date(u.subscription.expiresAt) > new Date();
                return (
                  <li key={u._id} className="ld-adm-mini-item">
                    <div>
                      <strong>{u.name}</strong>
                      <span>{u.email}</span>
                    </div>
                    <span className={`ld-adm-badge ${isSub ? 'is-active' : ''}`}>
                      {isSub ? 'Active' : 'Free'}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="ld-adm-card ld-adm-dash-span">
          <div className="ld-adm-card-head">
            <h3>Recent Paid Purchases</h3>
            <button
              type="button"
              className="ld-adm-link-btn"
              onClick={() => onNavigate('purchases')}
            >
              Open Purchases →
            </button>
          </div>
          {recentPurchases.length === 0 ? (
            <p className="ld-adm-empty">No paid purchases recorded yet.</p>
          ) : (
            <div className="ld-adm-table-wrap">
              <table className="ld-adm-table">
                <thead>
                  <tr>
                    <th>Reader</th>
                    <th>Plan</th>
                    <th>Edition Date</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {recentPurchases.map((p) => (
                    <tr key={p._id}>
                      <td>{p.userId?.name || p.userId?.email || 'Reader'}</td>
                      <td className="ld-adm-cap">{p.plan}</td>
                      <td>{p.newspaperDate || '—'}</td>
                      <td>₹{p.amountInr}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
