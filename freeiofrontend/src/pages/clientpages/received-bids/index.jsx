import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import ClientDashboardLayout from "@/components/dashboard/ClientDashboardLayout";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";
import { createConversation } from "@/services/messageApi";
import { getReceivedBids, updateBidStatus } from "@/services/clientApi";

const metadata = {
  title: "Freeio - Received Bids",
};

export default function ReceivedBids() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialProjectId = useMemo(
    () => searchParams.get("projectId") || "",
    [searchParams]
  );

  const [projectId, setProjectId] = useState(initialProjectId);
  const [actionError, setActionError] = useState(null);
  const [actionSuccess, setActionSuccess] = useState(null);
  const [creatingConversationFor, setCreatingConversationFor] = useState(null);
  const [updatingBidId, setUpdatingBidId] = useState(null);
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedBids, setExpandedBids] = useState({});

  // Fetch bids from API
  useEffect(() => {
    const fetchBids = async () => {
      try {
        setLoading(true);
        setActionError(null);
        const data = await getReceivedBids(null, projectId || null);
        setBids(data || []);
      } catch (error) {
        console.error("Failed to fetch bids:", error);
        setActionError(error?.response?.data?.error || error?.message || "Failed to load bids");
        setBids([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBids();
  }, [projectId]);

  const toggleExpand = (bidId) => {
    setExpandedBids((prev) => ({
      ...prev,
      [bidId]: !prev[bidId],
    }));
  };

  const handleStatusUpdate = async (bidId, status, actionName) => {
    setActionError(null);
    setActionSuccess(null);
    
    try {
      setUpdatingBidId(bidId);
      const response = await updateBidStatus(bidId, status);
      
      // Update local state
      setBids((prev) =>
        prev.map((b) => (b.bid_id === bidId ? { ...b, status } : b))
      );
      
      setActionSuccess(response.message || `Bid ${actionName} successfully`);
      
      // Clear success message after 3 seconds
      setTimeout(() => setActionSuccess(null), 3000);
    } catch (error) {
      console.error(`Failed to ${actionName} bid:`, error);
      setActionError(
        error?.response?.data?.error ||
        error?.message ||
        `Failed to ${actionName} bid`
      );
    } finally {
      setUpdatingBidId(null);
    }
  };

  const handleShortlist = (bidId) => handleStatusUpdate(bidId, "shortlisted", "shortlist");
  const handleAccept = (bidId) => handleStatusUpdate(bidId, "accepted", "accept");
  const handleReject = (bidId) => handleStatusUpdate(bidId, "rejected", "reject");

  const handleMessage = async (bid) => {
    setActionError(null);

    const recipientId = bid?.freelancer_id;
    const pid = bid?.project_id || projectId;

    if (!pid) {
      setActionError(
        "Project ID is required to start a secure 1:1 conversation. Open this page with ?projectId=... or enter it above."
      );
      return;
    }

    if (!recipientId) {
      setActionError(
        "Freelancer recipient ID missing for this bid."
      );
      return;
    }

    try {
      setCreatingConversationFor(bid.bid_id);
      const response = await createConversation(pid, recipientId);
      if (response?.success && response?.data?.conversation_id) {
        navigate(`/clientpages/messages?conversationId=${response.data.conversation_id}`);
        return;
      }

      setActionError(response?.message || "Failed to start conversation");
    } catch (err) {
      console.error("Failed to create conversation:", err);
      setActionError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          err?.message ||
          "Failed to start conversation"
      );
    } finally {
      setCreatingConversationFor(null);
    }
  };

  const statusBadge = (status) => {
    switch (status) {
      case "shortlisted":
        return <span className="badge bg-warning text-dark">Shortlisted</span>;
      case "accepted":
        return <span className="badge bg-success">Accepted</span>;
      case "rejected":
        return <span className="badge bg-danger">Rejected</span>;
      default:
        return <span className="badge bg-secondary">Pending</span>;
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount || 0);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // Group bids by project (bids already ranked by backend)
  const bidsByProject = useMemo(() => {
    const grouped = {};
    bids.forEach((bid) => {
      const projectId = bid.project_id;
      if (!grouped[projectId]) {
        grouped[projectId] = {
          project_title: bid.project_title,
          project_id: projectId,
          bids: [],
        };
      }
      grouped[projectId].bids.push(bid);
    });
    // Sort each group by rank_score descending (backend already sorted, but ensure frontend order)
    for (const g of Object.values(grouped)) {
      g.bids.sort((a, b) => (b.rank_score ?? 0) - (a.rank_score ?? 0));
    }
    return Object.values(grouped);
  }, [bids]);

  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />

      <ClientDashboardLayout>
        <div className="container-fluid py-4">
          <div className="row">
            <div className="col-12">
              <h1 className="h3 mb-1">Received Bids</h1>
              <p className="text-muted mb-3">Review proposals and shortlist candidates for your projects.</p>

              {actionError && (
                <div className="alert alert-danger alert-dismissible fade show" role="alert">
                  {actionError}
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setActionError(null)}
                    aria-label="Close"
                  ></button>
                </div>
              )}

              {actionSuccess && (
                <div className="alert alert-success alert-dismissible fade show" role="alert">
                  {actionSuccess}
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setActionSuccess(null)}
                    aria-label="Close"
                  ></button>
                </div>
              )}

              {/* Summary */}
              {!loading && bids.length > 0 && (
                <div className="mb-3 d-flex gap-3 flex-wrap">
                  <div className="p-2 bg-light rounded">
                    <strong>{bids.length}</strong> total bids
                  </div>
                  <div className="p-2 bg-light rounded">
                    <strong>{bids.filter((b) => b.status === "shortlisted").length}</strong> shortlisted
                  </div>
                  <div className="p-2 bg-light rounded">
                    <strong>{bids.filter((b) => b.status === "accepted").length}</strong> accepted
                  </div>
                  <div className="p-2 bg-light rounded">
                    <strong>{bids.filter((b) => b.status === "pending").length}</strong> pending
                  </div>
                </div>
              )}

              {/* Loading State */}
              {loading && (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                  <p className="mt-2 text-muted">Loading bids...</p>
                </div>
              )}

              {/* No Bids */}
              {!loading && bids.length === 0 && (
                <div className="alert alert-light mt-3">
                  <i className="flaticon-notification me-2"></i>
                  You have not received any bids yet. Once freelancers submit proposals for your projects, they will appear here.
                </div>
              )}

              {/* Bids grouped by project */}
              {!loading && bidsByProject.map((projectGroup) => (
                <div key={projectGroup.project_id} className="mb-4">
                  <div className="card mb-2">
                    <div className="card-body bg-light">
                      <h5 className="mb-0">
                        <i className="flaticon-content me-2"></i>
                        {projectGroup.project_title}
                      </h5>
                      <small className="text-muted">
                        {projectGroup.bids.length} {projectGroup.bids.length === 1 ? 'bid' : 'bids'} received
                      </small>
                    </div>
                  </div>

                  {/* Bids list for this project */}
                  <div className="row gy-3">
                    {projectGroup.bids.map((bid) => (
                      <div className="col-12" key={bid.bid_id}>
                        <div className="card shadow-sm" style={bid.rank_position === 1 ? { border: '2px solid #28a745' } : undefined}>
                          <div className="card-body">
                            {/* Ranking bar */}
                            {bid.rank_score != null && (
                              <div className="d-flex align-items-center gap-2 mb-2 flex-wrap">
                                <span className={`badge ${bid.rank_position === 1 ? 'bg-success' : bid.rank_position <= 3 ? 'bg-primary' : 'bg-secondary'}`}>
                                  #{bid.rank_position} Ranked
                                </span>
                                <span className="badge bg-light text-dark border" title="Ranking score out of 100">
                                  Score: {bid.rank_score}/100
                                </span>
                                {bid.is_verified && (
                                  <span className="badge bg-info text-white" title="Identity verified">
                                    ✓ Verified
                                  </span>
                                )}
                                {bid.plan_type && bid.plan_type !== 'free' && (
                                  <span className="badge bg-warning text-dark text-capitalize" title={`${bid.plan_name || bid.plan_type} membership`}>
                                    ★ {bid.plan_name || bid.plan_type}
                                  </span>
                                )}
                                {Number(bid.matched_skill_count) > 0 && (
                                  <span className="badge bg-light text-dark border" title="Skills matching project requirements">
                                    {bid.matched_skill_count} skill{Number(bid.matched_skill_count) > 1 ? 's' : ''} matched
                                  </span>
                                )}
                              </div>
                            )}

                            <div className="d-flex align-items-start">
                              <img
                                src={
                                  bid.profile_picture ||
                                  `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                    bid.freelancer_name || "User"
                                  )}&size=64&background=1d78d3&color=fff`
                                }
                                alt={bid.freelancer_name}
                                className="rounded-circle me-3"
                                width="64"
                                height="64"
                                style={{ objectFit: "cover" }}
                              />

                              <div className="flex-grow-1">
                                <div className="d-flex justify-content-between align-items-start">
                                  <div>
                                    <h5 className="mb-0">
                                      <Link
                                        to={`/freelancers/${bid.freelancer_id}`}
                                        className="text-decoration-none"
                                      >
                                        {bid.freelancer_name || "Unknown Freelancer"}
                                      </Link>
                                    </h5>
                                    <small className="text-muted">{bid.freelancer_title || "Freelancer"}</small>
                                    {bid.rating > 0 && (
                                      <div className="mt-1">
                                        <span className="text-warning">
                                          {"★".repeat(Math.round(bid.rating))}
                                        </span>
                                        <small className="text-muted ms-1">
                                          ({parseFloat(bid.rating).toFixed(1)}) • {bid.review_count} reviews
                                        </small>
                                      </div>
                                    )}
                                    <div className="mt-2">
                                      <small className="text-muted me-3">
                                        <i className="flaticon-calendar me-1"></i>
                                        Submitted: {formatDate(bid.created_at)}
                                      </small>
                                      {bid.delivery_time && (
                                        <small className="text-muted">
                                          <i className="flaticon-hour me-1"></i>
                                          Delivery: {bid.delivery_time} days
                                        </small>
                                      )}
                                    </div>
                                  </div>

                                  <div className="text-end">
                                    <div className="mb-2">
                                      <strong className="h5">
                                        {formatCurrency(bid.amount)}
                                      </strong>
                                    </div>
                                    <div>{statusBadge(bid.status)}</div>
                                  </div>
                                </div>

                                {/* Proposal collapse */}
                                <div className="mt-3">
                                  {expandedBids[bid.bid_id] && (
                                    <>
                                      <div className="border rounded p-3 bg-white mb-2">
                                        <h6 className="fw-bold mb-2">Cover Letter:</h6>
                                        <p className="mb-0" style={{ whiteSpace: 'pre-wrap' }}>
                                          {bid.cover_letter || "No cover letter provided."}
                                        </p>
                                      </div>
                                      <div className="border rounded p-3 bg-white mb-2">
                                        <h6 className="fw-bold mb-2">Description:</h6>
                                        <p className="mb-0" style={{ whiteSpace: 'pre-wrap' }}>
                                          {bid.proposal || "No description provided."}
                                        </p>
                                      </div>
                                    </>
                                  )}

                                  <div className="mt-2 d-flex gap-2 flex-wrap">
                                    <button
                                      type="button"
                                      className="btn btn-outline-primary btn-sm"
                                      onClick={() => toggleExpand(bid.bid_id)}
                                      aria-expanded={expandedBids[bid.bid_id]}
                                    >
                                      {expandedBids[bid.bid_id] ? "Hide Proposal" : "View Proposal"}
                                    </button>

                                    <button
                                      type="button"
                                      className="btn btn-warning btn-sm"
                                      onClick={() => handleShortlist(bid.bid_id)}
                                      disabled={
                                        bid.status === "accepted" ||
                                        bid.status === "rejected" ||
                                        updatingBidId === bid.bid_id
                                      }
                                    >
                                      {updatingBidId === bid.bid_id ? "Updating..." : "Shortlist"}
                                    </button>

                                    <button
                                      type="button"
                                      className="btn btn-success btn-sm"
                                      onClick={() => handleAccept(bid.bid_id)}
                                      disabled={bid.status === "accepted" || updatingBidId === bid.bid_id}
                                    >
                                      {updatingBidId === bid.bid_id ? "Updating..." : "Accept"}
                                    </button>

                                    <button
                                      type="button"
                                      className="btn btn-danger btn-sm"
                                      onClick={() => handleReject(bid.bid_id)}
                                      disabled={bid.status === "rejected" || updatingBidId === bid.bid_id}
                                    >
                                      {updatingBidId === bid.bid_id ? "Updating..." : "Reject"}
                                    </button>

                                    <button
                                      type="button"
                                      className="btn btn-outline-secondary btn-sm ms-auto"
                                      onClick={() => handleMessage(bid)}
                                      disabled={creatingConversationFor === bid.bid_id}
                                    >
                                      {creatingConversationFor === bid.bid_id ? "Opening…" : "Message"}
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </ClientDashboardLayout>
    </>
  );
}
