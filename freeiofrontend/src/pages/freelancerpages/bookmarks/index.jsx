import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import FreelancerDashboardLayout from '@/components/dashboard/FreelancerDashboardLayout';
import { getBookmarks, removeBookmark } from '@/services/freelancerToolsApi';
import { Briefcase, Trash2, Calendar, MapPin, DollarSign, ExternalLink } from 'lucide-react';

export default function BookmarksPage() {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchBookmarks = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getBookmarks();
      if (res.success) {
        setBookmarks(res.data || []);
      }
    } catch (err) {
      console.error("Failed to load bookmarks:", err);
      setError("Failed to load bookmarked projects. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookmarks();
  }, []);

  const handleRemove = async (projectId) => {
    if (!window.confirm("Are you sure you want to remove this bookmark?")) return;
    try {
      const res = await removeBookmark(projectId);
      if (res.success) {
        setBookmarks(prev => prev.filter(item => item.project_id !== projectId));
      }
    } catch (err) {
      console.error("Failed to remove bookmark:", err);
      alert("Failed to remove bookmark. Please try again.");
    }
  };

  return (
    <FreelancerDashboardLayout>
      <div className="container py-5" style={{ minHeight: "80vh" }}>
        {/* Page Header */}
        <div className="d-flex justify-content-between align-items-center mb-5 flex-wrap gap-3">
          <div>
            <h2 className="fw-bold mb-1 text-dark" style={{ letterSpacing: "-0.5px" }}>Bookmarked Projects</h2>
            <p className="text-muted mb-0">Keep track of the jobs you are interested in applying to later</p>
          </div>
          <span className="badge bg-primary px-3 py-2 rounded-pill fs-6 shadow-sm">
            {bookmarks.length} Saved {bookmarks.length === 1 ? 'Job' : 'Jobs'}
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
            <h4 className="fw-bold text-dark mb-2">No Bookmarked Jobs</h4>
            <p className="text-muted mx-auto mb-4" style={{ maxWidth: "420px" }}>
              Explore the project feed, find jobs that match your skillset, and bookmark them to keep them here.
            </p>
            <Link to="/freelancerpages/browse-projects" className="btn btn-primary px-4 py-2 fw-semibold rounded-3 shadow-sm transition-all hover-translate-y">
              Browse Projects
            </Link>
          </div>
        ) : (
          /* Bookmarks Grid */
          <div className="row g-4">
            {bookmarks.map((bookmark) => (
              <div key={bookmark.bookmark_id} className="col-12 col-md-6 col-lg-4">
                <div className="card h-100 border-0 shadow-sm rounded-4 position-relative overflow-hidden transition-all hover-card" style={{ border: "1px solid rgba(0,0,0,0.03)" }}>
                  <div className="card-body p-4 d-flex flex-column">
                    {/* Header */}
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <span className={`badge ${bookmark.budget_type === 'fixed' ? 'bg-success' : 'bg-info'} bg-opacity-10 text-${bookmark.budget_type === 'fixed' ? 'success' : 'info'} fw-semibold px-2.5 py-1.5 rounded-3`}>
                        {bookmark.budget_type === 'fixed' ? 'Fixed Price' : 'Hourly'}
                      </span>
                      <button 
                        onClick={() => handleRemove(bookmark.project_id)} 
                        className="btn btn-light btn-sm text-danger p-2 rounded-3 border-0 transition-all hover-bg-danger-soft"
                        title="Remove Bookmark"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    {/* Title */}
                    <h5 className="card-title fw-bold text-dark mb-2 line-clamp-2">
                      {bookmark.project_title}
                    </h5>

                    {/* Description */}
                    <p className="card-text text-muted line-clamp-3 mb-4" style={{ fontSize: "14px", lineHeight: "1.6" }}>
                      {bookmark.project_description}
                    </p>

                    {/* Details section */}
                    <div className="mt-auto pt-3 border-top border-light">
                      <div className="d-flex align-items-center gap-2 text-muted mb-2.5" style={{ fontSize: "13px" }}>
                        <DollarSign size={15} className="text-primary" />
                        <span className="fw-semibold text-dark">
                          ${Number(bookmark.budget_min).toLocaleString()} - ${Number(bookmark.budget_max).toLocaleString()}
                        </span>
                      </div>
                      
                      <div className="d-flex align-items-center gap-2 text-muted mb-3" style={{ fontSize: "13px" }}>
                        <Calendar size={15} />
                        <span>Saved on {new Date(bookmark.created_at).toLocaleDateString()}</span>
                      </div>

                      {/* Action Button */}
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
      </div>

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
    </FreelancerDashboardLayout>
  );
}
