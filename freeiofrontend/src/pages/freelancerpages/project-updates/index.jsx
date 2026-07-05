import React, { useState, useEffect } from 'react';
import FreelancerDashboardLayout from '@/components/dashboard/FreelancerDashboardLayout';
import { getActiveProjects, getDirectOffers, acceptOffer, rejectOffer } from '@/services/freelancerApi';
import { Bell, Clock, CheckCircle2, ChevronRight, Briefcase, FileCheck2, XCircle } from 'lucide-react';

export default function ProjectupdatesPage() {
  const [projects, setProjects] = useState([]);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [projectsRes, offersRes] = await Promise.all([
        getActiveProjects(),
        getDirectOffers()
      ]);
      if (projectsRes.success) {
        setProjects(projectsRes.data || []);
      }
      if (offersRes.success) {
        setOffers(offersRes.data || []);
      }
    } catch (err) {
      console.error("Failed to fetch project updates or offers:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAccept = async (projectId) => {
    setActionLoading(projectId);
    try {
      const res = await acceptOffer(projectId);
      if (res.success) {
        alert("Offer accepted successfully!");
        fetchData();
      } else {
        alert(res.error || "Failed to accept offer");
      }
    } catch (err) {
      alert(err.message || "Failed to accept offer");
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (projectId) => {
    if (!window.confirm("Are you sure you want to decline this project offer?")) return;
    setActionLoading(projectId);
    try {
      const res = await rejectOffer(projectId);
      if (res.success) {
        alert("Offer declined.");
        fetchData();
      } else {
        alert(res.error || "Failed to decline offer");
      }
    } catch (err) {
      alert(err.message || "Failed to decline offer");
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <FreelancerDashboardLayout>
      <div className="container py-5" style={{ minHeight: "80vh" }}>
        
        {/* Header */}
        <div className="mb-5">
          <h2 className="fw-bold mb-1 text-dark" style={{ letterSpacing: "-0.5px" }}>Project Progress &amp; Updates</h2>
          <p className="text-muted">Stay up to date with activity and state changes in your active contracts.</p>
        </div>

        {loading ? (
          <div className="d-flex justify-content-center align-items-center py-5">
            <div className="spinner-border text-primary" role="status"></div>
          </div>
        ) : projects.length === 0 && offers.length === 0 ? (
          <div className="text-center py-5 px-4 bg-white rounded-4 shadow-sm border border-light">
            <div className="d-inline-flex p-4 bg-primary bg-opacity-10 text-primary rounded-circle mb-4">
              <Bell size={40} />
            </div>
            <h4 className="fw-bold text-dark mb-2">No Active Updates</h4>
            <p className="text-muted mx-auto mb-0" style={{ maxWidth: "360px" }}>
              Active contracts and progress statuses will populate a timeline here when you are hired on a project.
            </p>
          </div>
        ) : (
          <div className="row g-4">
            {/* Timeline Column */}
            <div className="col-12 col-lg-8">
              {/* Direct Hire Offers Section */}
              {offers.length > 0 && (
                <div className="mb-4 bg-white rounded-4 p-4 shadow-sm border border-success" style={{ borderLeft: "6px solid #28a745" }}>
                  <h5 className="fw-bold text-dark mb-3 d-flex align-items-center gap-2">
                    <FileCheck2 className="text-success" />
                    <span>Direct Project Offers ({offers.length})</span>
                  </h5>
                  <p className="text-muted small mb-3">Clients have invited you directly to work on these projects. You can accept or decline them below.</p>
                  
                  <div className="d-flex flex-column gap-3">
                    {offers.map(offer => (
                      <div key={offer.project_id} className="p-3 bg-light rounded-3 border">
                        <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                          <div>
                            <h6 className="fw-bold text-dark mb-1">{offer.title}</h6>
                            <p className="text-muted small mb-1">Offered by: <strong>{offer.client_first_name} {offer.client_last_name}</strong> ({offer.client_name})</p>
                            <p className="text-muted small mb-2 line-clamp-2">{offer.description}</p>
                            <div className="d-flex gap-3 text-muted small">
                              <span>Budget: <strong>{offer.budget_type === 'fixed' ? `$${offer.fixed_budget}` : `$${offer.budget_min} - $${offer.budget_max}/hr`}</strong></span>
                              <span>Duration: <strong>{offer.project_duration || 'N/A'}</strong></span>
                            </div>
                          </div>
                          
                          <div className="d-flex gap-2">
                            <button
                              onClick={() => handleReject(offer.project_id)}
                              disabled={actionLoading !== null}
                              className="btn btn-outline-danger btn-sm d-flex align-items-center gap-1 py-1.5 px-3 rounded-pill"
                            >
                              <XCircle size={14} />
                              Decline
                            </button>
                            <button
                              onClick={() => handleAccept(offer.project_id)}
                              disabled={actionLoading !== null}
                              className="btn btn-success btn-sm d-flex align-items-center gap-1 py-1.5 px-3 text-white rounded-pill"
                              style={{ backgroundColor: "#28a745", borderColor: "#28a745" }}
                            >
                              {actionLoading === offer.project_id ? (
                                <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                              ) : (
                                <CheckCircle2 size={14} />
                              )}
                              Accept
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {projects.length > 0 ? (
                <div className="timeline-container bg-white rounded-4 p-4 p-md-5 shadow-sm border border-light">
                  <h5 className="fw-bold text-dark mb-4">Recent Activity</h5>
                  
                  <div className="timeline-items position-relative">
                    {projects.map((project, idx) => (
                      <div key={project.project_id} className="timeline-item d-flex gap-4 mb-4 position-relative">
                        {/* Badge / Node */}
                        <div className="timeline-node z-index-1">
                          <div className="p-2 bg-success text-white rounded-circle">
                            <CheckCircle2 size={16} />
                          </div>
                        </div>
                        
                        {/* Card details */}
                        <div className="flex-grow-1 p-3 bg-light rounded-3 transition-all hover-translate-x">
                          <div className="d-flex justify-content-between align-items-start mb-2">
                            <h6 className="fw-bold text-dark mb-0">{project.title}</h6>
                            <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-2.5 py-1 fw-semibold small" style={{ fontSize: "11px" }}>
                              Active Contract
                            </span>
                          </div>
                          <p className="text-muted small mb-2 line-clamp-2">{project.description}</p>
                          
                          <div className="d-flex align-items-center gap-2 text-muted" style={{ fontSize: "12px" }}>
                            <Clock size={12} />
                            <span>Hired on {project.hired_at ? new Date(project.hired_at).toLocaleDateString() : new Date(project.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="timeline-container bg-white rounded-4 p-4 p-md-5 shadow-sm border border-light text-center py-5">
                  <Briefcase size={36} className="text-muted mb-2 mx-auto" />
                  <h6 className="fw-bold text-dark mb-1">No Ongoing Contracts</h6>
                  <p className="text-muted small mb-0">Accept one of the direct offers above or submit bids to get started.</p>
                </div>
              )}
            </div>

            {/* Sidebar Active projects card */}
            <div className="col-12 col-lg-4">
              <div className="card border-0 shadow-sm rounded-4 p-4 bg-white border border-light position-sticky" style={{ top: "100px" }}>
                <h5 className="fw-bold text-dark mb-3 d-flex align-items-center gap-2">
                  <Briefcase size={18} className="text-primary" />
                  <span>Ongoing Work</span>
                </h5>
                <p className="text-muted small mb-4">You have {projects.length} ongoing contracts with active milestones.</p>
                
                <div className="d-flex flex-column gap-3">
                  {projects.slice(0, 3).map(p => (
                    <div key={p.project_id} className="d-flex justify-content-between align-items-center p-2.5 bg-light rounded-3">
                      <div className="line-clamp-1 fw-semibold text-dark" style={{ fontSize: "13px", maxWidth: "200px" }}>{p.title}</div>
                      <ChevronRight size={14} className="text-muted" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

      </div>

      <style>{`
        .timeline-items::before {
          content: "";
          position: absolute;
          left: 15px;
          top: 10px;
          bottom: 10px;
          width: 2px;
          background-color: #dee2e6;
          z-index: 0;
        }
        .timeline-node {
          position: relative;
          z-index: 2;
        }
        .hover-translate-x {
          transition: transform 0.15s ease-in-out;
        }
        .hover-translate-x:hover {
          transform: translateX(4px);
        }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .line-clamp-1 {
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </FreelancerDashboardLayout>
  );
}
