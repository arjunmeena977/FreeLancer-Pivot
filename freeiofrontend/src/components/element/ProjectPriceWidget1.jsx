import { Link } from "react-router-dom";

export default function ProjectPriceWidget1({ project, onSubmitClick }) {
  if (!project) {
    return null;
  }

  const getPriceDisplay = () => {
    if (project.budget_type === 'hourly') {
      if (project.budget_min && project.budget_max) {
        return `$${project.budget_min} - $${project.budget_max}`;
      }
      return 'Negotiable';
    } else {
      if (project.fixed_budget) {
        return `$${project.fixed_budget}`;
      }
      return 'Negotiable';
    }
  };

  const getPriceLabel = () => {
    return project.budget_type === 'hourly' ? 'Hourly Rate' : 'Fixed Price';
  };

  const handleSubmitClick = (e) => {
    e.preventDefault();
    if (onSubmitClick) {
      onSubmitClick();
    }
  };

  return (
    <>
      <div className="price-widget pt25 bdrs8">
        <h3 className="widget-title">{getPriceDisplay()}</h3>
        <p className="text fz14">{getPriceLabel()}</p>
        <div className="d-grid">
          <button 
            onClick={handleSubmitClick}
            className="ud-btn btn-thm"
            type="button"
          >
            Submit a Proposal
            <i className="fal fa-arrow-right-long" />
          </button>
        </div>
      </div>
    </>
  );
}
