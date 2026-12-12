import { useEffect, useMemo, useRef, useState } from 'react';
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

  const [editingEdition, setEditingEdition] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editFile, setEditFile] = useState(null);
  const [editStatus, setEditStatus] = useState({ loading: false, error: '' });
  const editFileInputRef = useRef(null);

  useEffect(() => {
    if (!uploadStatus.message) return;
    const timer = setTimeout(() => {
      setUploadStatus((prev) => ({ ...prev, message: '' }));
    }, 5000);
    return () => clearTimeout(timer);
  }, [uploadStatus.message]);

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

  const openEditModal = (edition) => {
    setEditingEdition(edition);
    setEditTitle(edition.title || '');
    setEditFile(null);
    setEditStatus({ loading: false, error: '' });
    if (editFileInputRef.current) editFileInputRef.current.value = '';
  };

  const closeEditModal = () => {
    if (editStatus.loading) return;
    setEditingEdition(null);
    setEditFile(null);
    setEditStatus({ loading: false, error: '' });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingEdition) return;
    setEditStatus({ loading: true, error: '' });
    try {
      const formData = new FormData();
      formData.append('title', editTitle);
      if (editFile) {
        formData.append('pdf', editFile);
      }

      const res = await fetch(`${API_BASE}/api/newspapers/admin/${editingEdition.date}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Update failed');

      setEditStatus({ loading: false, error: '' });
      setEditingEdition(null);
      setEditFile(null);
      onRefresh();
    } catch (err) {
      setEditStatus({ loading: false, error: err.message });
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
              {uploadStatus.loading && <span className="ld-adm-spinner" aria-hidden="true" />}
              <span>{uploadStatus.loading ? 'Uploading...' : 'Upload PDF'}</span>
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
                      <div className="ld-adm-action-group">
                        <button
                          type="button"
                          className="ld-adm-edit-btn"
                          onClick={() => openEditModal(ed)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="ld-adm-del-btn"
                          disabled={deletingDate === ed.date}
                          onClick={() => handleDeleteEdition(ed.date)}
                        >
                          {deletingDate === ed.date ? 'Deleting...' : 'Delete'}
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

      {editingEdition && (
        <div
          className="ld-adm-modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeEditModal();
          }}
        >
          <div className="ld-adm-modal" role="dialog" aria-modal="true" aria-labelledby="ld-adm-edit-title">
            <div className="ld-adm-modal-head">
              <div>
                <h3 id="ld-adm-edit-title">Edit Newspaper Edition</h3>
                <p className="ld-adm-card-sub">Edition Date: {editingEdition.date}</p>
              </div>
              <button
                type="button"
                className="ld-adm-modal-close"
                aria-label="Close"
                onClick={closeEditModal}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="ld-adm-edit-form">
              <label className="ld-adm-field">
                <span>Title</span>
                <input
                  type="text"
                  placeholder="e.g. Agartala Morning Edition"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                />
              </label>

              <div className="ld-adm-field">
                <span>Replace PDF File (Optional)</span>
                <label className="ld-adm-file-picker">
                  <input
                    ref={editFileInputRef}
                    type="file"
                    accept="application/pdf"
                    onChange={(e) => setEditFile(e.target.files?.[0] || null)}
                  />
                  <span className="ld-adm-file-btn">Choose PDF</span>
                  <span className="ld-adm-file-name">
                    {editFile ? editFile.name : 'Keep existing PDF'}
                  </span>
                </label>
              </div>

              {editStatus.error && <p className="ld-adm-alert is-error">{editStatus.error}</p>}

              <div className="ld-adm-modal-actions">
                <button
                  type="button"
                  className="ld-adm-btn-secondary"
                  onClick={closeEditModal}
                  disabled={editStatus.loading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="ld-adm-btn-primary"
                  disabled={editStatus.loading}
                >
                  {editStatus.loading && <span className="ld-adm-spinner" aria-hidden="true" />}
                  <span>{editStatus.loading ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
