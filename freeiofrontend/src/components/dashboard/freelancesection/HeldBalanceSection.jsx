import { useState } from "react";

export default function HeldBalanceSection() {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [activeDispute, setActiveDispute] = useState(null);

  const disputes = [
    {
      id: "D-1001",
      client: "Acme Corp",
      job: "Mobile App UI",
      amount: 350.0,
      createdAt: "2025-01-22",
      status: "open",
      reason: "Client claims missed deadline",
      notes: [
        { date: "2025-01-22", text: "Dispute opened by client" },
        { date: "2025-01-23", text: "Freelancer replied with evidence" },
      ],
    },
    {
      id: "D-1002",
      client: "Bright Labs",
      job: "API Integration",
      amount: 120.5,
      createdAt: "2025-01-18",
      status: "on_hold",
      reason: "Quality concerns",
      notes: [
        { date: "2025-01-18", text: "Dispute opened — initial review" },
        { date: "2025-01-20", text: "Marked on hold pending QA" },
      ],
    },
    {
      id: "D-1003",
      client: "Nova Media",
      job: "Landing Page",
      amount: 75.0,
      createdAt: "2024-12-30",
      status: "resolved",
      reason: "Issue resolved with partial refund",
      notes: [
        { date: "2024-12-30", text: "Dispute filed" },
        { date: "2025-01-02", text: "Resolved: partial refund issued" },
      ],
    },
  ];

  const filtered = disputes.filter((d) => {
    if (statusFilter !== "all" && d.status !== statusFilter) return false;
    if (!query) return true;
    const q = query.toLowerCase();
    return (
      d.client.toLowerCase().includes(q) ||
      d.job.toLowerCase().includes(q) ||
      d.id.toLowerCase().includes(q)
    );
  });

  function openDetails(dispute) {
    setActiveDispute(dispute);
  }

  function closeDetails() {
    setActiveDispute(null);
  }

  // Example action handlers — replace with API calls
  function handleRelease(disputeId) {
    alert(`Release funds for ${disputeId} (hook this to your API).`);
    closeDetails();
  }
  function handleKeepOnHold(disputeId) {
    alert(`Keep funds on hold for ${disputeId} (hook this to your API).`);
    closeDetails();
  }
  function handleEscalate(disputeId) {
    alert(`Escalate ${disputeId} to support (hook this to your API).`);
    closeDetails();
  }

  const stats = {
    totalHeld: disputes.reduce((s, d) => s + d.amount * (d.status !== "resolved" ? 1 : 0), 0),
    open: disputes.filter((d) => d.status === "open").length,
    resolved: disputes.filter((d) => d.status === "resolved").length,
  };

  return (
    <div className="dashboard__content hover-bgc-color">
      <div className="row pb40">
        <div className="col-lg-12">
          <div className="dashboard_title_area">
            <h2>Held Balance (Dispute)</h2>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="row mb-4">
        <div className="col-md-4 mb-3">
          <div className="card p-3 text-center">
            <small className="text-muted">Total Held</small>
            <div className="h3 fw-bold">${stats.totalHeld.toFixed(2)}</div>
          </div>
        </div>

        <div className="col-md-4 mb-3">
          <div className="card p-3 text-center">
            <small className="text-muted">Open Disputes</small>
            <div className="h3 fw-bold">{stats.open}</div>
          </div>
        </div>

        <div className="col-md-4 mb-3">
          <div className="card p-3 text-center">
            <small className="text-muted">Resolved</small>
            <div className="h3 fw-bold">{stats.resolved}</div>
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="row mb-3 align-items-center">
        <div className="col-md-6 mb-2">
          <div className="btn-group" role="group" aria-label="Status filter">
            <button
              className={`btn ${statusFilter === "all" ? "btn-primary" : "btn-outline-secondary"}`}
              onClick={() => setStatusFilter("all")}
            >
              All
            </button>
            <button
              className={`btn ${statusFilter === "open" ? "btn-primary" : "btn-outline-secondary"}`}
              onClick={() => setStatusFilter("open")}
            >
              Open
            </button>
            <button
              className={`btn ${statusFilter === "on_hold" ? "btn-primary" : "btn-outline-secondary"}`}
              onClick={() => setStatusFilter("on_hold")}
            >
              On Hold
            </button>
            <button
              className={`btn ${statusFilter === "resolved" ? "btn-primary" : "btn-outline-secondary"}`}
              onClick={() => setStatusFilter("resolved")}
            >
              Resolved
            </button>
          </div>
        </div>

        <div className="col-md-6 mb-2">
          <div className="input-group">
            <input
              type="search"
              className="form-control"
              placeholder="Search by client, job or dispute ID"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button className="btn btn-outline-secondary" onClick={() => setQuery("")}>
              Clear
            </button>
          </div>
        </div>
      </div>

      {/* Disputes Table */}
      <div className="card p-3 mb-4">
        <h5 className="mb-3">Disputes</h5>
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr>
                <th>Dispute ID</th>
                <th>Client / Job</th>
                <th>Amount</th>
                <th>Opened</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center text-muted">
                    No disputes matching your filters.
                  </td>
                </tr>
              )}

              {filtered.map((d) => (
                <tr key={d.id}>
                  <td className="fw-bold">{d.id}</td>
                  <td>
                    <div>{d.client}</div>
                    <div className="text-muted small">{d.job}</div>
                  </td>
                  <td>${d.amount.toFixed(2)}</td>
                  <td>{d.createdAt}</td>
                  <td>
                    <span
                      className={`badge ${
                        d.status === "open"
                          ? "bg-info text-dark"
                          : d.status === "on_hold"
                          ? "bg-warning text-dark"
                          : "bg-success"
                      }`}
                    >
                      {d.status.replace("_", " ").toUpperCase()}
                    </span>
                  </td>
                  <td className="text-end">
                    <button className="btn btn-sm btn-outline-primary me-2" onClick={() => openDetails(d)}>
                      View
                    </button>
                    <div className="btn-group">
                      <button
                        className="btn btn-sm btn-outline-success"
                        onClick={() => handleRelease(d.id)}
                      >
                        Release
                      </button>
                      <button
                        className="btn btn-sm btn-outline-warning"
                        onClick={() => handleKeepOnHold(d.id)}
                      >
                        Hold
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Panel / Modal */}
      {activeDispute && (
        <div
          className="modal-backdrop"
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1050,
          }}
          onClick={closeDetails}
        >
          <div
            className="card p-4"
            style={{ width: 820, maxWidth: "95%" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div>
                <h5 className="mb-1">Dispute {activeDispute.id}</h5>
                <div className="text-muted small">
                  {activeDispute.client} • {activeDispute.job}
                </div>
              </div>

              <div className="text-end">
                <div className="h4 fw-bold">${activeDispute.amount.toFixed(2)}</div>
                <div className="small text-muted">{activeDispute.status.toUpperCase()}</div>
              </div>
            </div>

            <div className="mb-3">
              <strong>Reason:</strong>
              <p className="mb-1">{activeDispute.reason}</p>
            </div>

            <div className="mb-3">
              <h6>Timeline & Notes</h6>
              <ul className="list-unstyled">
                {activeDispute.notes.map((n, i) => (
                  <li key={i} className="mb-2 d-flex">
                    <div style={{ width: 110 }} className="text-muted small">
                      {n.date}
                    </div>
                    <div>{n.text}</div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="d-flex justify-content-end gap-2">
              <button className="btn btn-outline-secondary" onClick={closeDetails}>
                Close
              </button>
              <button
                className="btn btn-outline-warning"
                onClick={() => handleEscalate(activeDispute.id)}
              >
                Escalate to Support
              </button>
              <button
                className="btn btn-outline-success"
                onClick={() => handleKeepOnHold(activeDispute.id)}
              >
                Keep On Hold
              </button>
              <button
                className="btn btn-success"
                onClick={() => handleRelease(activeDispute.id)}
              >
                Release Funds
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .modal-backdrop { /* additional optional styling */ }
        .card { border-radius: 10px; }
      `}</style>
    </div>
  );
}
