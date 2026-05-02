import { Link } from "react-router-dom";
import { useState } from "react";
import { toggleProjectReaction } from "@/services/freelancerApi";
import "./ProjectCard1.css";

export default function ProjectCard1({ data, detailsBasePath = "/project-single", onReactionUpdate }) {
  const [reactionCounts, setReactionCounts] = useState(data.reaction_counts || { likes: 0, dislikes: 0 });
  const [userReaction, setUserReaction] = useState(data.user_reaction || null);
  const [isSaved, setIsSaved] = useState(Boolean(data.saved));
  const [showMore, setShowMore] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const toNumber = (value) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  };

  const formatCurrency = (value) => `$${toNumber(value).toLocaleString()}`;

  const minPrice = toNumber(data?.price?.min);
  const maxPrice = toNumber(data?.price?.max);
  const budgetText = maxPrice > 0 ? `${formatCurrency(minPrice)} - ${formatCurrency(maxPrice)}` : formatCurrency(minPrice);

  const totalBids = toNumber(data?.totalBids);
  const averageBidValue = data?.averageBid ? toNumber(data.averageBid) : (minPrice + maxPrice) / 2;

  const ratingsAverage = toNumber(data?.rating || data?.avg_rating);
  const totalReviews = toNumber(data?.reviews || data?.review_count);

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

  const handleReaction = async (reactionType) => {
    if (isProcessing || !data?.id) return;

    try {
      setIsProcessing(true);
      const result = await toggleProjectReaction(data.id, reactionType);
      setReactionCounts(result.counts);
      setUserReaction(result.reaction ? result.reaction.reaction_type : null);

      if (onReactionUpdate) {
        onReactionUpdate(data.id, result);
      }
    } catch (error) {
      console.error("Error toggling reaction:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <article className="project-row-card bg-white">
      <div className="project-row-main">
        <Link to={`${detailsBasePath}/${data.id}`} className="project-row-title-link">
          <h5 className="project-row-title">{data.title || "Untitled Project"}</h5>
        </Link>

        <p className="project-row-budget mb8">Budget: {budgetText}</p>

        <p className={`project-row-description ${showMore ? "expanded" : ""}`}>{description}</p>
        {hasLongDescription && (
          <button
            type="button"
            className="project-row-more"
            onClick={() => setShowMore((prev) => !prev)}
          >
            {showMore ? "less" : "more"}
          </button>
        )}

        {skills.length > 0 && (
          <div className="project-row-skills">
            {skills.slice(0, 6).map((item, i) => (
              <span key={`${item}-${i}`} className="project-row-skill">
                {item}
              </span>
            ))}
          </div>
        )}

        <div className="project-row-feedback">
          {ratingsAverage > 0 && (
            <div className="project-row-rating">
              <img src="/images/listings/star.png" alt="star" />
              <span>{ratingsAverage.toFixed(1)}</span>
              <span className="project-row-rating-muted">({totalReviews})</span>
            </div>
          )}

          <button
            type="button"
            className={`project-row-reaction ${userReaction === "like" ? "active-like" : ""}`}
            onClick={() => handleReaction("like")}
            disabled={isProcessing}
            title="Like this project"
          >
            <i className={`${userReaction === "like" ? "fas" : "far"} fa-thumbs-up`} />
            <span>{reactionCounts.likes || 0}</span>
          </button>

          <button
            type="button"
            className={`project-row-reaction ${userReaction === "dislike" ? "active-dislike" : ""}`}
            onClick={() => handleReaction("dislike")}
            disabled={isProcessing}
            title="Dislike this project"
          >
            <i className={`${userReaction === "dislike" ? "fas" : "far"} fa-thumbs-down`} />
            <span>{reactionCounts.dislikes || 0}</span>
          </button>
        </div>
      </div>

      <aside className="project-row-side">
        <div className="project-row-metrics">
          <div className="project-row-metric">
            <p className="metric-label">Total bids</p>
            <h6 className="metric-value">{totalBids}</h6>
          </div>
          <div className="project-row-metric">
            <p className="metric-label">Avg bid</p>
            <h6 className="metric-value">{formatCurrency(averageBidValue)}</h6>
          </div>
        </div>

        <div className="project-row-meta">
          <span className="project-row-time">{postedLabel}</span>
          <button
            type="button"
            className={`project-row-save ${isSaved ? "active" : ""}`}
            onClick={() => setIsSaved((prev) => !prev)}
            aria-label="Save project"
          >
            <i className={`${isSaved ? "fas" : "far"} fa-bookmark`} />
          </button>
        </div>

        <Link to={`${detailsBasePath}/${data.id}`} className="ud-btn btn-thm project-row-cta">
          Submit Proposal
          <i className="fal fa-arrow-right-long" />
        </Link>
      </aside>
    </article>
  );
}
