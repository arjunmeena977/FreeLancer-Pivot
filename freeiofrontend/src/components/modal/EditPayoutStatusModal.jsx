import { useState, useEffect } from "react";
import "./payout-modal.css";

export default function EditPayoutStatusModal({ open, onClose, payout, onSave }) {
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (payout) setStatus(payout.status);
  }, [payout]);

  if (!open || !payout) return null;

  return (
    <div className="payout-modal-backdrop" onClick={onClose}>
      <div
        className="payout-modal-card"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="payout-modal-header">
          <div>
            <span className="payout-modal-badge">Payout</span>
            <h5 className="payout-modal-title">Edit Payment Status</h5>
            <p className="payout-modal-subtitle">Update the payout status for this request.</p>
          </div>
          <button className="payout-modal-close" onClick={onClose}>
            x
          </button>
        </div>

        <div className="payout-modal-body">
          <div className="payout-modal-summary">
            <span className="text-muted">Amount</span>
            <strong>${payout.amount}</strong>
          </div>

          <label className="form-label fw500">Payment Status</label>
          <select
            className="form-select"
            value={status}
            onChange={(e) => setStatus(Number(e.target.value))}
          >
            <option value={1}>Pending</option>
            <option value={2}>Processing</option>
            <option value={3}>Paid</option>
            <option value={4}>Rejected</option>
          </select>
        </div>

        <div className="payout-modal-footer">
          <button className="ud-btn btn-light" onClick={onClose}>
            Cancel
          </button>
          <button
            className="ud-btn btn-dark"
            onClick={() => {
              onSave(status);
              onClose();
            }}
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}


