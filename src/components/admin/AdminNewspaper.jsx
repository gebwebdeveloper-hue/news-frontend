import { useMemo, useRef, useState } from 'react';
import './AdminNewspaper.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function AdminNewspaper({
  adminToken,
  editions = [],
  loading,
  onRefresh,
}) {
  const fileInputRef = useRef(null);
  const [uploadForm, setUploadForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    title: '',
    file: null,
  });
  const [uploadStatus, setUploadStatus] = useState({
    loading: false,
    message: '',
    error: '',
  });
  const [actionError, setActionError] = useState('');
  const [deletingDate, setDeletingDate] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredEditions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return editions;
    return editions.filter(
      (ed) =>
        String(ed.date || '').toLowerCase().includes(q) ||
        String(ed.title || 'Daily Edition').toLowerCase().includes(q)
    );
  }, [editions, searchQuery]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadForm.file) {
      setUploadStatus({ loading: false, message: '', error: 'Please select a PDF file.' });
      return;
    }

    setUploadStatus({ loading: true, message: '', error: '' });
    try {
      const formData = new FormData();
      formData.append('date', uploadForm.date);
      formData.append('title', uploadForm.title);
      formData.append('pdf', uploadForm.file);

      const res = await fetch(`${API_BASE}/api/newspapers/admin/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Upload failed');

      setUploadStatus({
        loading: false,
        message: json.message || 'Newspaper edition uploaded successfully.',
        error: '',
      });
      setUploadForm((prev) => ({ ...prev, title: '', file: null }));
      if (fileInputRef.current) fileInputRef.current.value = '';
      onRefresh();
    } catch (err) {
      setUploadStatus({ loading: false, message: '', error: err.message });
    }
  };

  const handleDeleteEdition = async (date) => {
    if (!window.confirm(`Delete newspaper edition for ${date}?`)) return;
    setActionError('');
    setDeletingDate(date);
    try {
      const res = await fetch(`${API_BASE}/api/admin/newspapers/${date}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Delete failed');
      onRefresh();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setDeletingDate('');
    }
  };

  return (
    <div className="ld-adm-news">
      <div className="ld-adm-card">
        <div className="ld-adm-card-head">
          <div>
            <h3>Upload Daily Newspaper PDF</h3>
            <p className="ld-adm-card-sub">
              Publish a new e-paper edition or replace an existing date&apos;s PDF.
            </p>
          </div>
        </div>

        <form onSubmit={handleUpload} className="ld-adm-news-form">
          <label className="ld-adm-field">
            <span>Edition Date</span>
            <input
              type="date"
              required
              value={uploadForm.date}
              onChange={(e) => setUploadForm({ ...uploadForm, date: e.target.value })}
            />
          </label>

          <label className="ld-adm-field">
            <span>Title (Optional)</span>
            <input
              type="text"
              placeholder="e.g. Agartala Morning Edition"
              value={uploadForm.title}
              onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
            />
          </label>

          <div className="ld-adm-field">
            <span>PDF File</span>
            <label className="ld-adm-file-picker">
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf"
                onChange={(e) =>
                  setUploadForm({ ...uploadForm, file: e.target.files?.[0] || null })
                }
              />
              <span className="ld-adm-file-btn">Choose PDF</span>
              <span className="ld-adm-file-name">
                {uploadForm.file ? uploadForm.file.name : 'No file selected'}
              </span>
            </label>
          </div>

          <div className="ld-adm-news-submit">
            <button
              type="submit"
              className="ld-adm-btn-primary"
              disabled={uploadStatus.loading}
            >
              {uploadStatus.loading ? 'Uploading...' : 'Upload PDF'}
            </button>
          </div>
        </form>

        {uploadStatus.message && (
          <p className="ld-adm-alert is-success">{uploadStatus.message}</p>
        )}
        {uploadStatus.error && (
          <p className="ld-adm-alert is-error">{uploadStatus.error}</p>
        )}
      </div>

      <div className="ld-adm-card">
        <div className="ld-adm-card-head ld-adm-news-list-head">
          <div>
            <h3>Published Newspaper Editions ({editions.length})</h3>
            <p className="ld-adm-card-sub">
              Search, review, or remove uploaded daily newspaper editions.
            </p>
          </div>

          <div className="ld-adm-news-controls">
            <input
              type="search"
              className="ld-adm-search"
              placeholder="Search by date or title..."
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

        {actionError && <p className="ld-adm-alert is-error">{actionError}</p>}

        {filteredEditions.length === 0 ? (
          <p className="ld-adm-empty">
            {editions.length === 0
              ? 'No newspaper editions uploaded yet.'
              : 'No editions match your search.'}
          </p>
        ) : (
          <div className="ld-adm-table-wrap">
            <table className="ld-adm-table">
              <thead>
                <tr>
                  <th>Edition Date</th>
                  <th>Title</th>
                  <th>Uploaded</th>
                  <th className="ld-adm-col-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredEditions.map((ed) => (
                  <tr key={ed._id || ed.date}>
                    <td className="ld-adm-mono">{ed.date}</td>
                    <td>{ed.title || 'Daily Edition'}</td>
                    <td>
                      {ed.createdAt
                        ? new Date(ed.createdAt).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })
                        : '—'}
                    </td>
                    <td className="ld-adm-col-right">
                      <button
                        type="button"
                        className="ld-adm-del-btn"
                        disabled={deletingDate === ed.date}
                        onClick={() => handleDeleteEdition(ed.date)}
                      >
                        {deletingDate === ed.date ? 'Deleting...' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
