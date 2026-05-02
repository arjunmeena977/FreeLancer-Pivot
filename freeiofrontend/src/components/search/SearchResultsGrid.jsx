import { useNavigate } from "react-router-dom";
import { Star, MapPin, Briefcase, Clock, DollarSign } from "lucide-react";
import "./SearchResultsGrid.css";

export default function SearchResultsGrid({ results, activeTab }) {
  const navigate = useNavigate();
  const renderFreelancerCard = (freelancer, index) => (
    <div key={`freelancer-${index}`} className="result-card freelancer-card">
      <div className="card-header">
        {freelancer.profileImage && (
          <img src={freelancer.profileImage} alt={freelancer.firstName} className="profile-image" />
        )}
        <div className="card-title-section">
          <h3>{freelancer.firstName} {freelancer.lastName}</h3>
          <p className="job-title">{freelancer.title}</p>
        </div>
      </div>

      <p className="description">{freelancer.briefDescription}</p>

      <div className="card-stats">
        <div className="stat">
          <Star size={16} />
          <span>{freelancer.rating || 0} ({freelancer.ratingsCount || 0} reviews)</span>
        </div>
        <div className="stat">
          <MapPin size={16} />
          <span>{freelancer.location}</span>
        </div>
      </div>

      {freelancer.skills && freelancer.skills.length > 0 && (
        <div className="skills-tags">
          {freelancer.skills.slice(0, 3).map((skill, i) => (
            <span key={i} className="skill-tag">{skill}</span>
          ))}
          {freelancer.skills.length > 3 && (
            <span className="skill-tag more">+{freelancer.skills.length - 3}</span>
          )}
        </div>
      )}

      <div className="card-footer">
        <div className="hourly-rate">
          <DollarSign size={16} />
          <span>${freelancer.hourlyRate}/hr</span>
        </div>
        <button className="view-btn" onClick={() => navigate(`/freelancer-single/${freelancer.id}`)}>View Profile</button>
      </div>
    </div>
  );

  const renderProjectCard = (project, index) => (
    <div key={`project-${index}`} className="result-card project-card">
      <div className="project-badge">{project.category}</div>

      <h3>{project.title}</h3>
      <p className="description">
        {project.description?.length > 150
          ? project.description.substring(0, 150) + "..."
          : project.description}
      </p>

      <div className="card-stats">
        <div className="stat">
          <Briefcase size={16} />
          <span>{project.status}</span>
        </div>
        <div className="stat">
          <MapPin size={16} />
          <span>{project.location || "Remote"}</span>
        </div>
        {project.totalBids > 0 && (
          <div className="stat">
            <span>{project.totalBids} bid{project.totalBids !== 1 ? "s" : ""}</span>
          </div>
        )}
      </div>

      {project.skills && project.skills.length > 0 && (
        <div className="skills-tags">
          {project.skills.slice(0, 4).map((skill, i) => (
            <span key={i} className="skill-tag">{skill}</span>
          ))}
          {project.skills.length > 4 && (
            <span className="skill-tag more">+{project.skills.length - 4}</span>
          )}
        </div>
      )}

      <div className="card-footer">
        <div className="budget">
          <DollarSign size={16} />
          <span>
            {project.budgetType === "range" && project.budgetMin && project.budgetMax
              ? `$${project.budgetMin} - $${project.budgetMax}`
              : `$${project.budget}`}
          </span>
        </div>
        <button className="view-btn" onClick={() => navigate(`/project-single/${project.id}`)}>View Project</button>
      </div>
    </div>
  );

  const renderServiceCard = (service, index) => (
    <div key={`service-${index}`} className="result-card service-card">
      {service.image && (
        <img src={service.image} alt={service.title} className="service-image" />
      )}

      <div className="card-body">
        <span className="category-badge">{service.category}</span>
        <h3>{service.title}</h3>
        <p className="description">{service.description}</p>

        <div className="card-stats">
          <div className="stat">
            <Star size={16} />
            <span>{service.rating || 0} ({service.ratingsCount || 0})</span>
          </div>
          <div className="stat">
            <Clock size={16} />
            <span>Fast delivery</span>
          </div>
        </div>
      </div>

      <div className="card-footer">
        <div className="price">
          <span className="price-value">${service.price}</span>
        </div>
        <button className="view-btn">View Service</button>
      </div>
    </div>
  );

  return (
    <div className="search-results-grid">
      {activeTab === "all" ? (
        <>
          {results.freelancers && results.freelancers.length > 0 && (
            <div className="result-section">
              <h4 className="section-title">Freelancers</h4>
              <div className="results-list">
                {results.freelancers.map((freelancer, i) => renderFreelancerCard(freelancer, i))}
              </div>
            </div>
          )}

          {results.projects && results.projects.length > 0 && (
            <div className="result-section">
              <h4 className="section-title">Projects</h4>
              <div className="results-list">
                {results.projects.map((project, i) => renderProjectCard(project, i))}
              </div>
            </div>
          )}

          {results.services && results.services.length > 0 && (
            <div className="result-section">
              <h4 className="section-title">Services</h4>
              <div className="results-list">
                {results.services.map((service, i) => renderServiceCard(service, i))}
              </div>
            </div>
          )}
        </>
      ) : activeTab === "freelancer" ? (
        <div className="results-list">
          {results.freelancers?.map((freelancer, i) => renderFreelancerCard(freelancer, i))}
        </div>
      ) : activeTab === "project" ? (
        <div className="results-list">
          {results.projects?.map((project, i) => renderProjectCard(project, i))}
        </div>
      ) : (
        <div className="results-list">
          {results.services?.map((service, i) => renderServiceCard(service, i))}
        </div>
      )}
    </div>
  );
}
