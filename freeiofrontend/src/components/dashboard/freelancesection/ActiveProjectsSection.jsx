import { useState, useEffect } from "react";
import { getActiveProjects, getProjectMilestones } from "@/services/freelancerApi";
import { Link } from "react-router-dom";

export default function ActiveProjectsSection() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [projectMilestones, setProjectMilestones] = useState({});

  useEffect(() => {
    fetchActiveProjects();
  }, []);

  const fetchActiveProjects = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getActiveProjects();
      setProjects(data);

      // Fetch milestones for each project
      data.forEach(async (project) => {
        try {
          const milestones = await getProjectMilestones(project.project_id);
          setProjectMilestones(prev => ({
            ...prev,
            [project.project_id]: milestones
          }));
        } catch (err) {
          console.error(`Error fetching milestones for project ${project.project_id}:`, err);
        }
      });
    } catch (err) {
      console.error("Error fetching active projects:", err);
      setError(err.message || "Failed to load active projects");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getStatusBadgeClass = (status) => {
    switch (status?.toLowerCase()) {
      case 'in_progress':
        return 'bg-warning text-dark';
      case 'completed':
        return 'bg-success text-white';
      case 'disputed':
        return 'bg-danger text-white';
      default:
        return 'bg-secondary text-white';
    }
  };

  const getStatusText = (status) => {
    switch (status?.toLowerCase()) {
      case 'in_progress':
        return 'In Progress';
      case 'completed':
        return 'Completed';
      case 'disputed':
        return 'Disputed';
      default:
        return status || 'Unknown';
    }
  };

  if (loading) {
    return (
      <div className="dashboard__content hover-bgc-color">
        <div className="row pb40">
          <div className="col-lg-12">
            <div className="dashboard_title_area">
              <h2>Active Projects</h2>
            </div>
          </div>
        </div>
        <div className="row">
          <div className="col-12 text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3 text-muted">Loading active projects...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard__content hover-bgc-color">
        <div className="row pb40">
          <div className="col-lg-12">
            <div className="dashboard_title_area">
              <h2>Active Projects</h2>
            </div>
          </div>
        </div>
        <div className="row">
          <div className="col-12">
            <div className="alert alert-danger" role="alert">
              <i className="fas fa-exclamation-circle me-2"></i>
              {error}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="dashboard__content hover-bgc-color">
        <div className="row pb40">
          <div className="col-lg-12">
            <div className="dashboard_title_area">
              <h2>Active Projects</h2>
            </div>
          </div>
        </div>
        <div className="row">
          <div className="col-12 text-center py-5">
            <i className="flaticon-briefcase text-muted" style={{ fontSize: '64px' }}></i>
            <h5 className="mt-3">No Active Projects</h5>
            <p className="text-muted">You don't have any active projects yet. Start bidding on projects to get hired!</p>
            <Link to="/freelancerpages/browse-projects" className="ud-btn btn-thm mt-3">
              Browse Projects
              <i className="fal fa-arrow-right-long ms-2"></i>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard__content hover-bgc-color">
      <div className="row pb40">
        <div className="col-lg-12">
          <div className="dashboard_title_area">
            <h2>Active Projects ({projects.length})</h2>
          </div>
        </div>
      </div>

      <div className="row">
        {projects.map((project) => (
          <div className="col-lg-6 mb-4" key={project.project_id}>
            <div className="card p-4 shadow-sm h-100">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div>
                  <h4 className="mb-2">{project.title}</h4>
                  <span className={`badge ${getStatusBadgeClass(project.status)} mb-2`}>
                    {getStatusText(project.status)}
                  </span>
                </div>
              </div>

              <div className="mb-3">
                <p className="text-muted mb-2">
                  <i className="flaticon-user me-2"></i>
                  <strong>Client:</strong> {project.client_name || 'N/A'}
                </p>
                {project.budget_type === 'fixed' && (
                  <p className="text-muted mb-2">
                    <i className="flaticon-dollar me-2"></i>
                    <strong>Budget:</strong> ${project.fixed_budget || 0}
                  </p>
                )}
                {project.budget_type === 'hourly' && (
                  <p className="text-muted mb-2">
                    <i className="flaticon-dollar me-2"></i>
                    <strong>Hourly:</strong> ${project.budget_min || 0} - ${project.budget_max || 0}/hr
                  </p>
                )}
                {project.deadline && (
                  <p className="text-muted mb-2">
                    <i className="flaticon-calendar me-2"></i>
                    <strong>Deadline:</strong> {formatDate(project.deadline)}
                  </p>
                )}
              </div>

              {projectMilestones[project.project_id] && projectMilestones[project.project_id].length > 0 && (
                <>
                  <h5 className="mt-3">Milestones</h5>
                  <ul className="list-unstyled ps-2">
                    {projectMilestones[project.project_id].map((milestone) => (
                      <li key={milestone.milestone_id} className="mb-2">
                        <i className={`fas fa-${milestone.status === 'completed' ? 'check-circle text-success' : milestone.status === 'in_progress' ? 'spinner text-warning' : 'circle text-muted'} me-2`}></i>
                        {milestone.title}
                        {milestone.amount && (
                          <span className="text-muted ms-2">(${milestone.amount})</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {project.skills_required && project.skills_required.length > 0 && (
                <>
                  <h6 className="mt-3 mb-2">Skills Required</h6>
                  <div className="d-flex flex-wrap gap-2">
                    {project.skills_required.slice(0, 5).map((skill, idx) => (
                      <span key={idx} className="badge bg-light text-dark">
                        {skill}
                      </span>
                    ))}
                    {project.skills_required.length > 5 && (
                      <span className="badge bg-light text-dark">
                        +{project.skills_required.length - 5} more
                      </span>
                    )}
                  </div>
                </>
              )}

              <div className="mt-3 pt-3 border-top">
                <Link
                  to={`/freelancerpages/project-single/${project.project_id}`}
                  className="ud-btn btn-thm w-100"
                >
                  View Project Details
                  <i className="fal fa-arrow-right-long ms-2"></i>
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
