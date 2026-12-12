import { useMemo, useState } from 'react';
import './AdminReaders.css';

function isActiveSubscriber(user) {
  return Boolean(
    user.subscription?.active &&
      user.subscription?.expiresAt &&
      new Date(user.subscription.expiresAt) > new Date()
  );
}

export default function AdminReaders({ users = [], loading, onRefresh }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all');

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      const active = isActiveSubscriber(u);
      if (filter === 'active' && !active) return false;
      if (filter === 'free' && active) return false;
      if (!q) return true;
      return (
        String(u.name || '').toLowerCase().includes(q) ||
        String(u.email || '').toLowerCase().includes(q)
      );
    });
  }, [users, searchQuery, filter]);

  const activeCount = useMemo(
    () => users.filter((u) => isActiveSubscriber(u)).length,
    [users]
  );

  return (
    <div className="ld-adm-readers">
      <div className="ld-adm-card">
        <div className="ld-adm-card-head ld-adm-readers-head">
          <div>
            <h3>Registered Readers ({users.length})</h3>
            <p className="ld-adm-card-sub">
              {activeCount} active subscriber{activeCount === 1 ? '' : 's'} &middot;{' '}
              {users.length - activeCount} free reader{users.length - activeCount === 1 ? '' : 's'}
            </p>
          </div>

          <div className="ld-adm-readers-controls">
            <div className="ld-adm-filter-pills" role="tablist" aria-label="Filter readers">
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'all'}
                className={`ld-adm-filter-pill ${filter === 'all' ? 'is-selected' : ''}`}
                onClick={() => setFilter('all')}
              >
                All
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'active'}
                className={`ld-adm-filter-pill ${filter === 'active' ? 'is-selected' : ''}`}
                onClick={() => setFilter('active')}
              >
                Active
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'free'}
                className={`ld-adm-filter-pill ${filter === 'free' ? 'is-selected' : ''}`}
                onClick={() => setFilter('free')}
              >
                Free
              </button>
            </div>

            <input
              type="search"
              className="ld-adm-search"
              placeholder="Search name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />

            <button
              type="button"
              className="ld-adm-btn-secondary"
              onClick={onRefresh}
              disabled={loading}
            >
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
        </div>

        {filteredUsers.length === 0 ? (
          <p className="ld-adm-empty">
            {users.length === 0 ? 'No registered readers yet.' : 'No readers match your filter.'}
          </p>
        ) : (
          <div className="ld-adm-table-wrap">
            <table className="ld-adm-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Subscription</th>
                  <th>Expires</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => {
                  const active = isActiveSubscriber(u);
                  return (
                    <tr key={u._id}>
                      <td className="ld-adm-reader-name">{u.name}</td>
                      <td>{u.email}</td>
                      <td>
                        <span className={`ld-adm-badge ${active ? 'is-active' : ''}`}>
                          {active ? 'Active' : 'Free'}
                        </span>
                      </td>
                      <td>
                        {active && u.subscription?.expiresAt
                          ? new Date(u.subscription.expiresAt).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })
                          : '—'}
                      </td>
                      <td>
                        {u.createdAt
                          ? new Date(u.createdAt).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })
                          : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
