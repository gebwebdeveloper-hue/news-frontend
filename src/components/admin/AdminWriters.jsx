import { useCallback, useEffect, useState } from 'react';
import './AdminWriters.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const EMPTY_FORM = {
  email: '',
  photo: '',
  order: 0,
  enName: '',
  enAddress: '',
  enAbout: '',
  enTagsText: '',
  bnName: '',
  bnAddress: '',
  bnAbout: '',
  bnTagsText: '',
};

function tagsToText(tags) {
  if (!Array.isArray(tags) || tags.length === 0) return '';
  return tags
    .map((t) => (t.href && t.href !== '#books' ? `${t.label} | ${t.href}` : t.label))
    .join('\n');
}

function textToTags(text) {
  return String(text || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [labelPart, hrefPart] = line.split('|').map((s) => s.trim());
      return {
        label: labelPart,
        href: hrefPart || '#books',
      };
    });
}

export default function AdminWriters({ adminToken }) {
  const [writers, setWriters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [busyId, setBusyId] = useState('');
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  const loadWriters = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/writers`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load writers');
      setWriters(json.writers || []);
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWriters();
  }, [loadWriters]);

  useEffect(() => {
    if (!statusMsg.text) return undefined;
    const timer = setTimeout(() => setStatusMsg({ type: '', text: '' }), 3000);
    return () => clearTimeout(timer);
  }, [statusMsg.text]);

  const resetForm = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, order: writers.length + 1 });
  };

  const handleEdit = (writer) => {
    setEditingId(writer._id);
    setForm({
      email: writer.email || '',
      photo: writer.photo || '',
      order: writer.order ?? 0,
      enName: writer.en?.name || '',
      enAddress: writer.en?.address || '',
      enAbout: writer.en?.about || '',
      enTagsText: tagsToText(writer.en?.tags),
      bnName: writer.bn?.name || '',
      bnAddress: writer.bn?.address || '',
      bnAbout: writer.bn?.about || '',
      bnTagsText: tagsToText(writer.bn?.tags),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingPhoto(true);
    setStatusMsg({ type: '', text: '' });
    try {
      const formData = new FormData();
      formData.append('photo', file);
      const res = await fetch(`${API_BASE}/api/writers/upload-photo`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to upload photo');
      setForm((p) => ({ ...p, photo: json.photoUrl }));
      setStatusMsg({ type: 'success', text: 'Photo uploaded.' });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg({ type: '', text: '' });
    try {
      const payload = {
        email: form.email,
        photo: form.photo,
        order: Number(form.order) || 0,
        en: {
          name: form.enName,
          address: form.enAddress,
          about: form.enAbout,
          tags: textToTags(form.enTagsText),
        },
        bn: {
          name: form.bnName,
          address: form.bnAddress,
          about: form.bnAbout,
          tags: textToTags(form.bnTagsText),
        },
      };

      const url = editingId ? `${API_BASE}/api/writers/${editingId}` : `${API_BASE}/api/writers`;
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
      if (!res.ok) throw new Error(json.error || 'Failed to save writer');

      setStatusMsg({
        type: 'success',
        text: editingId ? 'Writer updated successfully.' : 'Writer added successfully.',
      });
      setEditingId(null);
      setForm(EMPTY_FORM);
      await loadWriters();
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    setBusyId(id);
    setStatusMsg({ type: '', text: '' });
    try {
      const res = await fetch(`${API_BASE}/api/writers/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to delete writer');
      if (editingId === id) resetForm();
      setStatusMsg({ type: 'success', text: 'Writer removed.' });
      await loadWriters();
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="ld-adm-writers">
      <div className="ld-adm-card">
        <div className="ld-adm-card-head">
          <div>
            <h3>{editingId ? 'Edit Writer Profile' : 'Add New Writer'}</h3>
            <p className="ld-adm-card-sub">
              Manage authors shown on the Know Writers page. For books & writings, enter one item per line (optionally <code>Title | #link</code>).
            </p>
          </div>
          {editingId && (
            <button type="button" className="ld-adm-btn-secondary" onClick={resetForm}>
              Cancel Edit
            </button>
          )}
        </div>

        {statusMsg.text && (
          <p className={`ld-adm-alert ${statusMsg.type === 'error' ? 'is-error' : 'is-success'}`}>
            {statusMsg.text}
          </p>
        )}

        <form className="ld-adm-writers-form" onSubmit={handleSubmit}>
          <div className="ld-adm-writers-meta-grid">
            <label className="ld-adm-writers-field">
              <span>Email</span>
              <input
                type="email"
                placeholder="writer@lekhakdarpan.in"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              />
            </label>

            <div className="ld-adm-writers-field">
              <span>Photo (optional)</span>
              <div className="ld-adm-writer-photo-row">
                {form.photo && (
                  <img src={form.photo} alt="Writer preview" className="ld-adm-writer-preview" />
                )}
                <label className="ld-adm-btn-secondary ld-adm-writer-upload-btn">
                  {uploadingPhoto ? 'Uploading...' : form.photo ? 'Change Image' : 'Upload Image'}
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    disabled={uploadingPhoto}
                    onChange={handlePhotoUpload}
                  />
                </label>
                {form.photo && (
                  <button
                    type="button"
                    className="ld-adm-writer-del"
                    onClick={() => setForm((p) => ({ ...p, photo: '' }))}
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>

            <label className="ld-adm-writers-field ld-adm-writers-order">
              <span>Order</span>
              <input
                type="number"
                value={form.order}
                onChange={(e) => setForm((p) => ({ ...p, order: e.target.value }))}
              />
            </label>
          </div>

          <div className="ld-adm-writers-lang-grid">
            <div className="ld-adm-writers-lang-box">
              <h4>English Details</h4>
              <label className="ld-adm-writers-field">
                <span>Name (English)</span>
                <input
                  type="text"
                  placeholder="e.g. Anirban Debbarma"
                  value={form.enName}
                  onChange={(e) => setForm((p) => ({ ...p, enName: e.target.value }))}
                />
              </label>
              <label className="ld-adm-writers-field">
                <span>Address (English)</span>
                <input
                  type="text"
                  placeholder="Agartala, Tripura"
                  value={form.enAddress}
                  onChange={(e) => setForm((p) => ({ ...p, enAddress: e.target.value }))}
                />
              </label>
              <label className="ld-adm-writers-field">
                <span>About Author (English)</span>
                <textarea
                  rows="3"
                  placeholder="Short bio..."
                  value={form.enAbout}
                  onChange={(e) => setForm((p) => ({ ...p, enAbout: e.target.value }))}
                />
              </label>
              <label className="ld-adm-writers-field">
                <span>Books & Writings (one per line)</span>
                <textarea
                  rows="3"
                  placeholder="Rajmala & History (Book) | #books-rajmala"
                  value={form.enTagsText}
                  onChange={(e) => setForm((p) => ({ ...p, enTagsText: e.target.value }))}
                />
              </label>
            </div>

            <div className="ld-adm-writers-lang-box">
              <h4>Bengali Details (বাংলা)</h4>
              <label className="ld-adm-writers-field">
                <span>নাম (বাংলা)</span>
                <input
                  type="text"
                  placeholder="যেমন: অনির্বাণ দেববর্মা"
                  value={form.bnName}
                  onChange={(e) => setForm((p) => ({ ...p, bnName: e.target.value }))}
                />
              </label>
              <label className="ld-adm-writers-field">
                <span>ঠিকানা (বাংলা)</span>
                <input
                  type="text"
                  placeholder="আগরতলা, ত্রিপুরা"
                  value={form.bnAddress}
                  onChange={(e) => setForm((p) => ({ ...p, bnAddress: e.target.value }))}
                />
              </label>
              <label className="ld-adm-writers-field">
                <span>লেখক সম্পর্কে (বাংলা)</span>
                <textarea
                  rows="3"
                  placeholder="সংক্ষিপ্ত পরিচিতি..."
                  value={form.bnAbout}
                  onChange={(e) => setForm((p) => ({ ...p, bnAbout: e.target.value }))}
                />
              </label>
              <label className="ld-adm-writers-field">
                <span>রচনা ও গ্রন্থসমূহ (প্রতি লাইনে একটি)</span>
                <textarea
                  rows="3"
                  placeholder="রাজমালা ও ত্রিপুরার ইতিহাস | #books-rajmala"
                  value={form.bnTagsText}
                  onChange={(e) => setForm((p) => ({ ...p, bnTagsText: e.target.value }))}
                />
              </label>
            </div>
          </div>

          <div className="ld-adm-writers-actions">
            <button type="submit" className="ld-adm-btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Update Writer' : 'Add Writer'}
            </button>
          </div>
        </form>
      </div>

      <div className="ld-adm-card">
        <div className="ld-adm-card-head">
          <div>
            <h3>Writers Directory ({writers.length})</h3>
            <p className="ld-adm-card-sub">Click Edit to update any writer or Delete to remove them.</p>
          </div>
          <button type="button" className="ld-adm-btn-secondary" onClick={loadWriters}>
            {loading ? 'Loading...' : 'Refresh'}
          </button>
        </div>

        {writers.length === 0 ? (
          <p className="ld-adm-empty">No writers added yet.</p>
        ) : (
          <div className="ld-adm-table-wrap">
            <table className="ld-adm-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Name (EN / BN)</th>
                  <th>Email</th>
                  <th>Books / Writings</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {writers.map((w) => (
                  <tr key={w._id}>
                    <td>{w.order ?? 0}</td>
                    <td>
                      <div className="ld-adm-writer-names">
                        <strong>{w.en?.name || w.bn?.name}</strong>
                        {w.bn?.name && w.en?.name && <span>{w.bn.name}</span>}
                      </div>
                    </td>
                    <td>{w.email || '—'}</td>
                    <td>{(w.en?.tags?.length || w.bn?.tags?.length || 0)} items</td>
                    <td>
                      <div className="ld-adm-writer-row-btns">
                        <button
                          type="button"
                          className="ld-adm-btn-secondary"
                          onClick={() => handleEdit(w)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="ld-adm-writer-del"
                          disabled={busyId === w._id}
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
    </div>
  );
}
