import { Link } from "react-router-dom";
import { useState } from "react";
import PropTypes from "prop-types";
import { addBookmark, removeBookmark } from "@/services/freelancerToolsApi";
import { useCurrency } from "@/context/CurrencyContext";
import "./ProjectCard1.css";

export default function ProjectCard1({ data, detailsBasePath = "/project-single" }) {
  const [isSaved, setIsSaved] = useState(Boolean(data?.saved || data?.is_bookmarked));
  const [showMore, setShowMore] = useState(false);
  const { format } = useCurrency();

  const handleSaveToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const token = localStorage.getItem("access_token");
    if (!token) {
      alert("Please log in to save projects.");
      return;
    }
    try {
      if (isSaved) {
        const res = await removeBookmark(data.id);
        if (res.success) {
          setIsSaved(false);
        }
      } else {
        const res = await addBookmark(data.id);
        if (res.success) {
          setIsSaved(true);
        }
      }
    } catch (err) {
      console.error("Error saving/removing bookmark:", err);
      alert("Something went wrong. Please try again.");
    }
  };

  const toNumber = (value) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  };

  const formatCurrency = (value) => format(toNumber(value));

  const minPrice = toNumber(data?.price?.min);
  const maxPrice = toNumber(data?.price?.max);
  const budgetText = maxPrice > 0 ? `${formatCurrency(minPrice)} - ${formatCurrency(maxPrice)}` : formatCurrency(minPrice);

  const totalBids = toNumber(data?.totalBids);
  const averageBidValue = data?.averageBid ? toNumber(data.averageBid) : (minPrice + maxPrice) / 2;

  const description = data?.brief || "No project description provided.";
  const hasLongDescription = description.length > 190;

  const postedLabel = data?.createdAt
    ? new Date(data.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Recently posted";

  const skills = data?.skills?.length ? data.skills : data?.tags || [];

  return (
    <article className="project-row-card bg-white">
      {/* Main content area */}
      <div className="project-row-main">
        {/* Title + time */}
        <div className="project-row-header-wrapper">
          <div className="project-row-title-group">
            <Link to={`${detailsBasePath}/${data.id}`} className="project-row-title-link">
              <h5 className="project-row-title">{data.title || "Untitled Project"}</h5>
            </Link>
            <span className="project-row-time">
              <i className="far fa-clock me-1" />
              {postedLabel}
            </span>
          </div>
        </div>

        {/* Description */}
        <p className={`project-row-description ${showMore ? "expanded" : ""}`}>
          {description}
        </p>
        {hasLongDescription && (
          <button
            type="button"
            className="project-row-more"
            onClick={() => setShowMore((prev) => !prev)}
          >
            {showMore ? "Show less" : "Show more"}
          </button>
        )}

        {/* Skill tags */}
        {skills.length > 0 && (
          <div className="project-row-skills">
            {skills.slice(0, 6).map((item, i) => (
              <span key={`${item}-${i}`} className="project-row-skill">
                {item}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Right metrics panel */}
      <aside className="project-row-side">
        {/* Budget - top of right panel */}
        <div className="project-row-budget-block">
          <h4 className="project-row-budget-text">{budgetText}</h4>
          <span className="project-row-budget-type">Fixed Price</span>
        </div>

        {/* Bid counts */}
        <div className="project-row-metrics">
          <div className="project-row-metric">
            <h6 className="metric-value">{formatCurrency(averageBidValue)}</h6>
            <p className="metric-label">Avg Bid</p>
          </div>
          <div className="project-row-metric">
            <h6 className="metric-value">{totalBids}</h6>
            <p className="metric-label">Bids</p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="project-row-actions">
          <Link to={`${detailsBasePath}/${data.id}`} className="ud-btn btn-thm project-row-cta">
            Bid Now
          </Link>
          <button
            type="button"
            className={`project-row-save ${isSaved ? "active" : ""}`}
            onClick={handleSaveToggle}
            aria-label="Save project"
            title={isSaved ? "Remove from saved" : "Save project"}
          >
            <i className={`${isSaved ? "fas" : "far"} fa-heart`} />
          </button>
        </div>
      </aside>
    </article>
  );
}

ProjectCard1.propTypes = {
  data: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    title: PropTypes.string,
    brief: PropTypes.string,
    createdAt: PropTypes.string,
    saved: PropTypes.bool,
    price: PropTypes.shape({
      min: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      max: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    }),
    totalBids: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    averageBid: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    skills: PropTypes.arrayOf(PropTypes.string),
    tags: PropTypes.arrayOf(PropTypes.string),
  }).isRequired,
  detailsBasePath: PropTypes.string,
};
