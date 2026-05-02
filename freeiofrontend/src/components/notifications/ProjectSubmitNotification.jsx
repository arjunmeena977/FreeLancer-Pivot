import { useState, useEffect } from "react";
import "./projectSubmitNotification.css";

export default function ProjectSubmitNotification({
  isOpen = false,
  onClose = () => {},
  projectData = {},
  onConfirm = () => {},
}) {
  const [isClosing, setIsClosing] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShowConfetti(true);
      const timer = setTimeout(() => setShowConfetti(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      onClose();
      setIsClosing(false);
    }, 300);
  };

  if (!isOpen) return null;

  const {
    title = "Untitled Project",
    budget = 0,
    timeline = "Not specified",
    skills = [],
    description = "",
    milestones = [],
    totalAmount = 0,
  } = projectData;

  return (
    <>
      {/* Confetti Effect */}
      {showConfetti && (
        <div className="confetti-container">
          {[...Array(30)].map((_, i) => (
            <div key={i} className="confetti" style={{ left: `${Math.random() * 100}%` }} />
          ))}
        </div>
      )}

      {/* Overlay */}
      <div
        className={`notification-overlay ${isClosing ? "closing" : ""}`}
        onClick={handleClose}
      />

      {/* Modal */}
      <div className={`project-notification-modal ${isClosing ? "closing" : ""}`}>
        {/* Close Button */}
        <button className="notification-close-btn" onClick={handleClose} title="Close">
          ✕
        </button>

        {/* Success Header */}
        <div className="notification-header">
          <div className="success-animation">
            <div className="success-checkmark">✓</div>
          </div>
          <h2 className="notification-title">🎉 Project Submitted Successfully!</h2>
          <p className="notification-subtitle">
            Your project is now live and ready for freelancers
          </p>
        </div>

        {/* Project Summary */}
        <div className="notification-content">
          {/* Project Title */}
          <div className="summary-section">
            <div className="section-header">
              <span className="section-icon">📋</span>
              <h3>Project Details</h3>
            </div>
            <div className="project-info">
              <div className="info-row">
                <span className="info-label">Project Title:</span>
                <span className="info-value title-value">{title}</span>
              </div>
              {description && (
                <div className="info-row">
                  <span className="info-label">Description:</span>
                  <span className="info-value description-value">
                    {description.substring(0, 100)}
                    {description.length > 100 ? "..." : ""}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Budget & Timeline */}
          <div className="summary-section">
            <div className="section-header">
              <span className="section-icon">💰</span>
              <h3>Budget & Timeline</h3>
            </div>
            <div className="budget-timeline-grid">
              <div className="budget-card">
                <div className="card-label">Total Budget</div>
                <div className="card-value">${totalAmount || budget}</div>
                <div className="card-subtitle">USD</div>
              </div>
              <div className="timeline-card">
                <div className="card-label">Timeline</div>
                <div className="card-value">{timeline}</div>
                <div className="card-subtitle">Expected Duration</div>
              </div>
            </div>
          </div>

          {/* Skills */}
          {skills.length > 0 && (
            <div className="summary-section">
              <div className="section-header">
                <span className="section-icon">🎯</span>
                <h3>Required Skills ({skills.length})</h3>
              </div>
              <div className="skills-display">
                {skills.map((skill, idx) => (
                  <span key={idx} className="skill-tag">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Milestones */}
          {milestones && milestones.length > 0 && (
            <div className="summary-section">
              <div className="section-header">
                <span className="section-icon">🏁</span>
                <h3>Milestones ({milestones.length})</h3>
              </div>
              <div className="milestones-preview">
                {milestones.map((milestone, idx) => (
                  <div key={idx} className="milestone-item">
                    <div className="milestone-number">{idx + 1}</div>
                    <div className="milestone-info">
                      <div className="milestone-title">{milestone.name}</div>
                      <div className="milestone-amount">${milestone.amount}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* What's Next */}
          <div className="summary-section next-steps">
            <div className="section-header">
              <span className="section-icon">📌</span>
              <h3>What's Next?</h3>
            </div>
            <div className="steps-list">
              <div className="step">
                <div className="step-number">1</div>
                <div className="step-text">Freelancers will start bidding on your project</div>
              </div>
              <div className="step">
                <div className="step-number">2</div>
                <div className="step-text">Review proposals and select the best freelancer</div>
              </div>
              <div className="step">
                <div className="step-number">3</div>
                <div className="step-text">
                  Start collaboration and release payment upon milestone completion
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="notification-actions">
          <button
            className="btn-secondary"
            onClick={handleClose}
          >
            View Dashboard
          </button>
          <button
            className="btn-primary"
            onClick={() => {
              onConfirm();
              handleClose();
            }}
          >
            Create Another Project
          </button>
        </div>

        {/* Footer Message */}
        <div className="notification-footer">
          <p>
            💡 You'll receive notifications when freelancers bid on your project.
            Check your inbox and dashboard regularly.
          </p>
        </div>
      </div>
    </>
  );
}
