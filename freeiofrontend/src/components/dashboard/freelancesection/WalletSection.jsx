import { useState, useEffect, useCallback } from "react";
import { getWallet, getTransactions, addWalletFunds } from "@/services/freelancerApi";
import { useCurrency } from "@/context/CurrencyContext";

const statusColor = { completed: "bg-success", pending: "bg-warning text-dark", failed: "bg-danger", cancelled: "bg-secondary" };
const typeLabel  = { credit: "Deposit", debit: "Debit", pending: "Pending", hold: "Escrow Hold", release: "Release", refund: "Refund" };

export default function WalletSection() {
  const { currency, symbol, rate, format } = useCurrency();
  const [wallet, setWallet]           = useState(null);
  const [transactions, setTxs]        = useState([]);
  const [loading, setLoading]         = useState(true);
  const [showModal, setShowModal]     = useState(false);
  const [amount, setAmount]           = useState("");
  const [amountError, setAmountError] = useState("");
  const [funding, setFunding]         = useState(false);
  const [toast, setToast]             = useState(null);

  const showToast = (type, msg) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4500);
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [w, txData] = await Promise.all([getWallet(), getTransactions(50, 0)]);
      setWallet(w);
      setTxs(Array.isArray(txData) ? txData : txData?.transactions || []);
    } catch (err) {
      console.error("Failed to load wallet:", err);
      showToast("error", "Failed to load wallet data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // Refresh when we return from a payment redirect
  useEffect(() => {
    const onUpdate = () => load();
    window.addEventListener("wallet:updated", onUpdate);
    return () => window.removeEventListener("wallet:updated", onUpdate);
  }, [load]);

  const openModal = () => { setAmount(""); setAmountError(""); setShowModal(true); };
  const closeModal = () => { if (funding) return; setShowModal(false); };

  const handleAddFunds = async (e) => {
    e.preventDefault();
    const parsed = parseFloat(amount);
    const minVal = currency === "INR" ? Math.round(5 * rate) : 5;
    const maxVal = currency === "INR" ? Math.round(10000 * rate) : 10000;

    if (!parsed || parsed < minVal) {
      setAmountError(`Minimum amount is ${symbol}${minVal.toLocaleString()}`);
      return;
    }
    if (parsed > maxVal) {
      setAmountError(`Maximum amount is ${symbol}${maxVal.toLocaleString()}`);
      return;
    }
    setAmountError("");
    setFunding(true);
    try {
      const data = await addWalletFunds(parsed, currency);
      if (data?.url) window.location.href = data.url;
      else showToast("error", "Could not start payment session.");
    } catch (err) {
      showToast("error", err?.response?.data?.message || "Failed to create checkout. Please try again.");
    } finally {
      setFunding(false);
    }
  };

  const fmt = (n) => format(n);

  if (loading) {
    return (
      <div className="dashboard__content hover-bgc-color">
        <div className="row pb40"><div className="col-lg-12"><div className="dashboard_title_area"><h2>Wallet</h2></div></div></div>
        <div className="text-center py-5"><div className="spinner-border text-primary" role="status"><span className="visually-hidden">Loading…</span></div></div>
      </div>
    );
  }

  return (
    <div className="dashboard__content hover-bgc-color">
      {toast && (
        <div className={`alert alert-${toast.type === "error" ? "danger" : "success"} alert-dismissible`} style={{ position: "sticky", top: 80, zIndex: 1050 }}>
          {toast.msg}<button type="button" className="btn-close" onClick={() => setToast(null)} />
        </div>
      )}

      <div className="row pb40">
        <div className="col-lg-12">
          <div className="dashboard_title_area">
            <h2>Wallet</h2>
            <p className="text-muted">Manage your earnings and add funds via Stripe.</p>
          </div>
        </div>
      </div>

      {/* Balance cards */}
      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card p-4 text-center h-100" style={{ borderTop: "4px solid #14a800" }}>
            <h6 className="text-muted mb-1">Available Balance</h6>
            <h2 className="fw-bold text-success mb-3">{fmt(wallet?.available_balance)}</h2>
            <button className="btn btn-primary w-100" onClick={openModal}>
              + Add Funds via Stripe
            </button>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card p-4 text-center h-100" style={{ borderTop: "4px solid #f0ad4e" }}>
            <h6 className="text-muted mb-1">Pending Balance</h6>
            <h2 className="fw-bold text-warning">{fmt(wallet?.pending_balance)}</h2>
            <small className="text-muted">Awaiting clearance</small>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card p-4 text-center h-100" style={{ borderTop: "4px solid #1d78d3" }}>
            <h6 className="text-muted mb-1">Total Earned</h6>
            <h2 className="fw-bold text-primary">{fmt(wallet?.total_earned)}</h2>
            <small className="text-muted">All-time earnings</small>
          </div>
        </div>
      </div>

      {/* Transaction history */}
      <div className="row">
        <div className="col-lg-12">
          <div className="card p-4">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h5 className="mb-0">Transaction History</h5>
              <small className="text-muted">{transactions.length} record{transactions.length !== 1 ? "s" : ""}</small>
            </div>
            {transactions.length === 0 ? (
              <div className="text-center py-4 text-muted">
                <p className="mb-0">No transactions yet. Add funds to get started.</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle" style={{ fontSize: "0.9rem" }}>
                  <thead className="table-light">
                    <tr>
                      <th>Type</th>
                      <th>Description</th>
                      <th>Amount</th>
                      <th>Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((tx) => (
                      <tr key={tx.transaction_id}>
                        <td><span className="fw-semibold">{typeLabel[tx.type] || tx.type}</span></td>
                        <td className="text-muted">{tx.description || "—"}</td>
                        <td className={tx.type === "debit" || tx.type === "hold" ? "text-danger fw-bold" : "text-success fw-bold"}>
                          {tx.type === "debit" || tx.type === "hold" ? "-" : "+"}{fmt(tx.amount)}
                        </td>
                        <td>{new Date(tx.created_at).toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" })}</td>
                        <td><span className={`badge ${statusColor[tx.status] || "bg-secondary"}`}>{tx.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Funds Modal */}
      {showModal && (
        <div
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 2000 }}
          onClick={closeModal}
        >
          <div
            style={{ width: "min(480px, 100%)", background: "#fff", borderRadius: 12, boxShadow: "0 24px 60px rgba(0,0,0,0.25)", overflow: "hidden" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ padding: "18px 20px", borderBottom: "1px solid #e9ecef", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <h5 className="mb-0">Add Funds via Stripe</h5>
              <button type="button" style={{ border: "none", background: "transparent", fontSize: 22, color: "#6c757d", cursor: "pointer" }} onClick={closeModal}>×</button>
            </div>
            <form onSubmit={handleAddFunds}>
              <div style={{ padding: "20px" }}>
                <label className="form-label fw-semibold">Amount ({currency})</label>
                <div style={{ display: "flex", alignItems: "stretch", borderRadius: "4px", overflow: "hidden", border: "1px solid #dee2e6" }}>
                  <span style={{ display: "flex", alignItems: "center", padding: "8px 12px", background: "#f8f9fa", color: "#495057", fontWeight: "500", minWidth: "44px", justifyContent: "center", borderRight: "1px solid #dee2e6" }}>{symbol}</span>
                  <input
                    type="number"
                    min={currency === "INR" ? Math.round(5 * rate) : 5}
                    max={currency === "INR" ? Math.round(10000 * rate) : 10000}
                    step="0.01"
                    inputMode="decimal"
                    pattern="^\d*(\.\d{0,2})?$"
                    className={`form-control${amountError ? " is-invalid" : ""}`}
                    style={{ flex: 1, border: "none", padding: "10px 12px", fontSize: "16px" }}
                    placeholder={currency === "INR" ? "500.00" : "50.00"}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    autoFocus
                  />
                </div>
                {amountError && <div style={{ color: "#dc3545", fontSize: "0.875rem", marginTop: "0.5rem" }}>{amountError}</div>}
                <small style={{ display: "block", color: "#6c757d", marginTop: "0.5rem" }}>
                  Min {symbol}{(currency === "INR" ? Math.round(5 * rate) : 5).toLocaleString()} · Max {symbol}{(currency === "INR" ? Math.round(10000 * rate) : 10000).toLocaleString()}. You will be redirected to Stripe to complete payment.
                </small>
              </div>
              <div style={{ padding: "14px 20px", borderTop: "1px solid #e9ecef", display: "flex", justifyContent: "flex-end", gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={closeModal} disabled={funding}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={funding}>
                  {funding ? <><span className="spinner-border spinner-border-sm me-1" />Redirecting…</> : "Pay with Stripe →"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
