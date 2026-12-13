import { useCallback, useEffect, useState } from 'react';
import HeroImageCropModal from './HeroImageCropModal';
import './AdminSubscription.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function AdminSubscription({ adminToken }) {
  const [loading, setLoading] = useState(true);
  const [editions, setEditions] = useState([]);
  const [latestBannerUrl, setLatestBannerUrl] = useState('');
  const [bannerFile, setBannerFile] = useState(null);
  const [bannerPreviewUrl, setBannerPreviewUrl] = useState('');
  const [bannerBusy, setBannerBusy] = useState(false);

  const [coverFiles, setCoverFiles] = useState({});
  const [coverPreviewUrls, setCoverPreviewUrls] = useState({});
  const [coverBusyDate, setCoverBusyDate] = useState('');
  const [cropTarget, setCropTarget] = useState(null); // null | 'banner' | <date>
  const [status, setStatus] = useState({ message: '', error: '' });

  const loadSubscriptionMedia = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/newspapers/calendar`, { cache: 'no-store' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load subscription media');
      setEditions(Array.isArray(json.editions) ? json.editions : []);
      setLatestBannerUrl(json.latestBannerImageUrl || '');
    } catch (err) {
      setStatus({ message: '', error: err.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSubscriptionMedia();
  }, [loadSubscriptionMedia]);

  useEffect(() => {
    if (!bannerFile) {
      setBannerPreviewUrl('');
      return undefined;
    }
    const url = URL.createObjectURL(bannerFile);
    setBannerPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [bannerFile]);

  useEffect(() => {
    const urls = {};
    Object.entries(coverFiles).forEach(([date, file]) => {
      if (file) urls[date] = URL.createObjectURL(file);
    });
    setCoverPreviewUrls(urls);
    return () => {
      Object.values(urls).forEach((u) => URL.revokeObjectURL(u));
    };
  }, [coverFiles]);

  const handleUploadBanner = async (reset = false) => {
    setStatus({ message: '', error: '' });
    if (!reset && !bannerFile) {
      setStatus({ message: '', error: 'Please choose a banner image first.' });
      return;
    }
    setBannerBusy(true);
    try {
      const formData = new FormData();
      if (reset) {
        formData.append('reset', 'true');
      } else {
        formData.append('banner', bannerFile);
      }
      const res = await fetch(`${API_BASE}/api/newspapers/admin/latest-banner`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to update banner');
      setLatestBannerUrl(json.latestBannerImageUrl || '');
      setBannerFile(null);
      setStatus({ message: json.message || 'Latest banner updated.', error: '' });
    } catch (err) {
      setStatus({ message: '', error: err.message });
    } finally {
      setBannerBusy(false);
    }
  };

  const handleUploadCover = async (date, reset = false) => {
    setStatus({ message: '', error: '' });
    const file = coverFiles[date];
    if (!reset && !file) {
      setStatus({ message: '', error: `Please choose a cover image for ${date}.` });
      return;
    }
    setCoverBusyDate(date);
    try {
      const formData = new FormData();
      if (reset) {
        formData.append('reset', 'true');
      } else {
        formData.append('cover', file);
      }
      const res = await fetch(`${API_BASE}/api/newspapers/admin/${encodeURIComponent(date)}/cover`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${adminToken}` },
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to update cover');
      setEditions((prev) =>
        prev.map((ed) =>
          ed.date === date ? { ...ed, coverImageUrl: json.edition?.coverImageUrl || '' } : ed
        )
      );
      setCoverFiles((prev) => {
        const next = { ...prev };
        delete next[date];
        return next;
      });
      setStatus({ message: json.message || 'Cover updated.', error: '' });
    } catch (err) {
      setStatus({ message: '', error: err.message });
    } finally {
      setCoverBusyDate('');
    }
  };

  return (
    <div className="ld-admin-sub-wrap">
      {status.error && <p className="ld-admin-sub-msg is-err">{status.error}</p>}
      {status.message && <p className="ld-admin-sub-msg is-ok">{status.message}</p>}

      <section className="ld-adm-card">
        <div className="ld-adm-card-head">
          <div>
            <h3>Latest Newspaper Banner</h3>
            <p className="ld-adm-card-sub">
              Featured billboard background shown to active subscribers on the Subscription page.
            </p>
          </div>
        </div>

        <div className="ld-admin-banner-editor">
          <div
            className="ld-admin-banner-preview"
            style={
              bannerPreviewUrl || latestBannerUrl
                ? {
                    backgroundImage: `linear-gradient(90deg, rgba(20, 10, 10, 0.86) 0%, rgba(20, 10, 10, 0.45) 60%, rgba(20, 10, 10, 0.2) 100%), url(${bannerPreviewUrl || latestBannerUrl})`,
                  }
                : undefined
            }
          >
            <span className="ld-admin-banner-tag">LATEST EDITION</span>
            <strong>{editions[0]?.title || 'Lekhak Darpan Latest Edition'}</strong>
            <small>
              {bannerPreviewUrl
                ? 'Preview selected — click Upload Banner to save'
                : latestBannerUrl
                ? 'Custom banner active'
                : 'Using default crimson gradient'}
            </small>
          </div>

          <div className="ld-admin-banner-controls">
            <div className="ld-admin-file-label">
              <button
                type="button"
                className="ld-adm-btn-secondary"
                onClick={() => setCropTarget('banner')}
              >
                Choose Banner Image
              </button>
              <span className="ld-admin-file-name">
                {bannerFile ? bannerFile.name : 'No file selected'}
              </span>
            </div>
            <div className="ld-admin-sub-actions">
              <button
                type="button"
                className="ld-adm-btn-primary"
                disabled={bannerBusy || !bannerFile}
                onClick={() => handleUploadBanner(false)}
              >
                {bannerBusy ? 'Uploading...' : 'Upload Banner'}
              </button>
              {latestBannerUrl && (
                <button
                  type="button"
                  className="ld-adm-btn-secondary"
                  disabled={bannerBusy}
                  onClick={() => handleUploadBanner(true)}
                >
                  Reset to Default
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="ld-adm-card">
        <div className="ld-adm-card-head">
          <div>
            <h3>Newspaper Cover Pages ({editions.length})</h3>
            <p className="ld-adm-card-sub">
              Upload a portrait cover image for each newspaper edition shown in the subscriber grid.
            </p>
          </div>
          <button
            type="button"
            className="ld-adm-btn-secondary"
            onClick={loadSubscriptionMedia}
            disabled={loading}
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="ld-admin-empty">Loading editions...</p>
        ) : editions.length === 0 ? (
          <p className="ld-admin-empty">No newspaper editions uploaded yet. Upload a PDF in Newspaper tab first.</p>
        ) : (
          <div className="ld-admin-covers-grid">
            {editions.map((ed) => {
              const isBusy = coverBusyDate === ed.date;
              const selectedFile = coverFiles[ed.date];
              return (
                <div key={ed.date} className="ld-admin-cover-card">
                  <div
                    className="ld-admin-cover-thumb"
                    style={
                      coverPreviewUrls[ed.date] || ed.coverImageUrl
                        ? { backgroundImage: `url(${coverPreviewUrls[ed.date] || ed.coverImageUrl})` }
                        : undefined
                    }
                  >
                    {!(coverPreviewUrls[ed.date] || ed.coverImageUrl) && <span>{ed.date}</span>}
                  </div>

                  <div className="ld-admin-cover-meta">
                    <strong>{ed.title}</strong>
                    <span>{ed.date}</span>
                  </div>

                  <div className="ld-admin-file-label is-compact">
                    <button
                      type="button"
                      className="ld-adm-btn-secondary"
                      onClick={() => setCropTarget(ed.date)}
                    >
                      Choose Cover
                    </button>
                    <span className="ld-admin-file-name">
                      {selectedFile ? selectedFile.name : 'No file'}
                    </span>
                  </div>

                  <div className="ld-admin-sub-actions">
                    <button
                      type="button"
                      className="ld-adm-btn-primary"
                      disabled={isBusy || !selectedFile}
                      onClick={() => handleUploadCover(ed.date, false)}
                    >
                      {isBusy ? 'Saving...' : 'Upload Cover'}
                    </button>
                    {ed.coverImageUrl && (
                      <button
                        type="button"
                        className="ld-adm-btn-secondary"
                        disabled={isBusy}
                        onClick={() => handleUploadCover(ed.date, true)}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {cropTarget && (
        <HeroImageCropModal
          isOpen
          variant={cropTarget === 'banner' ? 'banner' : 'cover'}
          acceptVideo={false}
          onClose={() => setCropTarget(null)}
          onApply={(croppedFile) => {
            if (cropTarget === 'banner') {
              setBannerFile(croppedFile);
            } else {
              setCoverFiles((prev) => ({ ...prev, [cropTarget]: croppedFile }));
            }
            setCropTarget(null);
          }}
        />
      )}
    </div>
  );
}
