import { useMemo, useState } from 'react';
import './AdminPurchases.css';

export default function AdminPurchases({ purchases = [], loading, onRefresh }) {
  const [searchQuery, setSearchQuery] = useState('');

  const totalRevenue = useMemo(
    () => purchases.reduce((sum, p) => sum + (Number(p.amountInr) || 0), 0),
    [purchases]
  );

  const filteredPurchases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return purchases;
    return purchases.filter((p) => {
      const name = String(p.userId?.name || '').toLowerCase();
      const email = String(p.userId?.email || '').toLowerCase();
      const plan = String(p.plan || '').toLowerCase();
      const date = String(p.newspaperDate || '').toLowerCase();
      const payId = String(p.razorpayPaymentId || p.razorpayOrderId || '').toLowerCase();
      return (
        name.includes(q) ||
        email.includes(q) ||
        plan.includes(q) ||
        date.includes(q) ||
        payId.includes(q)
      );
    });
  }, [purchases, searchQuery]);

  return (
    <div className="ld-adm-purchases">
      <div className="ld-adm-card">
        <div className="ld-adm-card-head ld-adm-purchases-head">
          <div>
            <h3>Paid Purchases ({purchases.length})</h3>
            <p className="ld-adm-card-sub">
              Total recorded revenue: <strong className="ld-adm-rev">₹{totalRevenue}</strong>
            </p>
          </div>

          <div className="ld-adm-purchases-controls">
            <input
              type="search"
              className="ld-adm-search"
              placeholder="Search reader, plan, or payment ID..."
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

        {filteredPurchases.length === 0 ? (
          <p className="ld-adm-empty">
            {purchases.length === 0
              ? 'No paid purchases recorded yet.'
              : 'No purchases match your search.'}
          </p>
        ) : (
          <div className="ld-adm-table-wrap">
            <table className="ld-adm-table">
              <thead>
                <tr>
                  <th>Reader</th>
                  <th>Plan</th>
                  <th>Edition Date</th>
                  <th>Amount</th>
                  <th>Payment ID</th>
                  <th>Paid On</th>
                </tr>
              </thead>
              <tbody>
                {filteredPurchases.map((p) => (
                  <tr key={p._id}>
                    <td>
                      <div className="ld-adm-pay-user">
                        <strong>{p.userId?.name || 'Reader'}</strong>
                        <span>{p.userId?.email || '—'}</span>
                      </div>
                    </td>
                    <td>
                      <span className={`ld-adm-plan-badge is-${p.plan}`}>
                        {p.plan === 'monthly' ? 'Monthly' : 'Single'}
                      </span>
                    </td>
                    <td>{p.newspaperDate || '—'}</td>
                    <td className="ld-adm-amount">₹{p.amountInr}</td>
                    <td className="ld-adm-pay-id">{p.razorpayPaymentId || p.razorpayOrderId || '—'}</td>
                    <td>
                      {p.createdAt
                        ? new Date(p.createdAt).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })
                        : '—'}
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
