import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import FreelancerDashboardLayout from "@/components/dashboard/FreelancerDashboardLayout";
import ClientDashboardLayout from "@/components/dashboard/ClientDashboardLayout";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { getBookmarks, removeBookmark } from "@/services/freelancerToolsApi";
import { Heart, Briefcase, Trash2, Calendar, DollarSign, ExternalLink, Users } from "lucide-react";

export default function FavoritesPage() {
  const { user } = useAuth();
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const isClient = user?.user_type === "client";
  const isFreelancer = user?.user_type === "freelancer";

  const fetchBookmarks = async () => {
    if (!isFreelancer) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const res = await getBookmarks();
      if (res.success) {
        setBookmarks(res.data || []);
      }
    } catch (err) {
      console.error("Failed to load bookmarks:", err);
      setError("Failed to load saved projects. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookmarks();
  }, [user]);

  const handleRemove = async (projectId) => {
    if (!window.confirm("Are you sure you want to remove this project from your favorites?")) return;
    try {
      const res = await removeBookmark(projectId);
      if (res.success) {
        setBookmarks((prev) => prev.filter((item) => item.project_id !== projectId));
      }
    } catch (err) {
      console.error("Failed to remove bookmark:", err);
      alert("Failed to remove bookmark. Please try again.");
    }
  };

  const freelancerContent = (
    <div className="container py-5" style={{ minHeight: "80vh" }}>
      {/* Page Header */}
      <div className="d-flex justify-content-between align-items-center mb-5 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold mb-1 text-dark" style={{ letterSpacing: "-0.5px" }}>Favorite Projects</h2>
          <p className="text-muted mb-0">Keep track of the jobs you are interested in applying to later</p>
        </div>
        <span className="badge bg-primary px-3 py-2 rounded-pill fs-6 shadow-sm">
          {bookmarks.length} Saved {bookmarks.length === 1 ? "Job" : "Jobs"}
        </span>
      </div>

      {error && (
        <div className="alert alert-danger shadow-sm border-0 rounded-3 p-3 mb-4" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="d-flex justify-content-center align-items-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : bookmarks.length === 0 ? (
        /* Empty State */
        <div className="text-center py-5 px-4 bg-white rounded-4 shadow-sm border border-light">
          <div className="d-inline-flex p-4 bg-primary bg-opacity-10 text-primary rounded-circle mb-4">
            <Briefcase size={40} />
          </div>
          <h4 className="fw-bold text-dark mb-2">No Saved Jobs</h4>
          <p className="text-muted mx-auto mb-4" style={{ maxWidth: "420px" }}>
            Explore the project feed, find jobs that match your skillset, and bookmark them to keep them here.
          </p>
          <Link
            to="/freelancerpages/browse-projects"
            className="btn btn-primary px-4 py-2 fw-semibold rounded-3 shadow-sm transition-all hover-translate-y"
          >
            Browse Projects
          </Link>
        </div>
      ) : (
        /* Bookmarks Grid */
        <div className="row g-4">
          {bookmarks.map((bookmark) => (
            <div key={bookmark.bookmark_id} className="col-12 col-md-6 col-lg-4">
              <div
                className="card h-100 border-0 shadow-sm rounded-4 position-relative overflow-hidden transition-all hover-card bg-white"
                style={{ border: "1px solid rgba(0,0,0,0.03)" }}
              >
                <div className="card-body p-4 d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <span
                      className={`badge ${
                        bookmark.budget_type === "fixed" ? "bg-success" : "bg-info"
                      } bg-opacity-10 text-${
                        bookmark.budget_type === "fixed" ? "success" : "info"
                      } fw-semibold px-2.5 py-1.5 rounded-3`}
                    >
                      {bookmark.budget_type === "fixed" ? "Fixed Price" : "Hourly"}
                    </span>
                    <button
                      onClick={() => handleRemove(bookmark.project_id)}
                      className="btn btn-light btn-sm text-danger p-2 rounded-3 border-0 transition-all hover-bg-danger-soft"
                      title="Remove Favorite"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <h5 className="card-title fw-bold text-dark mb-2 line-clamp-2">
                    {bookmark.project_title}
                  </h5>

                  <p
                    className="card-text text-muted line-clamp-3 mb-4"
                    style={{ fontSize: "14px", lineHeight: "1.6" }}
                  >
                    {bookmark.project_description}
                  </p>

                  <div className="mt-auto pt-3 border-top border-light">
                    <div
                      className="d-flex align-items-center gap-2 text-muted mb-2.5"
                      style={{ fontSize: "13px" }}
                    >
                      <DollarSign size={15} className="text-primary" />
                      <span className="fw-semibold text-dark">
                        ${Number(bookmark.budget_min).toLocaleString()} - $
                        {Number(bookmark.budget_max).toLocaleString()}
                      </span>
                    </div>

                    <div
                      className="d-flex align-items-center gap-2 text-muted mb-3"
                      style={{ fontSize: "13px" }}
                    >
                      <Calendar size={15} />
                      <span>Saved on {new Date(bookmark.created_at).toLocaleDateString()}</span>
                    </div>

                    <Link
                      to={`/freelancerpages/project-single/${bookmark.project_id}`}
                      className="btn btn-outline-primary w-100 py-2.5 rounded-3 fw-semibold d-flex align-items-center justify-content-center gap-2 transition-all"
                      style={{ fontSize: "14px" }}
                    >
                      <span>View Job Details</span>
                      <ExternalLink size={14} />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <style>{`
        .hover-card {
          transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.25s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .hover-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 12px 24px rgba(0, 0, 0, 0.08) !important;
        }
        .hover-bg-danger-soft:hover {
          background-color: rgba(220, 53, 69, 0.1) !important;
        }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .line-clamp-3 {
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </div>
  );

  const clientContent = (
    <div className="container py-5" style={{ minHeight: "80vh" }}>
      {/* Page Header */}
      <div className="d-flex justify-content-between align-items-center mb-5 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold mb-1 text-dark" style={{ letterSpacing: "-0.5px" }}>Favorite Freelancers</h2>
          <p className="text-muted mb-0">Manage freelancers you've saved for future collaborations</p>
        </div>
      </div>

      {/* Empty State */}
      <div className="text-center py-5 px-4 bg-white rounded-4 shadow-sm border border-light">
        <div className="d-inline-flex p-4 bg-primary bg-opacity-10 text-primary rounded-circle mb-4">
          <Users size={40} />
        </div>
        <h4 className="fw-bold text-dark mb-2">No Saved Freelancers</h4>
        <p className="text-muted mx-auto mb-4" style={{ maxWidth: "420px" }}>
          Browse our freelancer directory, view profiles, and save candidates you'd like to collaborate with later.
        </p>
        <Link
          to="/clientpages/browse-freelancers"
          className="btn btn-primary px-4 py-2 fw-semibold rounded-3 shadow-sm transition-all hover-translate-y"
        >
          Browse Freelancers
        </Link>
      </div>
    </div>
  );

  if (isClient) {
    return <ClientDashboardLayout>{clientContent}</ClientDashboardLayout>;
  }

  if (isFreelancer) {
    return <FreelancerDashboardLayout>{freelancerContent}</FreelancerDashboardLayout>;
  }

  return <DashboardLayout>{freelancerContent}</DashboardLayout>;
}
