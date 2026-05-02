import { useState, useEffect } from "react";
import { getBids, getBidStats, debugUserInfo } from "@/services/freelancerApi";

export default function BidsStatsSection() {
  const [selectedTab, setSelectedTab] = useState("active");
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const tabs = [
    { key: "active", label: "Active Bids" },
    { key: "wonlost", label: "Won / Lost" },
    { key: "history", label: "Bid History" },
  ];

  useEffect(() => {
    fetchBids();
  }, [selectedTab]);

  const fetchBids = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('[BidsStatsSection] Fetching bids for tab:', selectedTab);
      
      let fetchedBids = [];
      
      if (selectedTab === "active") {
        // Fetch pending bids
        console.log('[BidsStatsSection] Fetching pending bids...');
        fetchedBids = await getBids("pending");
      } else if (selectedTab === "wonlost") {
        // Fetch accepted and rejected bids
        console.log('[BidsStatsSection] Fetching accepted and rejected bids...');
        const accepted = await getBids("accepted");
        const rejected = await getBids("rejected");
        fetchedBids = [...accepted, ...rejected];
      } else {
        // Fetch all bids for history
        console.log('[BidsStatsSection] Fetching all bids...');
        fetchedBids = await getBids();
      }
      
      console.log('[BidsStatsSection] Received bids:', fetchedBids.length);
      console.log('[BidsStatsSection] Bids data:', fetchedBids);
      
      setBids(fetchedBids);
    } catch (err) {
      console.error("Error fetching bids:", err);
      console.error("Error details:", err.response?.data || err.message);
      setError(err.response?.data?.error || err.message || "Failed to load bids");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const formatCurrency = (amount) => {
    if (!amount) return "N/A";
    return `$${parseFloat(amount).toFixed(2)}`;
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      pending: { className: "badge bg-warning text-dark", label: "Pending" },
      accepted: { className: "badge bg-success", label: "Won" },
      rejected: { className: "badge bg-danger", label: "Lost" },
      withdrawn: { className: "badge bg-secondary", label: "Withdrawn" }
    };
    
    const statusInfo = statusMap[status] || { className: "badge bg-secondary", label: status };
    return <span className={statusInfo.className}>{statusInfo.label}</span>;
  };

  const handleDebugUserInfo = async () => {
    try {
      const userInfo = await debugUserInfo();
      console.log('=== USER INFO FROM JWT ===', userInfo);
      alert(`User ID: ${userInfo.userId}\nName: ${userInfo.userName}\nEmail: ${userInfo.userEmail}\nType: ${userInfo.userType}\n\nCheck console for full details`);
    } catch (err) {
      console.error('Error fetching user info:', err);
      alert('Error: ' + (err.response?.data?.error || err.message));
    }
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      );
    }

    if (bids.length === 0) {
      return (
        <div className="text-center py-5">
          <p className="text-muted">No bids found</p>
        </div>
      );
    }

    switch (selectedTab) {
      case "active":
        return (
          <div className="table-responsive">
            <table className="table table-striped">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>My Bid</th>
                  <th>Status</th>
                  <th>Project Deadline</th>
                  <th>Bid Submitted</th>
                </tr>
              </thead>
              <tbody>
                {bids.map((bid) => (
                  <tr key={bid.bid_id}>
                    <td>
                      <strong>{bid.project_title || "N/A"}</strong>
                      <br />
                      <small className="text-muted">{bid.client_name || "Unknown Client"}</small>
                    </td>
                    <td>{formatCurrency(bid.amount)}</td>
                    <td>{getStatusBadge(bid.status)}</td>
                    <td>{formatDate(bid.project_deadline)}</td>
                    <td>{formatDate(bid.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case "wonlost":
        return (
          <div className="table-responsive">
            <table className="table table-bordered">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>My Bid</th>
                  <th>Outcome</th>
                  <th>Project Deadline</th>
                  <th>Bid Submitted</th>
                </tr>
              </thead>
              <tbody>
                {bids.map((bid) => (
                  <tr key={bid.bid_id}>
                    <td>
                      <strong>{bid.project_title || "N/A"}</strong>
                      <br />
                      <small className="text-muted">{bid.client_name || "Unknown Client"}</small>
                    </td>
                    <td>{formatCurrency(bid.amount)}</td>
                    <td>{getStatusBadge(bid.status)}</td>
                    <td>{formatDate(bid.project_deadline)}</td>
                    <td>{formatDate(bid.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case "history":
        return (
          <div className="table-responsive">
            <table className="table table-hover">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>My Bid</th>
                  <th>Status</th>
                  <th>Project Deadline</th>
                  <th>Bid Submitted</th>
                </tr>
              </thead>
              <tbody>
                {bids.map((bid) => (
                  <tr key={bid.bid_id}>
                    <td>
                      <strong>{bid.project_title || "N/A"}</strong>
                      <br />
                      <small className="text-muted">{bid.client_name || "Unknown Client"}</small>
                    </td>
                    <td>{formatCurrency(bid.amount)}</td>
                    <td>{getStatusBadge(bid.status)}</td>
                    <td>{formatDate(bid.project_deadline)}</td>
                    <td>{formatDate(bid.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="dashboard__content hover-bgc-color">
      <div className="row pb40">
        <div className="col-lg-12">
          <div className="dashboard_title_area">
            <h2>My Bids</h2>
            <p className="text-muted">View and manage all your project bids</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs mb20 d-flex gap-3 align-items-center">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            className={`btn ${selectedTab === tab.key ? "btn-primary" : "btn-outline-primary"}`}
            onClick={() => setSelectedTab(tab.key)}
            style={selectedTab === tab.key ? { backgroundColor: '#1d78d3', borderColor: '#1d78d3' } : {}}
          >
            {tab.label}
          </button>
        ))}
        
        <button
          className="btn btn-sm btn-secondary ms-auto"
          onClick={handleDebugUserInfo}
          title="Debug: Check User Info"
        >
          🔍 Debug User ID
        </button>
      </div>

      {/* Dynamic content */}
      <div>{renderContent()}</div>
    </div>
  );
}
