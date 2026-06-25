import React, { useState, useEffect } from 'react';
import FreelancerDashboardLayout from '@/components/dashboard/FreelancerDashboardLayout';
import { getActiveProjects } from '@/services/freelancerApi';
import { Bell, Clock, CheckCircle2, ChevronRight, Briefcase } from 'lucide-react';

export default function ProjectupdatesPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActive = async () => {
      try {
        setLoading(true);
        const res = await getActiveProjects();
        if (res.success) {
          setProjects(res.data || []);
        }
      } catch (err) {
        console.error("Failed to fetch active projects for updates:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchActive();
  }, []);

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
        ) : projects.length === 0 ? (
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
