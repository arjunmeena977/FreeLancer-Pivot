import { Link } from "react-router-dom";

export default function ProjectFeedCard({ project }) {
  const renderStars = (rating) => {
    if (rating === 0) {
      return (
        <div className="d-flex align-items-center gap-2">
          {[...Array(5)].map((_, i) => (
            <span key={i} className="star-icon">★</span>
          ))}
          <span className="text-muted fz14">{rating.toFixed(1)}</span>
        </div>
      );
    }
    
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    
    return (
      <div className="d-flex align-items-center gap-2">
        {[...Array(fullStars)].map((_, i) => (
          <span key={i} className="star-icon text-warning">★</span>
        ))}
        {hasHalfStar && <span className="star-icon text-warning">★</span>}
        {[...Array(5 - fullStars - (hasHalfStar ? 1 : 0))].map((_, i) => (
          <span key={i + fullStars} className="star-icon text-muted">★</span>
        ))}
        <span className="text-muted fz14">{rating.toFixed(1)}</span>
      </div>
    );
  };

  return (
    <div className="freelancer-style1 bdr1 hover-box-shadow row ms-0 align-items-lg-center mb-3">
      <div className="col-lg-8 ps-0">
        <div className="d-lg-flex pr15 pr0-lg">
          <div className="details w-100">
            <div className="d-flex align-items-start justify-content-between mb-2">
              <h5 className="title mb-0">{project.title}</h5>
              {project.featured && (
                <span className="badge bg-warning text-dark ms-2 px-2 py-1 fz12">
                  <i className="fas fa-star me-1"></i> FEATURED
                </span>
              )}
              {project.recruiter && (
                <span className="badge bg-info text-white ms-2 px-2 py-1 fz12">
                  <i className="fas fa-user-tie me-1"></i> RECRUITER
                </span>
              )}
            </div>
            
            <div className="d-flex flex-wrap align-items-center mb-3 gap-2">
              <p className="mb-0 fz14 list-inline-item">
                <i className="flaticon-dollar fz16 vam text-thm2 me-1" />
                {project.budgetLabel}
              </p>
              <p className="mb-0 fz14 list-inline-item">
                <i className="flaticon-30-days fz16 vam text-thm2 me-1 bdrl1 pl15" />
                {project.timePosted}
              </p>
              <p className="mb-0 fz14 list-inline-item">
                <i className="flaticon-contract fz16 vam text-thm2 me-1 bdrl1 pl15" />
                {project.bids} {project.bids === 1 ? 'Bid' : 'Bids'}
              </p>
            </div>

            <p className="text mt10 mb-3 line-clamp3">{project.description}</p>

            <div className="skill-tags d-flex flex-nowrap align-items-center justify-content-start gap-2 mb-3" style={{ overflowX: 'auto' }}>
              {project.skills.slice(0, 5).map((skill, i) => (
                <span key={i} className="tag" style={{ whiteSpace: 'nowrap' }}>
                  {skill}
                </span>
              ))}
              {project.skills.length > 5 && (
                <span className="text-muted fz14" style={{ whiteSpace: 'nowrap' }}>
                  +{project.skills.length - 5} more
                </span>
              )}
            </div>

            <div className="d-flex align-items-center gap-3">
              <div className="d-flex align-items-center">
                {project.client?.avatar ? (
                  <img
                    src={project.client.avatar}
                    alt={project.client?.name || 'Client'}
                    className="rounded-circle"
                    style={{ width: '32px', height: '32px', objectFit: 'cover' }}
                  />
                ) : (
                  <div 
                    className="rounded-circle bg-light d-flex align-items-center justify-content-center"
                    style={{ width: '32px', height: '32px' }}
                  >
                    <i className="fas fa-user text-muted"></i>
                  </div>
                )}
                <div className="ms-2">
                  <div className="d-flex align-items-center gap-2">
                    <span className="fz14 fw500">{project.client?.name || 'Anonymous'}</span>
                    {project.client?.verified && (
                      <i className="fas fa-check-circle text-success fz12" title="Verified Client"></i>
                    )}
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    {renderStars(project.client?.rating || 0)}
                    {(project.client?.reviews || 0) > 0 && (
                      <span className="text-muted fz12">
                        ({project.client.reviews} {project.client.reviews === 1 ? 'review' : 'reviews'})
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="vr" style={{ height: '40px' }}></div>
              <p className="mb-0 fz14">
                <i className="flaticon-place fz16 vam text-thm2 me-1" />
                {project.client?.location || 'Location not specified'}
              </p>
            </div>
          </div>
        </div>
      </div>
      
      <div className="col-lg-4 ps-0 ps-xl-3 pe-0">
        <div className="details">
          <div className="text-lg-end mb-3">
            <h4 className="mb-1">
              {project.budget?.type === 'fixed' 
                ? `$${project.budget?.min || project.budget_min || 0} - $${project.budget?.max || project.budget_max || 0}`
                : `$${project.budget?.min || project.budget_min || 0} - $${project.budget?.max || project.budget_max || 0}/hr`
              }
            </h4>
            <p className="text fz14 mb-0">
              {project.projectType}
            </p>
            {project.avgBid && (
              <p className="text-muted fz12 mb-0">
                Avg Bid: ${project.avgBid}
              </p>
            )}
          </div>
          <div className="d-grid">
            <Link
              to={`/project-single/${project.id}`}
              className="ud-btn btn-thm"
            >
              View Details
              <i className="fal fa-arrow-right-long ms-2" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
