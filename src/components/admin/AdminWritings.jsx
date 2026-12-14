import { useCallback, useEffect, useMemo, useState } from 'react';
import './AdminWritings.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const STATUS_OPTIONS = [
  { value: 'new', label: 'New' },
  { value: 'reviewed', label: 'Reviewed' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'rejected', label: 'Rejected' },
];

const CATEGORY_LABELS = {
  story: 'Story',
  poem: 'Poem',
  essay: 'Essay',
  novel: 'Novel',
  other: 'Other',
};

function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function AdminWritings({ adminToken }) {
  const [writings, setWritings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [readingItem, setReadingItem] = useState(null);
  const [updatingId, setUpdatingId] = useState('');

  const fetchWritings = useCallback(async () => {
    if (!adminToken) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/api/admin/writings`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load writing submissions');
      setWritings(json.writings || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [adminToken]);

  useEffect(() => {
    fetchWritings();
  }, [fetchWritings]);

  const filteredWritings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return writings.filter((w) => {
      if (filter !== 'all' && w.status !== filter) return false;
      if (!q) return true;
      return [w.name, w.email, w.phone, w.title, w.category, w.content]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [writings, filter, searchQuery]);

  const handleStatusChange = async (id, status) => {
    setUpdatingId(id);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/api/admin/writings/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to update status');
      setWritings((prev) => prev.map((item) => (item._id === id ? json.writing : item)));
      if (readingItem?._id === id) {
        setReadingItem(json.writing);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId('');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this writing submission?')) return;
    setUpdatingId(id);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/api/admin/writings/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to delete submission');
      setWritings((prev) => prev.filter((item) => item._id !== id));
      if (readingItem?._id === id) setReadingItem(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId('');
    }
  };

  return (
    <div className="ld-adm-writings">
      {error && <p className="ld-adm-alert is-error">{error}</p>}

      <div className="ld-adm-card">
        <div className="ld-adm-card-head ld-adm-writings-head">
          <div>
            <h3>Writing Submissions ({filteredWritings.length})</h3>
            <p className="ld-adm-card-sub">
              Pieces submitted via the homepage “Submit Writing” modal
            </p>
          </div>

          <div className="ld-adm-writings-controls">
            <div className="ld-adm-filter-pills" role="tablist" aria-label="Filter submissions">
              {[
                { id: 'all', label: 'All' },
                { id: 'new', label: 'New' },
                { id: 'reviewed', label: 'Reviewed' },
                { id: 'accepted', label: 'Accepted' },
                { id: 'rejected', label: 'Rejected' },
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  role="tab"
                  aria-selected={filter === pill.id}
                  className={`ld-adm-filter-pill ${filter === pill.id ? 'is-selected' : ''}`}
                  onClick={() => setFilter(pill.id)}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            <input
              type="search"
              className="ld-adm-search"
              placeholder="Search title, author, email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />

            <button
              type="button"
              className="ld-adm-btn-secondary"
              onClick={fetchWritings}
              disabled={loading}
            >
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
        </div>

        {loading && writings.length === 0 ? (
          <p className="ld-adm-empty">Loading submissions...</p>
        ) : filteredWritings.length === 0 ? (
          <p className="ld-adm-empty">
            {writings.length === 0 ? 'No writing submissions yet.' : 'No submissions match your filter.'}
          </p>
        ) : (
          <div className="ld-adm-table-wrap">
            <table className="ld-adm-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Author</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredWritings.map((w) => (
                  <tr key={w._id}>
                    <td>
                      <div className="ld-adm-w-title">{w.title}</div>
                      <div className="ld-adm-w-preview">{w.content}</div>
                    </td>
                    <td>
                      <div className="ld-adm-w-author">{w.name}</div>
                      <div className="ld-adm-w-meta">{w.email}</div>
                      {w.phone && <div className="ld-adm-w-meta">{w.phone}</div>}
                    </td>
                    <td>
                      <span className="ld-adm-w-cat">
                        {CATEGORY_LABELS[w.category] || w.category}
                      </span>
                    </td>
                    <td>
                      <select
                        className={`ld-adm-w-status is-${w.status}`}
                        value={w.status}
                        disabled={updatingId === w._id}
                        onChange={(e) => handleStatusChange(w._id, e.target.value)}
                        aria-label={`Status for ${w.title}`}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>{formatDate(w.createdAt)}</td>
                    <td>
                      <div className="ld-adm-w-actions">
                        <button
                          type="button"
                          className="ld-adm-btn-secondary ld-adm-w-btn"
                          onClick={() => setReadingItem(w)}
                        >
                          Read
                        </button>
                        <button
                          type="button"
                          className="ld-adm-btn-danger ld-adm-w-btn"
                          disabled={updatingId === w._id}
                          onClick={() => handleDelete(w._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {readingItem && (
        <div
          className="ld-adm-w-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setReadingItem(null);
          }}
        >
          <div className="ld-adm-w-modal">
            <div className="ld-adm-w-modal-head">
              <div>
                <span className="ld-adm-w-cat">
                  {CATEGORY_LABELS[readingItem.category] || readingItem.category}
                </span>
                <h3>{readingItem.title}</h3>
                <p>
                  By <strong>{readingItem.name}</strong> · {readingItem.email}
                  {readingItem.phone ? ` · ${readingItem.phone}` : ''} ·{' '}
                  {formatDate(readingItem.createdAt)}
                </p>
              </div>
              <button
                type="button"
                className="ld-adm-w-modal-close"
                onClick={() => setReadingItem(null)}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className="ld-adm-w-modal-body">{readingItem.content}</div>

            <div className="ld-adm-w-modal-foot">
              <select
                className={`ld-adm-w-status is-${readingItem.status}`}
                value={readingItem.status}
                disabled={updatingId === readingItem._id}
                onChange={(e) => handleStatusChange(readingItem._id, e.target.value)}
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="ld-adm-btn-secondary"
                onClick={() => setReadingItem(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
