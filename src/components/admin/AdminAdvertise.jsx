import { useCallback, useEffect, useMemo, useState } from 'react';
import HeroImageCropModal from './HeroImageCropModal';
import './AdminAdvertise.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const PLACEMENT_LABELS = {
  banner: 'Digital Banner Spot',
  sidebar: 'In-Article & Sidebar Card',
  print: 'Print & E-Magazine Page',
};

export default function AdminAdvertise({
  adminToken,
  inquiries = [],
  loading,
  onRefresh,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [busyId, setBusyId] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [ads, setAds] = useState([]);
  const [adsLoading, setAdsLoading] = useState(true);
  const [editingAdId, setEditingAdId] = useState(null);
  const [uploadingAd, setUploadingAd] = useState(false);
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [savingAd, setSavingAd] = useState(false);
  const [adForm, setAdForm] = useState({
    title: '',
    subtitle: '',
    imageUrl: '',
    linkUrl: '',
    order: 0,
  });
  const [adMsg, setAdMsg] = useState({ type: '', text: '' });

  const loadAds = useCallback(async () => {
    if (!adminToken) return;
    setAdsLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/ads/all`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const json = await res.json();
      if (res.ok) setAds(json.ads || []);
    } catch {
      // ignore
    } finally {
      setAdsLoading(false);
    }
  }, [adminToken]);

  useEffect(() => {
    loadAds();
  }, [loadAds]);

  useEffect(() => {
    if (!adMsg.text) return undefined;
    const timer = setTimeout(() => setAdMsg({ type: '', text: '' }), 3000);
    return () => clearTimeout(timer);
  }, [adMsg.text]);

  const uploadAdImageFile = async (file) => {
    if (!file) return;
    setUploadingAd(true);
    setAdMsg({ type: '', text: '' });
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await fetch(`${API_BASE}/api/ads/upload-image`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to upload banner image');
      setAdForm((p) => ({ ...p, imageUrl: json.imageUrl }));
      setAdMsg({ type: 'success', text: 'Banner image cropped & uploaded.' });
    } catch (err) {
      setAdMsg({ type: 'error', text: err.message });
    } finally {
      setUploadingAd(false);
    }
  };

  const resetAdForm = () => {
    setEditingAdId(null);
    setAdForm({ title: '', subtitle: '', imageUrl: '', linkUrl: '', order: ads.length + 1 });
  };

  const handleEditAd = (ad) => {
    setEditingAdId(ad._id);
    setAdForm({
      title: ad.title || '',
      subtitle: ad.subtitle || '',
      imageUrl: ad.imageUrl || '',
      linkUrl: ad.linkUrl || '',
      order: ad.order ?? 0,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddAd = async (e) => {
    e.preventDefault();
    if (!adForm.imageUrl) {
      setAdMsg({ type: 'error', text: 'Please upload a banner image first.' });
      return;
    }
    setSavingAd(true);
    setAdMsg({ type: '', text: '' });
    try {
      const url = editingAdId ? `${API_BASE}/api/ads/${editingAdId}` : `${API_BASE}/api/ads`;
      const method = editingAdId ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          ...adForm,
          order: Number(adForm.order) || 0,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save ad banner');
      setAdMsg({
        type: 'success',
        text: editingAdId ? 'Ad banner updated.' : 'Ad banner added to home page.',
      });
      setEditingAdId(null);
      setAdForm({ title: '', subtitle: '', imageUrl: '', linkUrl: '', order: ads.length + 1 });
      await loadAds();
    } catch (err) {
      setAdMsg({ type: 'error', text: err.message });
    } finally {
      setSavingAd(false);
    }
  };

  const handleToggleAdActive = async (ad) => {
    try {
      const res = await fetch(`${API_BASE}/api/ads/${ad._id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ active: !ad.active }),
      });
      if (res.ok) await loadAds();
    } catch {
      // ignore
    }
  };

  const handleDeleteAd = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/api/ads/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.ok) {
        if (editingAdId === id) resetAdForm();
        setAdMsg({ type: 'success', text: 'Ad banner deleted.' });
        await loadAds();
      }
    } catch {
      // ignore
    }
  };

  const filteredInquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return inquiries;
    return inquiries.filter((item) => {
      const name = String(item.name || '').toLowerCase();
      const contact = String(item.contact || '').toLowerCase();
      const placement = String(PLACEMENT_LABELS[item.placement] || item.placement || '').toLowerCase();
      const message = String(item.message || '').toLowerCase();
      const status = String(item.status || '').toLowerCase();
      return (
        name.includes(q) ||
        contact.includes(q) ||
        placement.includes(q) ||
        message.includes(q) ||
        status.includes(q)
      );
    });
  }, [inquiries, searchQuery]);

  const handleStatusChange = async (id, status) => {
    setBusyId(id);
    setErrorMsg('');
    try {
      const res = await fetch(`${API_BASE}/api/admin/advertise/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to update status');
      await onRefresh?.();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setBusyId('');
    }
  };

  const handleDelete = async (id) => {
    setBusyId(id);
    setErrorMsg('');
    try {
      const res = await fetch(`${API_BASE}/api/admin/advertise/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to delete inquiry');
      await onRefresh?.();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="ld-adm-advertise">
      <div className="ld-adm-card">
        <div className="ld-adm-card-head ld-adm-adv-head">
          <div>
            <h3>{editingAdId ? 'Edit Ad Banner' : 'Add Home Page Ad Banner'}</h3>
            <p className="ld-adm-card-sub">
              Upload advertisement banners displayed between Action Cards and the Footer on the home page.
            </p>
          </div>
          {editingAdId && (
            <button type="button" className="ld-adm-btn-secondary" onClick={resetAdForm}>
              Cancel Edit
            </button>
          )}
        </div>

        {adMsg.text && (
          <p className={`ld-adm-alert ${adMsg.type === 'error' ? 'is-error' : 'is-success'}`}>
            {adMsg.text}
          </p>
        )}

        <form className="ld-adm-ad-form" onSubmit={handleAddAd}>
          <div className="ld-adm-ad-form-grid">
            <div className="ld-adm-ad-field">
              <span>Banner Image * (1200 × 280 px)</span>
              <div className="ld-adm-ad-upload-row">
                <button
                  type="button"
                  className="ld-adm-btn-secondary ld-adm-ad-upload-btn"
                  disabled={uploadingAd}
                  onClick={() => setCropModalOpen(true)}
                >
                  {uploadingAd
                    ? 'Uploading...'
                    : adForm.imageUrl
                    ? 'Change & Adjust Image'
                    : 'Upload & Adjust Image'}
                </button>
              </div>
            </div>

            <label className="ld-adm-ad-field">
              <span>Title (optional)</span>
              <input
                type="text"
                placeholder="e.g. Agartala Book Fair 2026"
                value={adForm.title}
                onChange={(e) => setAdForm((p) => ({ ...p, title: e.target.value }))}
              />
            </label>

            <label className="ld-adm-ad-field">
              <span>Subtitle (optional)</span>
              <input
                type="text"
                placeholder="Short description..."
                value={adForm.subtitle}
                onChange={(e) => setAdForm((p) => ({ ...p, subtitle: e.target.value }))}
              />
            </label>

            <label className="ld-adm-ad-field">
              <span>Target Link URL (optional)</span>
              <input
                type="url"
                placeholder="https://..."
                value={adForm.linkUrl}
                onChange={(e) => setAdForm((p) => ({ ...p, linkUrl: e.target.value }))}
              />
            </label>

            <label className="ld-adm-ad-field ld-adm-ad-order">
              <span>Order</span>
              <input
                type="number"
                value={adForm.order}
                onChange={(e) => setAdForm((p) => ({ ...p, order: e.target.value }))}
              />
            </label>

            <div className="ld-adm-ad-submit-wrap">
              <button type="submit" className="ld-adm-btn-primary" disabled={savingAd || uploadingAd}>
                {savingAd ? 'Saving...' : editingAdId ? 'Update Ad Banner' : 'Add Ad Banner'}
              </button>
            </div>
          </div>

          {adForm.imageUrl && (
            <div className="ld-adm-ad-live-preview-wrap">
              <div className="ld-adm-ad-live-preview-head">
                <span>Live Banner Preview (1200 × 280 px)</span>
                <button
                  type="button"
                  className="ld-adm-ad-adjust-link"
                  onClick={() => setCropModalOpen(true)}
                >
                  Adjust Existing Image
                </button>
              </div>
              <div
                className="ld-adm-ad-live-card is-clickable"
                role="button"
                tabIndex={0}
                title="Click to adjust banner image"
                onClick={() => setCropModalOpen(true)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setCropModalOpen(true);
                  }
                }}
              >
                <span className="ld-adm-ad-live-badge">AD</span>
                <img
                  src={adForm.imageUrl}
                  alt={adForm.title || 'Banner preview'}
                  className="ld-adm-ad-live-img"
                />
                {(adForm.title || adForm.subtitle) && (
                  <div className="ld-adm-ad-live-caption">
                    {adForm.title && <h4>{adForm.title}</h4>}
                    {adForm.subtitle && <p>{adForm.subtitle}</p>}
                  </div>
                )}
              </div>
            </div>
          )}
        </form>

        <HeroImageCropModal
          isOpen={cropModalOpen}
          variant="adBanner"
          acceptVideo={false}
          initialImageUrl={adForm.imageUrl}
          onClose={() => setCropModalOpen(false)}
          onApply={(file) => uploadAdImageFile(file)}
        />
      </div>

      <div className="ld-adm-card">
        <div className="ld-adm-card-head ld-adm-adv-head">
          <div>
            <h3>Home Page Ad Banners ({ads.length})</h3>
            <p className="ld-adm-card-sub">
              Manage active banners, edit details, toggle visibility, or remove banners.
            </p>
          </div>
          <button type="button" className="ld-adm-btn-secondary" onClick={loadAds}>
            {adsLoading ? 'Loading...' : 'Refresh'}
          </button>
        </div>

        {ads.length === 0 ? (
          <p className="ld-adm-empty">No ad banners added yet.</p>
        ) : (
          <div className="ld-adm-ad-list">
            {ads.map((ad) => (
              <div key={ad._id} className="ld-adm-ad-item">
                <img src={ad.imageUrl} alt={ad.title || 'Ad banner'} className="ld-adm-ad-thumb" />
                <div className="ld-adm-ad-info">
                  <strong>{ad.title || 'Untitled Banner'}</strong>
                  {ad.subtitle && <span>{ad.subtitle}</span>}
                  {ad.linkUrl && <small>{ad.linkUrl}</small>}
                </div>
                <div className="ld-adm-ad-item-actions">
                  <button
                    type="button"
                    className="ld-adm-btn-secondary"
                    onClick={() => handleEditAd(ad)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className={`ld-adm-ad-toggle ${ad.active ? 'is-active' : ''}`}
                    onClick={() => handleToggleAdActive(ad)}
                  >
                    {ad.active ? 'Visible' : 'Hidden'}
                  </button>
                  <button
                    type="button"
                    className="ld-adm-adv-del"
                    onClick={() => handleDeleteAd(ad._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="ld-adm-card">
        <div className="ld-adm-card-head ld-adm-adv-head">
          <div>
            <h3>Advertising Inquiries ({inquiries.length})</h3>
            <p className="ld-adm-card-sub">
              Submissions from the Advertise With Us form. Admin notifications are sent to Lekhakdarpan@gmail.com and kiransamanta88@gmail.com.
            </p>
          </div>
          <div className="ld-adm-adv-controls">
            <input
              type="search"
              className="ld-adm-search"
              placeholder="Search name, email, placement..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="button" className="ld-adm-btn-secondary" onClick={onRefresh}>
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
        </div>

        {errorMsg && <p className="ld-adm-alert is-error">{errorMsg}</p>}

        {filteredInquiries.length === 0 ? (
          <p className="ld-adm-empty">
            {inquiries.length === 0
              ? 'No advertising inquiries submitted yet.'
              : 'No inquiries match your search.'}
          </p>
        ) : (
          <div className="ld-adm-table-wrap">
            <table className="ld-adm-table">
              <thead>
                <tr>
                  <th>Name / Organization</th>
                  <th>Contact</th>
                  <th>Placement</th>
                  <th>Campaign Details</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredInquiries.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <strong>{item.name}</strong>
                    </td>
                    <td>{item.contact}</td>
                    <td>
                      <span className="ld-adm-adv-placement">
                        {PLACEMENT_LABELS[item.placement] || item.placement || '—'}
                      </span>
                    </td>
                    <td className="ld-adm-adv-msg">{item.message || '—'}</td>
                    <td>
                      <select
                        className={`ld-adm-adv-status is-${item.status || 'new'}`}
                        value={item.status || 'new'}
                        disabled={busyId === item._id}
                        onChange={(e) => handleStatusChange(item._id, e.target.value)}
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="closed">Closed</option>
                      </select>
                    </td>
                    <td>
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })
                        : '—'}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="ld-adm-adv-del"
                        disabled={busyId === item._id}
                        onClick={() => handleDelete(item._id)}
                      >
                        Delete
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
