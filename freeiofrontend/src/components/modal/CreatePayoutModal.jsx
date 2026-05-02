import "./payout-modal.css";

export default function CreatePayoutModal({ open, onClose }) {
  if (!open) return null;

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
            <h5 className="payout-modal-title">Create Payout</h5>
            <p className="payout-modal-subtitle">Send your earnings to a preferred payout method.</p>
          </div>
          <button type="button" className="payout-modal-close" onClick={onClose}>
            x
          </button>
        </div>

        <div className="payout-modal-body">
          <div className="mb20">
            <label className="form-label fw500">Amount</label>
            <input
              type="number"
              className="form-control"
              placeholder="Enter payout amount"
            />
          </div>

          <div className="mb20">
            <label className="form-label fw500">Payout Method</label>
            <select className="form-select">
              <option>PayPal</option>
              <option>Bank Transfer</option>
              <option>Stripe</option>
            </select>
          </div>
        </div>

        <div className="payout-modal-footer">
          <button className="ud-btn btn-light" onClick={onClose}>
            Cancel
          </button>
          <button className="ud-btn btn-dark">
            Submit Payout
          </button>
        </div>
      </div>
    </div>
  );
}


