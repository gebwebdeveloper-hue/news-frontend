import { useEffect, useMemo, useState } from 'react';
import './AdminPurchases.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const PLAN_LABELS = {
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  yearly: 'Yearly',
  single: 'Single',
};

export default function AdminPurchases({
  adminToken,
  pricing,
  purchases = [],
  loading,
  onRefresh,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [priceForm, setPriceForm] = useState({
    monthlyInr: pricing?.monthlyInr ?? 59,
    quarterlyInr: pricing?.quarterlyInr ?? 159,
    yearlyInr: pricing?.yearlyInr ?? 599,
  });
  const [savingPricing, setSavingPricing] = useState(false);
  const [pricingMsg, setPricingMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    if (!pricing) return;
    setPriceForm({
      monthlyInr: pricing.monthlyInr ?? 59,
      quarterlyInr: pricing.quarterlyInr ?? 159,
      yearlyInr: pricing.yearlyInr ?? 599,
    });
  }, [pricing]);

  useEffect(() => {
    if (!pricingMsg.text) return undefined;
    const timer = setTimeout(() => {
      setPricingMsg({ type: '', text: '' });
    }, 3000);
    return () => clearTimeout(timer);
  }, [pricingMsg.text]);

  const handleSavePricing = async (e) => {
    e.preventDefault();
    setSavingPricing(true);
    setPricingMsg({ type: '', text: '' });
    try {
      const res = await fetch(`${API_BASE}/api/admin/pricing`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          monthlyInr: Number(priceForm.monthlyInr),
          quarterlyInr: Number(priceForm.quarterlyInr),
          yearlyInr: Number(priceForm.yearlyInr),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to update pricing');
      setPricingMsg({ type: 'success', text: 'Subscription amounts updated successfully.' });
      await onRefresh?.();
    } catch (err) {
      setPricingMsg({ type: 'error', text: err.message });
    } finally {
      setSavingPricing(false);
    }
  };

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
      <div className="ld-adm-card ld-adm-pricing-card">
        <div className="ld-adm-card-head ld-adm-pricing-head">
          <div>
            <h3>Subscription Plan Amounts</h3>
            <p className="ld-adm-card-sub">
              Set the ₹ pricing for Monthly, Quarterly, and Yearly plans.
            </p>
          </div>

          <form className="ld-adm-pricing-form" onSubmit={handleSavePricing}>
            <div className="ld-adm-pricing-row">
              <label className="ld-adm-pricing-field">
                <span>Monthly</span>
                <div className="ld-adm-pricing-input-wrap">
                  <span className="ld-adm-currency">₹</span>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    required
                    value={priceForm.monthlyInr}
                    onChange={(e) => setPriceForm((p) => ({ ...p, monthlyInr: e.target.value }))}
                  />
                </div>
              </label>

              <label className="ld-adm-pricing-field">
                <span>Quarterly</span>
                <div className="ld-adm-pricing-input-wrap">
                  <span className="ld-adm-currency">₹</span>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    required
                    value={priceForm.quarterlyInr}
                    onChange={(e) => setPriceForm((p) => ({ ...p, quarterlyInr: e.target.value }))}
                  />
                </div>
              </label>

              <label className="ld-adm-pricing-field">
                <span>Yearly</span>
                <div className="ld-adm-pricing-input-wrap">
                  <span className="ld-adm-currency">₹</span>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    required
                    value={priceForm.yearlyInr}
                    onChange={(e) => setPriceForm((p) => ({ ...p, yearlyInr: e.target.value }))}
                  />
                </div>
              </label>

              <button type="submit" className="ld-adm-btn-primary ld-adm-pricing-save" disabled={savingPricing}>
                {savingPricing ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        </div>

        {pricingMsg.text && (
          <p className={`ld-adm-alert ${pricingMsg.type === 'error' ? 'is-error' : 'is-success'}`}>
            {pricingMsg.text}
          </p>
        )}
      </div>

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
                        {PLAN_LABELS[p.plan] || p.plan}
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
