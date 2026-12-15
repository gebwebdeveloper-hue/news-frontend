import { useCallback, useEffect, useState } from 'react';
import './AdminAnnouncements.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const todayInputValue = () => new Date().toISOString().slice(0, 10);

const EMPTY_FORM = {
  isPinned: false,
  isActive: true,
  publishedAt: todayInputValue(),
  expiresAt: '',
  order: 0,
  attachmentUrl: '',
  attachmentType: '',
  attachmentName: '',
  linkUrl: '',
  enTitle: '',
  enCategory: '',
  enSummary: '',
  enBody: '',
  enLinkLabel: '',
  bnTitle: '',
  bnCategory: '',
  bnSummary: '',
  bnBody: '',
  bnLinkLabel: '',
};

function toDateInput(value) {
  if (!value) return '';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10);
}

export default function AdminAnnouncements({ adminToken }) {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [generatingAi, setGeneratingAi] = useState(false);
  const [busyId, setBusyId] = useState('');
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  const loadAnnouncements = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/announcements/all`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load announcements');
      setAnnouncements(json.announcements || []);
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }, [adminToken]);

  useEffect(() => {
    loadAnnouncements();
  }, [loadAnnouncements]);

  useEffect(() => {
    if (!statusMsg.text) return undefined;
    const timer = setTimeout(() => setStatusMsg({ type: '', text: '' }), 3500);
    return () => clearTimeout(timer);
  }, [statusMsg.text]);

  const resetForm = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, publishedAt: todayInputValue(), order: announcements.length + 1 });
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    setForm({
      isPinned: Boolean(item.isPinned),
      isActive: item.isActive !== false,
      publishedAt: toDateInput(item.publishedAt) || todayInputValue(),
      expiresAt: toDateInput(item.expiresAt),
      order: item.order ?? 0,
      attachmentUrl: item.attachmentUrl || '',
      attachmentType: item.attachmentType || '',
      attachmentName: item.attachmentName || '',
      linkUrl: item.linkUrl || '',
      enTitle: item.en?.title || '',
      enCategory: item.en?.category || '',
      enSummary: item.en?.summary || '',
      enBody: item.en?.body || '',
      enLinkLabel: item.en?.linkLabel || '',
      bnTitle: item.bn?.title || '',
      bnCategory: item.bn?.category || '',
      bnSummary: item.bn?.summary || '',
      bnBody: item.bn?.body || '',
      bnLinkLabel: item.bn?.linkLabel || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const uploadAttachmentFile = async (file) => {
    if (!file) return;
    setUploading(true);
    setStatusMsg({ type: '', text: '' });
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch(`${API_BASE}/api/announcements/upload-attachment`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to upload attachment');
      setForm((p) => ({
        ...p,
        attachmentUrl: json.attachmentUrl,
        attachmentType: json.attachmentType,
        attachmentName: json.attachmentName || file.name,
      }));
      setStatusMsg({ type: 'success', text: 'Attachment uploaded.' });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setUploading(false);
    }
  };

  const handleAttachmentUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    await uploadAttachmentFile(file);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (uploading) return;
    const file = e.dataTransfer?.files?.[0];
    await uploadAttachmentFile(file);
  };

  const handleGenerateAi = async () => {
    const trimmed = aiPrompt.trim();
    if (!trimmed) {
      setStatusMsg({ type: 'error', text: 'Please describe the announcement first.' });
      return;
    }
    setGeneratingAi(true);
    setStatusMsg({ type: '', text: '' });
    try {
      const res = await fetch(`${API_BASE}/api/announcements/generate-ai`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ prompt: trimmed }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to generate announcement');
      const draft = json.draft || {};
      setForm((prev) => ({
        ...prev,
        isPinned: typeof draft.isPinned === 'boolean' ? draft.isPinned : prev.isPinned,
        expiresAt: draft.expiresAt || prev.expiresAt,
        bnTitle: draft.bn?.title || '',
        bnCategory: draft.bn?.category || '',
        bnSummary: draft.bn?.summary || '',
        bnBody: draft.bn?.body || '',
        bnLinkLabel: draft.bn?.linkLabel || '',
        enTitle: draft.en?.title || '',
        enCategory: draft.en?.category || '',
        enSummary: draft.en?.summary || '',
        enBody: draft.en?.body || '',
        enLinkLabel: draft.en?.linkLabel || '',
      }));
      setAiOpen(false);
      setStatusMsg({
        type: 'success',
        text: 'AI draft filled! Attach an image/PDF if needed and click Publish.',
      });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setGeneratingAi(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg({ type: '', text: '' });
    try {
      const payload = {
        isPinned: form.isPinned,
        isActive: form.isActive,
        publishedAt: form.publishedAt || null,
        expiresAt: form.expiresAt || null,
        order: Number(form.order) || 0,
        attachmentUrl: form.attachmentUrl,
        attachmentType: form.attachmentType,
        attachmentName: form.attachmentName,
        linkUrl: form.linkUrl,
        en: {
          title: form.enTitle,
          category: form.enCategory,
          summary: form.enSummary,
          body: form.enBody,
          linkLabel: form.enLinkLabel,
        },
        bn: {
          title: form.bnTitle,
          category: form.bnCategory,
          summary: form.bnSummary,
          body: form.bnBody,
          linkLabel: form.bnLinkLabel,
        },
      };

      const url = editingId
        ? `${API_BASE}/api/announcements/${editingId}`
        : `${API_BASE}/api/announcements`;
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save announcement');

      setStatusMsg({
        type: 'success',
        text: editingId ? 'Announcement updated.' : 'Announcement published.',
      });
      resetForm();
      await loadAnnouncements();
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    const label = item.en?.title || item.bn?.title || 'this announcement';
    if (!window.confirm(`Delete "${label}"?`)) return;
    setBusyId(item._id);
    try {
      const res = await fetch(`${API_BASE}/api/announcements/${item._id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to delete announcement');
      if (editingId === item._id) resetForm();
      setStatusMsg({ type: 'success', text: 'Announcement deleted.' });
      await loadAnnouncements();
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="ld-adm-ann">
      {statusMsg.text && (
        <p className={`ld-adm-alert ${statusMsg.type === 'error' ? 'is-error' : 'is-success'}`}>
          {statusMsg.text}
        </p>
      )}

      <div className="ld-adm-card">
        <div className="ld-adm-card-head">
          <div>
            <h3>{editingId ? 'Edit Announcement' : 'Add New Announcement'}</h3>
            <p>Publish bilingual notices with optional image/PDF attachments and links.</p>
          </div>
          <div className="ld-adm-ann-head-actions">
            <button
              type="button"
              className={`ld-adm-ann-ai-btn ${aiOpen ? 'is-open' : ''}`}
              onClick={() => setAiOpen((prev) => !prev)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z" />
                <path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z" />
              </svg>
              <span>{aiOpen ? 'Close AI Assistant' : 'Generate with AI'}</span>
            </button>
            {editingId && (
              <button type="button" className="ld-adm-btn-secondary" onClick={resetForm}>
                Cancel Edit
              </button>
            )}
          </div>
        </div>

        {aiOpen && (
          <div className="ld-adm-ann-ai-box">
            <label className="ld-adm-ann-field">
              <span>Describe the announcement you want to create</span>
              <textarea
                rows={3}
                placeholder="e.g. Announce our Sharadiya Poetry Contest 2026 — deadline 30 December 2026, top 3 winners receive ₹5,000 and publication in Lekhak Darpan."
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                    e.preventDefault();
                    handleGenerateAi();
                  }
                }}
              />
            </label>
            <div className="ld-adm-ann-ai-footer">
              <span className="ld-adm-ann-ai-note">
                Fills both Bengali &amp; English fields automatically. You can still select an image/PDF manually below.
              </span>
              <button
                type="button"
                className="ld-adm-btn-primary"
                disabled={generatingAi}
                onClick={handleGenerateAi}
              >
                {generatingAi ? 'Generating...' : 'Generate & Fill Form'}
              </button>
            </div>
          </div>
        )}

        <form className="ld-adm-ann-form" onSubmit={handleSubmit}>
          <div className="ld-adm-ann-meta-grid">
            <label className="ld-adm-ann-field">
              <span>Publish Date</span>
              <input
                type="date"
                value={form.publishedAt}
                onChange={(e) => setForm((p) => ({ ...p, publishedAt: e.target.value }))}
              />
            </label>
            <label className="ld-adm-ann-field">
              <span>Expiry Date (optional)</span>
              <input
                type="date"
                value={form.expiresAt}
                onChange={(e) => setForm((p) => ({ ...p, expiresAt: e.target.value }))}
              />
            </label>
            <label className="ld-adm-ann-field">
              <span>Order</span>
              <input
                type="number"
                value={form.order}
                onChange={(e) => setForm((p) => ({ ...p, order: e.target.value }))}
              />
            </label>
          </div>

          <div className="ld-adm-ann-toggles">
            <label className="ld-adm-ann-check">
              <input
                type="checkbox"
                checked={form.isPinned}
                onChange={(e) => setForm((p) => ({ ...p, isPinned: e.target.checked }))}
              />
              <span>Pin to top</span>
            </label>
            <label className="ld-adm-ann-check">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
              />
              <span>Active (visible on /announcements)</span>
            </label>
          </div>

          <div className="ld-adm-ann-attach-row">
            <div className="ld-adm-ann-field">
              <span>Attachment (Image or PDF)</span>
              {!form.attachmentUrl ? (
                <label
                  className={`ld-adm-ann-dropzone ${dragActive ? 'is-drag' : ''} ${
                    uploading ? 'is-uploading' : ''
                  }`}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={handleDrop}
                >
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    hidden
                    onChange={handleAttachmentUpload}
                    disabled={uploading}
                  />
                  <span className="ld-adm-ann-dropzone-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                  </span>
                  <span className="ld-adm-ann-dropzone-text">
                    <strong>{uploading ? 'Uploading attachment...' : 'Click to upload'}</strong>
                    {!uploading && ' or drag and drop'}
                  </span>
                  <span className="ld-adm-ann-dropzone-hint">
                    PNG, JPG, WEBP or PDF (max 10 MB)
                  </span>
                </label>
              ) : (
                <div className="ld-adm-ann-attach-card">
                  <div className="ld-adm-ann-attach-thumb">
                    {form.attachmentType === 'image' ? (
                      <img src={form.attachmentUrl} alt="Attachment preview" />
                    ) : (
                      <span className="ld-adm-ann-pdf-pill">PDF</span>
                    )}
                  </div>
                  <div className="ld-adm-ann-attach-info">
                    <strong>{form.attachmentName || 'Uploaded attachment'}</strong>
                    <a href={form.attachmentUrl} target="_blank" rel="noopener noreferrer">
                      Open in new tab ↗
                    </a>
                  </div>
                  <div className="ld-adm-ann-attach-actions">
                    <label className="ld-adm-btn-secondary ld-adm-ann-replace-btn">
                      {uploading ? 'Uploading...' : 'Replace'}
                      <input
                        type="file"
                        accept="image/*,application/pdf"
                        hidden
                        onChange={handleAttachmentUpload}
                        disabled={uploading}
                      />
                    </label>
                    <button
                      type="button"
                      className="ld-adm-ann-remove-btn"
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          attachmentUrl: '',
                          attachmentType: '',
                          attachmentName: '',
                        }))
                      }
                    >
                      Remove
                    </button>
                  </div>
                </div>
              )}
            </div>
            <label className="ld-adm-ann-field">
              <span>External / Action Link URL (optional)</span>
              <input
                type="url"
                placeholder="https://..."
                value={form.linkUrl}
                onChange={(e) => setForm((p) => ({ ...p, linkUrl: e.target.value }))}
              />
            </label>
          </div>

          <div className="ld-adm-ann-lang-grid">
            <div className="ld-adm-ann-lang-box">
              <h4>Bengali (বাংলা)</h4>
              <label className="ld-adm-ann-field">
                <span>Title (শিরোনাম)</span>
                <input
                  type="text"
                  value={form.bnTitle}
                  onChange={(e) => setForm((p) => ({ ...p, bnTitle: e.target.value }))}
                />
              </label>
              <label className="ld-adm-ann-field">
                <span>Category (বিভাগ)</span>
                <input
                  type="text"
                  placeholder="যেমন: জরুরি বিজ্ঞপ্তি, প্রতিযোগিতা"
                  value={form.bnCategory}
                  onChange={(e) => setForm((p) => ({ ...p, bnCategory: e.target.value }))}
                />
              </label>
              <label className="ld-adm-ann-field">
                <span>Summary (সংক্ষিপ্ত বিবরণ)</span>
                <input
                  type="text"
                  value={form.bnSummary}
                  onChange={(e) => setForm((p) => ({ ...p, bnSummary: e.target.value }))}
                />
              </label>
              <label className="ld-adm-ann-field">
                <span>Body (বিস্তারিত)</span>
                <textarea
                  rows={4}
                  value={form.bnBody}
                  onChange={(e) => setForm((p) => ({ ...p, bnBody: e.target.value }))}
                />
              </label>
              <label className="ld-adm-ann-field">
                <span>Link Button Label</span>
                <input
                  type="text"
                  placeholder="বিস্তারিত দেখুন"
                  value={form.bnLinkLabel}
                  onChange={(e) => setForm((p) => ({ ...p, bnLinkLabel: e.target.value }))}
                />
              </label>
            </div>

            <div className="ld-adm-ann-lang-box">
              <h4>English</h4>
              <label className="ld-adm-ann-field">
                <span>Title</span>
                <input
                  type="text"
                  value={form.enTitle}
                  onChange={(e) => setForm((p) => ({ ...p, enTitle: e.target.value }))}
                />
              </label>
              <label className="ld-adm-ann-field">
                <span>Category</span>
                <input
                  type="text"
                  placeholder="e.g. Notice, Contest, Special Issue"
                  value={form.enCategory}
                  onChange={(e) => setForm((p) => ({ ...p, enCategory: e.target.value }))}
                />
              </label>
              <label className="ld-adm-ann-field">
                <span>Summary</span>
                <input
                  type="text"
                  value={form.enSummary}
                  onChange={(e) => setForm((p) => ({ ...p, enSummary: e.target.value }))}
                />
              </label>
              <label className="ld-adm-ann-field">
                <span>Body</span>
                <textarea
                  rows={4}
                  value={form.enBody}
                  onChange={(e) => setForm((p) => ({ ...p, enBody: e.target.value }))}
                />
              </label>
              <label className="ld-adm-ann-field">
                <span>Link Button Label</span>
                <input
                  type="text"
                  placeholder="Open Link"
                  value={form.enLinkLabel}
                  onChange={(e) => setForm((p) => ({ ...p, enLinkLabel: e.target.value }))}
                />
              </label>
            </div>
          </div>

          <div className="ld-adm-ann-submit-row">
            <button type="submit" className="ld-adm-btn-primary" disabled={saving || uploading}>
              {saving ? 'Saving...' : editingId ? 'Update Announcement' : 'Publish Announcement'}
            </button>
          </div>
        </form>
      </div>

      <div className="ld-adm-card">
        <div className="ld-adm-card-head">
          <div>
            <h3>All Announcements ({announcements.length})</h3>
            <p>Manage published, pinned, and expired announcements.</p>
          </div>
        </div>

        {loading ? (
          <p className="ld-adm-empty">Loading announcements...</p>
        ) : announcements.length === 0 ? (
          <p className="ld-adm-empty">No announcements created yet.</p>
        ) : (
          <div className="ld-adm-ann-list">
            {announcements.map((item) => {
              const isExpired =
                item.expiresAt && new Date(item.expiresAt).getTime() <= Date.now();
              return (
                <div key={item._id} className="ld-adm-ann-row">
                  <div className="ld-adm-ann-row-info">
                    <div className="ld-adm-ann-row-badges">
                      {item.isPinned && <span className="ld-adm-ann-badge is-pin">Pinned</span>}
                      <span
                        className={`ld-adm-ann-badge ${
                          isExpired ? 'is-expired' : item.isActive ? 'is-active' : 'is-draft'
                        }`}
                      >
                        {isExpired ? 'Expired' : item.isActive ? 'Active' : 'Hidden'}
                      </span>
                      {(item.en?.category || item.bn?.category) && (
                        <span className="ld-adm-ann-badge">
                          {item.en?.category || item.bn?.category}
                        </span>
                      )}
                      {item.attachmentType && (
                        <span className="ld-adm-ann-badge">
                          {item.attachmentType.toUpperCase()}
                        </span>
                      )}
                    </div>
                    <strong>{item.en?.title || item.bn?.title}</strong>
                    {item.bn?.title && item.en?.title && (
                      <span className="ld-adm-ann-sub">{item.bn.title}</span>
                    )}
                    <span className="ld-adm-ann-dates">
                      Published: {toDateInput(item.publishedAt) || '—'}
                      {item.expiresAt ? ` · Expires: ${toDateInput(item.expiresAt)}` : ''}
                    </span>
                  </div>
                  <div className="ld-adm-ann-row-actions">
                    <button
                      type="button"
                      className="ld-adm-btn-secondary ld-adm-ann-edit-btn"
                      onClick={() => handleEdit(item)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="ld-adm-ann-remove-btn"
                      disabled={busyId === item._id}
                      onClick={() => handleDelete(item)}
                    >
                      {busyId === item._id ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
