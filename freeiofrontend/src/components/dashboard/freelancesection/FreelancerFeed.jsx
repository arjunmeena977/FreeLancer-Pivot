import React from "react";
import { Link } from "react-router-dom";

export default function FreelancerFeed({ overview, recentBids = [], recentActivities = [] }) {
  // Format currency
  const formatAmount = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(Number(amount || 0));
  };

  // Format date
  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  };

  // Status Badge Mapper
  const getStatusBadge = (status) => {
    switch (status) {
      case "accepted":
      case "won":
        return <span className="badge bg-success text-white">Accepted</span>;
      case "rejected":
      case "lost":
        return <span className="badge bg-danger text-white">Rejected</span>;
      case "pending":
      default:
        return <span className="badge bg-warning text-dark">Pending</span>;
    }
  };

  return (
    <div className="freelancer-feed-container">
      {/* 1. Statistics Fun Facts */}
      <div className="row mb-4">
        {/* Active Projects */}
        <div className="col-sm-6 mb-3">
          <div className="d-flex align-items-center justify-content-between p-3 bg-white rounded shadow-sm border h-100">
            <div>
              <div className="text-muted small fw-bold text-uppercase mb-1">Active Projects</div>
              <h4 className="fw-bold mb-0 text-dark">{overview?.active_projects || 0}</h4>
            </div>
            <div className="p-3 bg-primary bg-opacity-10 text-primary rounded-circle">
              <i className="flaticon-briefcase fs-3" />
            </div>
          </div>
        </div>

        {/* Total Earned */}
        <div className="col-sm-6 mb-3">
          <div className="d-flex align-items-center justify-content-between p-3 bg-white rounded shadow-sm border h-100">
            <div>
              <div className="text-muted small fw-bold text-uppercase mb-1">Total Earned</div>
              <h4 className="fw-bold mb-0 text-success">{formatAmount(overview?.total_earned)}</h4>
            </div>
            <div className="p-3 bg-success bg-opacity-10 text-success rounded-circle">
              <i className="flaticon-dollar fs-3" />
            </div>
          </div>
        </div>

        {/* Active Bids / Proposals */}
        <div className="col-sm-6 mb-3">
          <div className="d-flex align-items-center justify-content-between p-3 bg-white rounded shadow-sm border h-100">
            <div>
              <div className="text-muted small fw-bold text-uppercase mb-1">Active Proposals</div>
              <h4 className="fw-bold mb-0 text-dark">{overview?.active_bids || 0}</h4>
            </div>
            <div className="p-3 bg-warning bg-opacity-10 text-warning rounded-circle">
              <i className="flaticon-document fs-3" />
            </div>
          </div>
        </div>

        {/* Rating */}
        <div className="col-sm-6 mb-3">
          <div className="d-flex align-items-center justify-content-between p-3 bg-white rounded shadow-sm border h-100">
            <div>
              <div className="text-muted small fw-bold text-uppercase mb-1">Rating</div>
              <h4 className="fw-bold mb-0 text-dark">
                {Number(overview?.rating || 0).toFixed(1)} <span className="fs-6 text-muted">/ 5.0</span>
              </h4>
            </div>
            <div className="p-3 bg-info bg-opacity-10 text-info rounded-circle">
              <i className="flaticon-like fs-3" />
            </div>
          </div>
        </div>
      </div>

      {/* 2. Recent Bids/Proposals */}
      <div className="card border shadow-sm mb-4 rounded bg-white">
        <div className="card-header bg-white border-0 pt-4 px-4 pb-0 d-flex justify-content-between align-items-center">
          <h5 className="fw-bold text-dark mb-0">Recent Proposals</h5>
          <Link to="/freelancer/my-bids" className="btn btn-sm btn-link text-primary text-decoration-none fw-semibold">
            View All Bids →
          </Link>
        </div>
        <div className="card-body p-4">
          {recentBids.length === 0 ? (
            <div className="text-center py-4">
              <p className="text-muted mb-0">You haven't placed any bids yet.</p>
              <Link to="/freelancer/browse-projects" className="btn btn-sm btn-outline-primary mt-2">
                Browse Projects
              </Link>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle table-hover mb-0">
                <thead>
                  <tr className="text-muted small border-bottom">
                    <th scope="col" className="ps-0 py-2">PROJECT</th>
                    <th scope="col" className="py-2">BID AMOUNT</th>
                    <th scope="col" className="py-2">STATUS</th>
                    <th scope="col" className="pe-0 py-2 text-end">DATE</th>
                  </tr>
                </thead>
                <tbody>
                  {recentBids.map((bid) => (
                    <tr key={bid.bid_id}>
                      <td className="ps-0 py-3 text-dark fw-semibold">
                        <Link to={`/freelancerpages/project-single/${bid.project_id}`} className="text-decoration-none text-dark hover-primary-text">
                          {bid.project_title || "Unnamed Project"}
                        </Link>
                      </td>
                      <td className="py-3 text-dark fw-semibold">{formatAmount(bid.amount)}</td>
                      <td className="py-3">{getStatusBadge(bid.status)}</td>
                      <td className="pe-0 py-3 text-muted small text-end">{formatDate(bid.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* 3. Recent Activity Timeline */}
      <div className="card border shadow-sm rounded bg-white">
        <div className="card-header bg-white border-0 pt-4 px-4 pb-0">
          <h5 className="fw-bold text-dark mb-0">Recent Activity</h5>
        </div>
        <div className="card-body p-4">
          {recentActivities.length === 0 ? (
            <p className="text-muted text-center py-3 mb-0">No recent activity found.</p>
          ) : (
            <div className="timeline-container ps-3 position-relative">
              {recentActivities.map((act, index) => {
                let title = "";
                let iconClass = "fas fa-circle text-primary";
                let description = "";

                if (act.type === "bid") {
                  title = "Submitted Proposal";
                  description = `Bidded $${act.data?.amount} for project (Status: ${act.data?.status})`;
                  iconClass = "flaticon-document text-warning";
                } else if (act.type === "project") {
                  title = `Project Update: ${act.data?.title}`;
                  description = `Status changed to: ${act.data?.status}`;
                  iconClass = "flaticon-briefcase text-primary";
                } else if (act.type === "transaction") {
                  title = act.data?.type === "credit" ? "Payment Received" : "Funds Debited";
                  description = `Amount: $${act.data?.amount} • Status: ${act.data?.status}`;
                  iconClass = "flaticon-dollar text-success";
                }

                return (
                  <div key={index} className="timeline-item position-relative pb-4" style={{ paddingLeft: '25px' }}>
                    {/* Timeline Line */}
                    {index < recentActivities.length - 1 && (
                      <div className="position-absolute" style={{ left: '6px', top: '24px', bottom: '0', width: '2px', backgroundColor: '#eef1f6' }} />
                    )}
                    {/* Timeline dot */}
                    <div className="position-absolute d-flex align-items-center justify-content-center bg-white border border-2 rounded-circle" style={{ left: '-5px', top: '3px', width: '24px', height: '24px', borderColor: '#1d78d3' }}>
                      <i className={`${iconClass}`} style={{ fontSize: '12px' }} />
                    </div>
                    <div>
                      <div className="d-flex align-items-center justify-content-between mb-1">
                        <span className="fw-semibold text-dark fs-6">{title}</span>
                        <span className="text-muted small">{formatDate(act.created_at)}</span>
                      </div>
                      <p className="text-muted mb-0 small">{description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
      
      <style>{`
        .hover-primary-text {
          transition: color 0.15s ease-in-out;
        }
        .hover-primary-text:hover {
          color: #1d78d3 !important;
        }
        .timeline-container {
          max-height: 400px;
          overflow-y: auto;
        }
      `}</style>
    </div>
  );
}
