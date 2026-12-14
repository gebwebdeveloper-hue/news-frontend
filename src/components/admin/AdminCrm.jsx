import { useCallback, useEffect, useMemo, useState } from 'react';
import './AdminCrm.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const CRM_STAGES = [
  { value: 'lead', label: 'Lead' },
  { value: 'reader', label: 'Reader' },
  { value: 'subscriber', label: 'Subscriber' },
  { value: 'vip', label: 'VIP' },
  { value: 'inactive', label: 'Inactive' },
];

function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export default function AdminCrm({ adminToken }) {
  const [contacts, setContacts] = useState([]);
  const [summary, setSummary] = useState({
    totalContacts: 0,
    withPhone: 0,
    activeSubscribers: 0,
    googleUsers: 0,
    totalRevenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filter, setFilter] = useState('all');
  const [stageFilter, setStageFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedContact, setSelectedContact] = useState(null);
  const [editForm, setEditForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    crmStatus: 'reader',
    crmTags: '',
    crmNotes: '',
    markContacted: false,
  });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const fetchCrm = useCallback(async () => {
    if (!adminToken) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/api/admin/crm`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load CRM database');
      setContacts(json.contacts || []);
      if (json.summary) setSummary(json.summary);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [adminToken]);

  useEffect(() => {
    fetchCrm();
  }, [fetchCrm]);

  const filteredContacts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return contacts.filter((c) => {
      if (filter === 'active' && !c.hasActiveSubscription) return false;
      if (filter === 'free' && c.hasActiveSubscription) return false;
      if (filter === 'has-phone' && !c.phone) return false;
      if (filter === 'no-phone' && c.phone) return false;
      if (filter === 'google' && c.authMethod !== 'google') return false;
      if (stageFilter !== 'all' && c.crmStatus !== stageFilter) return false;

      if (!q) return true;
      const haystack = [
        c.name,
        c.firstName,
        c.lastName,
        c.email,
        c.phone,
        c.crmNotes,
        ...(c.crmTags || []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [contacts, filter, stageFilter, searchQuery]);

  const openEditModal = (contact) => {
    setSelectedContact(contact);
    setSaveError('');
    setEditForm({
      firstName: contact.firstName || '',
      lastName: contact.lastName || '',
      phone: contact.phone || '',
      crmStatus: contact.crmStatus || 'reader',
      crmTags: (contact.crmTags || []).join(', '),
      crmNotes: contact.crmNotes || '',
      markContacted: false,
    });
  };

  const handleSaveContact = async (e) => {
    e.preventDefault();
    if (!selectedContact) return;
    setSaving(true);
    setSaveError('');
    try {
      const payload = {
        firstName: editForm.firstName,
        lastName: editForm.lastName,
        phone: editForm.phone,
        crmStatus: editForm.crmStatus,
        crmTags: editForm.crmTags,
        crmNotes: editForm.crmNotes,
      };
      if (editForm.markContacted) {
        payload.lastContactedAt = new Date().toISOString();
      }

      const res = await fetch(`${API_BASE}/api/admin/crm/${selectedContact._id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save contact');

      setSelectedContact(null);
      await fetchCrm();
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Full Name',
      'First Name',
      'Last Name',
      'Email',
      'Phone',
      'Auth Method',
      'Subscription',
      'Plan',
      'Orders',
      'Total Spent (INR)',
      'CRM Stage',
      'Tags',
      'Last Contacted',
      'Notes',
      'Joined Date',
    ];

    const rows = filteredContacts.map((c) => [
      c.name,
      c.firstName,
      c.lastName,
      c.email,
      c.phone,
      c.authMethod,
      c.hasActiveSubscription ? 'Active' : 'Free',
      c.subscription?.plan || '',
      c.orderCount,
      c.totalSpent,
      c.crmStatus,
      (c.crmTags || []).join('; '),
      c.lastContactedAt ? formatDate(c.lastContactedAt) : '',
      c.crmNotes,
      c.createdAt ? formatDate(c.createdAt) : '',
    ]);

    const csvContent = [headers, ...rows]
      .map((row) => row.map(escapeCsvCell).join(','))
      .join('\r\n');

    const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lekhak-darpan-crm-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="ld-adm-crm">
      <div className="ld-adm-crm-kpis">
        <div className="ld-adm-crm-kpi">
          <span>Total Contacts</span>
          <strong>{summary.totalContacts}</strong>
        </div>
        <div className="ld-adm-crm-kpi">
          <span>With Phone</span>
          <strong>{summary.withPhone}</strong>
        </div>
        <div className="ld-adm-crm-kpi">
          <span>Active Subscribers</span>
          <strong>{summary.activeSubscribers}</strong>
        </div>
        <div className="ld-adm-crm-kpi">
          <span>Google Sign-Ins</span>
          <strong>{summary.googleUsers}</strong>
        </div>
        <div className="ld-adm-crm-kpi">
          <span>Total Revenue</span>
          <strong>₹{summary.totalRevenue.toLocaleString('en-IN')}</strong>
        </div>
      </div>

      {error && <p className="ld-adm-alert is-error">{error}</p>}

      <div className="ld-adm-card">
        <div className="ld-adm-card-head ld-adm-crm-head">
          <div>
            <h3>CRM Contact Database ({filteredContacts.length})</h3>
            <p className="ld-adm-card-sub">
              Manage reader contact numbers, CRM stages, tags, and follow-up notes
            </p>
          </div>

          <div className="ld-adm-crm-actions">
            <button
              type="button"
              className="ld-adm-btn-secondary"
              onClick={handleExportCsv}
              disabled={filteredContacts.length === 0}
            >
              Export CSV
            </button>
            <button
              type="button"
              className="ld-adm-btn-secondary"
              onClick={fetchCrm}
              disabled={loading}
            >
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
        </div>

        <div className="ld-adm-crm-toolbar">
          <div className="ld-adm-filter-pills" role="tablist" aria-label="Filter CRM contacts">
            {[
              { id: 'all', label: 'All' },
              { id: 'active', label: 'Subscribers' },
              { id: 'free', label: 'Free' },
              { id: 'has-phone', label: 'Has Phone' },
              { id: 'no-phone', label: 'No Phone' },
              { id: 'google', label: 'Google' },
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

          <div className="ld-adm-crm-search-group">
            <select
              className="ld-adm-crm-select"
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              aria-label="Filter by CRM stage"
            >
              <option value="all">All Stages</option>
              {CRM_STAGES.map((st) => (
                <option key={st.value} value={st.value}>
                  {st.label}
                </option>
              ))}
            </select>

            <input
              type="search"
              className="ld-adm-search"
              placeholder="Search name, phone, email, tag, note..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {loading && contacts.length === 0 ? (
          <p className="ld-adm-empty">Loading CRM database...</p>
        ) : filteredContacts.length === 0 ? (
          <p className="ld-adm-empty">
            {contacts.length === 0 ? 'No contacts in database yet.' : 'No contacts match your filters.'}
          </p>
        ) : (
          <div className="ld-adm-table-wrap">
            <table className="ld-adm-table">
              <thead>
                <tr>
                  <th>Contact</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Auth</th>
                  <th>Stage</th>
                  <th>Orders / Spend</th>
                  <th>Notes / Tags</th>
                  <th>Joined</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredContacts.map((c) => (
                  <tr key={c._id}>
                    <td>
                      <div className="ld-adm-crm-name">{c.name}</div>
                      {(c.firstName || c.lastName) && (
                        <div className="ld-adm-crm-sub">
                          {[c.firstName, c.lastName].filter(Boolean).join(' ')}
                        </div>
                      )}
                    </td>
                    <td>
                      {c.phone ? (
                        <a href={`tel:${c.phone}`} className="ld-adm-crm-phone">
                          {c.phone}
                        </a>
                      ) : (
                        <span className="ld-adm-crm-missing">Missing</span>
                      )}
                    </td>
                    <td>
                      <a href={`mailto:${c.email}`} className="ld-adm-crm-email">
                        {c.email}
                      </a>
                    </td>
                    <td>
                      <span className={`ld-adm-crm-auth is-${c.authMethod}`}>
                        {c.authMethod === 'google' ? 'Google' : 'Email'}
                      </span>
                    </td>
                    <td>
                      <span className={`ld-adm-crm-stage is-${c.crmStatus}`}>
                        {c.crmStatus}
                      </span>
                    </td>
                    <td>
                      <div className="ld-adm-crm-spend">
                        {c.orderCount > 0 ? `₹${c.totalSpent} (${c.orderCount})` : '—'}
                      </div>
                      {c.hasActiveSubscription && (
                        <div className="ld-adm-crm-sub">
                          Active ({c.subscription?.plan || 'sub'})
                        </div>
                      )}
                    </td>
                    <td className="ld-adm-crm-notes-cell">
                      {c.crmTags?.length > 0 && (
                        <div className="ld-adm-crm-tags">
                          {c.crmTags.map((tag) => (
                            <span key={tag} className="ld-adm-crm-tag">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                      {c.crmNotes ? (
                        <span className="ld-adm-crm-note-preview" title={c.crmNotes}>
                          {c.crmNotes}
                        </span>
                      ) : (
                        !c.crmTags?.length && <span className="ld-adm-crm-sub">—</span>
                      )}
                    </td>
                    <td>{formatDate(c.createdAt)}</td>
                    <td>
                      <button
                        type="button"
                        className="ld-adm-btn-secondary ld-adm-crm-edit-btn"
                        onClick={() => openEditModal(c)}
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedContact && (
        <div className="ld-adm-crm-modal-backdrop" role="dialog" aria-modal="true">
          <div className="ld-adm-crm-modal">
            <div className="ld-adm-crm-modal-head">
              <div>
                <h3>Manage Contact</h3>
                <p>{selectedContact.email}</p>
              </div>
              <button
                type="button"
                className="ld-adm-crm-modal-close"
                onClick={() => setSelectedContact(null)}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className="ld-adm-crm-modal-meta">
              <span>Auth: <strong>{selectedContact.authMethod === 'google' ? 'Google' : 'Email'}</strong></span>
              <span>Orders: <strong>{selectedContact.orderCount} (₹{selectedContact.totalSpent})</strong></span>
              <span>Last Contacted: <strong>{formatDate(selectedContact.lastContactedAt)}</strong></span>
            </div>

            <form onSubmit={handleSaveContact} className="ld-adm-crm-form">
              <div className="ld-adm-crm-form-row">
                <label>
                  <span>First Name</span>
                  <input
                    type="text"
                    value={editForm.firstName}
                    onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })}
                  />
                </label>
                <label>
                  <span>Last Name</span>
                  <input
                    type="text"
                    value={editForm.lastName}
                    onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })}
                  />
                </label>
              </div>

              <div className="ld-adm-crm-form-row">
                <label>
                  <span>Phone Number</span>
                  <input
                    type="tel"
                    placeholder="+91 9876543210"
                    value={editForm.phone}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  />
                </label>
                <label>
                  <span>CRM Stage</span>
                  <select
                    value={editForm.crmStatus}
                    onChange={(e) => setEditForm({ ...editForm, crmStatus: e.target.value })}
                  >
                    {CRM_STAGES.map((st) => (
                      <option key={st.value} value={st.value}>
                        {st.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label>
                <span>Tags (comma-separated)</span>
                <input
                  type="text"
                  placeholder="e.g. Agartala, Writer, Yearly Renewal"
                  value={editForm.crmTags}
                  onChange={(e) => setEditForm({ ...editForm, crmTags: e.target.value })}
                />
              </label>

              <label>
                <span>CRM Notes</span>
                <textarea
                  rows={3}
                  placeholder="Call notes, follow-up reminders, preferences..."
                  value={editForm.crmNotes}
                  onChange={(e) => setEditForm({ ...editForm, crmNotes: e.target.value })}
                />
              </label>

              <label className="ld-adm-crm-checkbox">
                <input
                  type="checkbox"
                  checked={editForm.markContacted}
                  onChange={(e) => setEditForm({ ...editForm, markContacted: e.target.checked })}
                />
                <span>Mark as contacted today</span>
              </label>

              {saveError && <p className="ld-adm-alert is-error">{saveError}</p>}

              <div className="ld-adm-crm-modal-actions">
                <button
                  type="button"
                  className="ld-adm-btn-secondary"
                  onClick={() => setSelectedContact(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="ld-adm-btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Contact'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
