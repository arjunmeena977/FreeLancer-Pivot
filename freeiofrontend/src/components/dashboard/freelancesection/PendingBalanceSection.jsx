export default function PendingBalanceSection() {
  const pendingStats = {
    pending: 420.5,
    onHold: 150,
    releasingSoon: 270.5,
  };

  const pendingTransactions = [
    {
      id: 1,
      client: "John Doe",
      job: "Website Redesign",
      amount: "$200",
      release: "Jan 28, 2025",
      status: "Pending Clearance",
    },
    {
      id: 2,
      client: "Sarah Smith",
      job: "UI/UX Audit",
      amount: "$120",
      release: "Feb 2, 2025",
      status: "On Hold",
    },
    {
      id: 3,
      client: "Mark Wilson",
      job: "Dashboard Development",
      amount: "$100.50",
      release: "Feb 5, 2025",
      status: "Pending Clearance",
    },
  ];

  return (
    <div className="dashboard__content hover-bgc-color">
      <div className="row pb40">
        <div className="col-lg-12">
          <div className="dashboard_title_area">
            <h2>Pending Balance</h2>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="row mb-4">
        <div className="col-md-4 mb-3">
          <div className="card p-4 text-center">
            <h6>Pending Earnings</h6>
            <h3 className="fw-bold">${pendingStats.pending.toFixed(2)}</h3>
          </div>
        </div>

        <div className="col-md-4 mb-3">
          <div className="card p-4 text-center">
            <h6>On Hold</h6>
            <h3 className="fw-bold">${pendingStats.onHold.toFixed(2)}</h3>
          </div>
        </div>

        <div className="col-md-4 mb-3">
          <div className="card p-4 text-center">
            <h6>Releasing Soon</h6>
            <h3 className="fw-bold">${pendingStats.releasingSoon.toFixed(2)}</h3>
          </div>
        </div>
      </div>

      {/* Timeline for Releases */}
      <div className="card p-4 mb-4">
        <h5 className="mb-3">Upcoming Release Schedule</h5>

        <ul className="timeline list-unstyled">
          <li className="mb-3 d-flex">
            <div className="circle bg-primary me-3"></div>
            <div>
              <strong>$200</strong> will be released on <strong>Jan 28, 2025</strong>
            </div>
          </li>
          <li className="mb-3 d-flex">
            <div className="circle bg-warning me-3"></div>
            <div>
              <strong>$120</strong> is on hold until <strong>Feb 2, 2025</strong>
            </div>
          </li>
          <li className="d-flex">
            <div className="circle bg-info me-3"></div>
            <div>
              <strong>$100.50</strong> will be released on <strong>Feb 5, 2025</strong>
            </div>
          </li>
        </ul>
      </div>

      {/* Pending Transactions Table */}
      <div className="card p-4">
        <h5 className="mb-3">Pending Transactions</h5>

        <div className="table-responsive">
          <table className="table table-striped">
            <thead>
              <tr>
                <th>Client</th>
                <th>Job</th>
                <th>Amount</th>
                <th>Release Date</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {pendingTransactions.map((tx) => (
                <tr key={tx.id}>
                  <td>{tx.client}</td>
                  <td>{tx.job}</td>
                  <td>{tx.amount}</td>
                  <td>{tx.release}</td>
                  <td>
                    <span
                      className={`badge ${
                        tx.status === "Pending Clearance"
                          ? "bg-info text-dark"
                          : "bg-warning text-dark"
                      }`}
                    >
                      {tx.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <style>{`
        .timeline .circle {
          width: 14px;
          height: 14px;
          border-radius: 50%;
          margin-top: 4px;
        }
      `}</style>
    </div>
  );
}
