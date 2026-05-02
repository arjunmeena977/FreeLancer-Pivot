import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import ClientDashboardLayout from "@/components/dashboard/ClientDashboardLayout";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";
import ProjectReactionsModal from "@/components/modal/ProjectReactionsModal";
import { getMyProjects } from "@/services/clientApi";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://Freeio.com/api';

const getAuthToken = () => localStorage.getItem('access_token');

const createAuthHeaders = () => ({
  headers: {
    ...(getAuthToken() ? { Authorization: `Bearer ${getAuthToken()}` } : {}),
    'Content-Type': 'application/json'
  }
});

const metadata = {
  title: "Freeio - Client Projects",
};

export default function ClientProjects() {
  const [tab, setTab] = useState("active");
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [showReactionsModal, setShowReactionsModal] = useState(false);
  const [reactionCounts, setReactionCounts] = useState({});

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const data = await getMyProjects();
      setProjects(data);
      
      // Fetch reaction counts for all projects
      if (data.length > 0) {
        const counts = {};
        await Promise.all(
          data.map(async (project) => {
            try {
              const response = await axios.get(
                `${API_BASE_URL}/client/projects/${project.project_id}/reactions/counts`,
                createAuthHeaders()
              );
              counts[project.project_id] = response.data;
            } catch (error) {
              console.error(`Error fetching reactions for project ${project.project_id}:`, error);
              counts[project.project_id] = { likes: 0, dislikes: 0 };
            }
          })
        );
        setReactionCounts(counts);
      }
    } catch (error) {
      console.error("Error fetching projects:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewReactions = (projectId, e) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedProjectId(projectId);
    setShowReactionsModal(true);
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'open': return 'bg-success';
      case 'in_progress': return 'bg-primary';
      case 'completed': return 'bg-info';
      case 'cancelled': return 'bg-danger';
      case 'closed': return 'bg-secondary';
      case 'disputed': return 'bg-warning';
      default: return 'bg-secondary';
    }
  };

  const getStatusLabel = (status) => {
    const labels = {
      'open': 'Open',
      'in_progress': 'In Progress',
      'completed': 'Completed',
      'cancelled': 'Cancelled',
      'closed': 'Closed',
      'disputed': 'Disputed'
    };
    return labels[status] || status;
  };

  const filtered = projects.filter((p) => {
    if (tab === "all") return true;
    if (tab === "active") return p.status === 'open' || p.status === 'in_progress';
    if (tab === "completed") return p.status === 'completed';
    if (tab === "closed") return p.status === 'closed' || p.status === 'cancelled' || p.status === 'disputed';
    return true;
  });

  // Calculate counts for each tab
  const counts = {
    all: projects.length,
    active: projects.filter(p => p.status === 'open' || p.status === 'in_progress').length,
    completed: projects.filter(p => p.status === 'completed').length,
    closed: projects.filter(p => p.status === 'closed' || p.status === 'cancelled' || p.status === 'disputed').length,
  };

  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />

      <ClientDashboardLayout>
        {/* Use a Bootstrap container so content lines up with dashboard */}
        <div className="container-fluid">
          <div className="row">
            {/* Keep content column so it aligns well with sidebar in layout */}
            <div className="col-12">
              <div className="pt-4 pb-3">
                <h1 className="h3 mb-1">My Projects</h1>
                <p className="text-muted mb-3">Manage all your posted projects in one place.</p>

                {/* NAV TABS: give a white background & z-index so they don't overlap */}
                <div className="bg-white" style={{ position: "relative", zIndex: 2 }}>
                  <ul className="nav nav-tabs mb-3" role="tablist">
                    {[
                      { key: "all", label: "All" },
                      { key: "active", label: "Active" },
                      { key: "completed", label: "Completed" },
                      { key: "closed", label: "Closed / Cancelled" },
                    ].map((t) => (
                      <li className="nav-item" role="presentation" key={t.key}>
                        <button
                          type="button"
                          role="tab"
                          aria-selected={tab === t.key}
                          className={`nav-link ${tab === t.key ? "active" : ""}`}
                          onClick={() => setTab(t.key)}
                        >
                          {t.label} <span className="badge bg-secondary ms-1">{counts[t.key] || 0}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Projects */}
                <div className="mt-2">
                  {loading ? (
                    <div className="text-center py-5">
                      <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                      </div>
                    </div>
                  ) : filtered.length === 0 ? (
                    <div className="alert alert-light">No projects found.</div>
                  ) : (
                    <div className="row gy-4">
                      {filtered.map((project) => {
                        const counts = reactionCounts[project.project_id] || { likes: 0, dislikes: 0 };
                        const totalReactions = counts.likes + counts.dislikes;
                        
                        return (
                          <div className="col-12 col-md-6" key={project.project_id}>
                            <Link to={`/clientpages/project-single/${project.project_id}`} className="text-decoration-none">
                              <div className="card h-100 shadow-sm hover:shadow-lg transition-shadow">
                                <div className="card-body">
                                  <div className="d-flex justify-content-between align-items-start mb-2">
                                    <h5 className="card-title mb-0 flex-grow-1">{project.title}</h5>
                                    <span className={`badge ${getStatusBadgeClass(project.status)} ms-2`}>
                                      {getStatusLabel(project.status)}
                                    </span>
                                  </div>
                                  
                                  <p className="card-text text-muted mb-3">
                                    {project.description ? project.description.substring(0, 100) + '...' : 'No description'}
                                  </p>

                                  <div className="d-flex align-items-center gap-3 mb-2 flex-wrap">
                                    {/* Budget Display */}
                                    <div className="d-flex align-items-center">
                                      <i className="flaticon-dollar text-success me-1"></i>
                                      <span className="fw-bold">
                                        {project.budget_type === 'fixed' ? (
                                          `$${project.fixed_budget || 0}`
                                        ) : project.budget_type === 'hourly' ? (
                                          `$${project.budget_min || 0}/hr`
                                        ) : (
                                          `$${project.budget_min || 0} - $${project.budget_max || 0}`
                                        )}
                                      </span>
                                    </div>
                                    
                                    {/* Bid Count */}
                                    {parseInt(project.total_bids) > 0 && (
                                      <div className="d-flex align-items-center">
                                        <i className="flaticon-content text-primary me-1"></i>
                                        <span className="fw-bold">{project.total_bids} {parseInt(project.total_bids) === 1 ? 'Bid' : 'Bids'}</span>
                                      </div>
                                    )}
                                    
                                    {/* Reaction counts */}
                                    {totalReactions > 0 && (
                                      <button
                                        className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1 px-2 py-1"
                                        onClick={(e) => handleViewReactions(project.project_id, e)}
                                        title="View reactions"
                                      >
                                        <i className="fas fa-thumbs-up text-primary" style={{ fontSize: '12px' }} />
                                        <span className="fw-bold">{counts.likes}</span>
                                        <span className="mx-1">|</span>
                                        <i className="fas fa-thumbs-down text-danger" style={{ fontSize: '12px' }} />
                                        <span className="fw-bold">{counts.dislikes}</span>
                                      </button>
                                    )}
                                  </div>

                                  <div className="mt-3 pt-3 border-top">
                                    <div className="d-flex justify-content-between align-items-center">
                                      <small className="text-muted">
                                        <i className="flaticon-calendar me-1"></i>
                                        Posted: {new Date(project.created_at).toLocaleDateString('en-US', {
                                          month: 'short',
                                          day: 'numeric',
                                          year: 'numeric'
                                        })}
                                      </small>
                                      {project.deadline && (
                                        <small className="text-muted">
                                          <i className="flaticon-hourglass me-1"></i>
                                          Deadline: {new Date(project.deadline).toLocaleDateString('en-US', {
                                            month: 'short',
                                            day: 'numeric',
                                            year: 'numeric'
                                          })}
                                        </small>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </Link>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Reactions Modal */}
        <ProjectReactionsModal
          projectId={selectedProjectId}
          isOpen={showReactionsModal}
          onClose={() => setShowReactionsModal(false)}
        />
      </ClientDashboardLayout>
    </>
  );
}
