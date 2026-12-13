import { useMemo, useState } from 'react';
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
