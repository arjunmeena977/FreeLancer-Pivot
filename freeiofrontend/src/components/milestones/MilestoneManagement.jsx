import { useState, useEffect } from "react";
import {
  createMilestone,
  updateMilestone,
  deleteMilestone,
  getMilestones,
  validateMilestoneData,
  calculateMilestoneStats,
} from "@/services/milestoneService";
import "./milestones.css";

export default function MilestoneManagement({
  projectId,
  isFreelancer,
  isClient,
  onMilestonesUpdated,
}) {
  const [milestones, setMilestones] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    amount: "",
    dueDate: "",
    deliverables: "",
  });
  const [errors, setErrors] = useState({});
  const [stats, setStats] = useState(null);

  // Fetch milestones on mount
  useEffect(() => {
    fetchMilestones();
  }, [projectId]);

  // Update stats when milestones change
  useEffect(() => {
    if (milestones.length > 0) {
      setStats(calculateMilestoneStats(milestones));
    }
  }, [milestones]);

  const fetchMilestones = async () => {
    setIsLoading(true);
    try {
      const data = await getMilestones(projectId);
      setMilestones(data || []);
      if (typeof onMilestonesUpdated === "function") {
        onMilestonesUpdated(data || []);
      }
    } catch (error) {
      console.error("Error fetching milestones:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate
    const validation = validateMilestoneData(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setIsLoading(true);
    try {
      const milestoneData = {
        projectId,
        ...formData,
        amount: parseFloat(formData.amount),
        order: editingId ? undefined : milestones.length + 1,
        deliverables: formData.deliverables.split("\n").filter(d => d.trim()),
      };

      if (editingId) {
        await updateMilestone(editingId, milestoneData);
      } else {
        await createMilestone(milestoneData);
      }

      // Reset form
      setFormData({
        title: "",
        description: "",
        amount: "",
        dueDate: "",
        deliverables: "",
      });
      setEditingId(null);
      setShowForm(false);
      setErrors({});

      // Refresh milestones
      await fetchMilestones();
    } catch (error) {
      console.error("Error saving milestone:", error);
      setErrors({ submit: "Failed to save milestone" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (milestone) => {
    const due = milestone?.dueDate ? new Date(milestone.dueDate) : null;
    setFormData({
      title: milestone.title,
      description: milestone.description,
      amount: milestone.amount !== undefined && milestone.amount !== null ? String(milestone.amount) : "",
      dueDate: due ? due.toISOString().slice(0, 10) : "",
      deliverables: milestone.deliverables?.join("\n") || "",
    });
    setEditingId(milestone._id);
    setShowForm(true);
  };

  const handleDelete = async (milestoneId) => {
    if (!window.confirm("Are you sure you want to delete this milestone?")) {
      return;
    }

    setIsLoading(true);
    try {
      await deleteMilestone(milestoneId);
      await fetchMilestones();
    } catch (error) {
      console.error("Error deleting milestone:", error);
      alert("Failed to delete milestone");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      title: "",
      description: "",
      amount: "",
      dueDate: "",
      deliverables: "",
    });
    setEditingId(null);
    setShowForm(false);
    setErrors({});
  };

  return (
    <div className="milestone-management">
      {/* Header with Stats */}
      <div className="milestone-header">
        <h2>Project Milestones</h2>
        {(isFreelancer || isClient) && (
          <button
            className="btn-add-milestone"
            onClick={() => setShowForm(true)}
            disabled={isLoading}
          >
            + Add Milestone
          </button>
        )}
      </div>

      {/* Statistics */}
      {stats && (
        <div className="milestone-stats">
          <div className="stat-card">
            <span className="stat-label">Total Milestones</span>
            <span className="stat-value">{stats.total}</span>
          </div>
          <div className="stat-card completed">
            <span className="stat-label">Completed</span>
            <span className="stat-value">{stats.completed}</span>
          </div>
          <div className="stat-card in-progress">
            <span className="stat-label">In Progress</span>
            <span className="stat-value">{stats.inProgress}</span>
          </div>
          <div className="stat-card pending">
            <span className="stat-label">Pending</span>
            <span className="stat-value">{stats.pending}</span>
          </div>
          <div className="stat-card amount">
            <span className="stat-label">Total Amount</span>
            <span className="stat-value">${stats.totalAmount.toFixed(2)}</span>
          </div>
          <div className="stat-card progress">
            <span className="stat-label">Progress</span>
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${stats.progressPercentage}%` }}
              />
            </div>
            <span className="progress-text">{stats.progressPercentage}%</span>
          </div>
        </div>
      )}

      {/* Add/Edit Form */}
      {showForm && (
        <div className="milestone-form">
          <h3>{editingId ? "Edit Milestone" : "Create New Milestone"}</h3>

          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="title">Milestone Title *</label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  placeholder="e.g., Design Phase, Development, Testing"
                  value={formData.title}
                  onChange={handleFormChange}
                  className={errors.title ? "error" : ""}
                />
                {errors.title && <span className="error-text">{errors.title}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="amount">Amount ($) *</label>
                <div className="amount-input-wrapper">
                  <span className="currency-symbol">$</span>
                  <input
                    type="number"
                    id="amount"
                    name="amount"
                    placeholder="Enter the amount"
                    min="0"
                    step="0.01"
                    value={formData.amount}
                    onChange={handleFormChange}
                    className={errors.amount ? "error" : ""}
                  />
                </div>
                {errors.amount && <span className="error-text">{errors.amount}</span>}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="description">Description *</label>
              <textarea
                id="description"
                name="description"
                placeholder="Describe what will be delivered in this milestone..."
                rows="3"
                value={formData.description}
                onChange={handleFormChange}
                className={errors.description ? "error" : ""}
              />
              {errors.description && (
                <span className="error-text">{errors.description}</span>
              )}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="dueDate">Due Date *</label>
                <input
                  type="date"
                  id="dueDate"
                  name="dueDate"
                  value={formData.dueDate}
                  onChange={handleFormChange}
                  className={errors.dueDate ? "error" : ""}
                />
                {errors.dueDate && (
                  <span className="error-text">{errors.dueDate}</span>
                )}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="deliverables">Deliverables (one per line)</label>
              <textarea
                id="deliverables"
                name="deliverables"
                placeholder="e.g.,&#10;- Mockups&#10;- Wireframes&#10;- User flow"
                rows="4"
                value={formData.deliverables}
                onChange={handleFormChange}
              />
            </div>

            {errors.submit && <div className="error-banner">{errors.submit}</div>}

            <div className="form-actions">
              <button type="button" className="btn-cancel" onClick={handleCancel}>
                Cancel
              </button>
              <button type="submit" className="btn-submit" disabled={isLoading}>
                {isLoading ? "Saving..." : editingId ? "Update Milestone" : "Create Milestone"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Milestones List */}
      <div className="milestones-list">
        {isLoading && milestones.length === 0 ? (
          <div className="loading">Loading milestones...</div>
        ) : milestones.length === 0 ? (
          <div className="empty-state">
            <p>No milestones yet. {isFreelancer && "Click 'Add Milestone' to create one."}</p>
          </div>
        ) : (
          milestones
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
            .map((milestone, index) => (
              <div key={milestone._id} className={`milestone-card status-${milestone.status}`}>
                <div className="milestone-header-card">
                  <div className="milestone-number">
                    Milestone {index + 1}
                  </div>
                  <div className="milestone-status">
                    <span className={`status-badge ${milestone.status}`}>
                      {milestone.status === "pending" && "Pending"}
                      {milestone.status === "in_progress" && "In Progress"}
                      {milestone.status === "completed" && "Completed"}
                      {milestone.status === "approved" && "Approved"}
                      {milestone.status === "rejected" && "Rejected"}
                    </span>
                  </div>
                </div>

                <h3>{milestone.title}</h3>

                <p className="description">{milestone.description}</p>

                {milestone.deliverables && milestone.deliverables.length > 0 && (
                  <div className="deliverables">
                    <strong>Deliverables</strong>
                    <ul>
                      {milestone.deliverables.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="milestone-details">
                  <div className="detail">
                    <span className="label">Amount</span>
                    <span className="value">${milestone.amount.toFixed(2)}</span>
                  </div>
                  <div className="detail">
                    <span className="label">Due Date</span>
                    <span className="value">
                      {new Date(milestone.dueDate).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="detail">
                    <span className="label">Payment</span>
                    <span className={`value ${milestone.paymentReleased ? "released" : "pending"}`}>
                      {milestone.paymentReleased ? "Released" : "Pending"}
                    </span>
                  </div>
                </div>

                {milestone.completionNotes && (
                  <div className="completion-notes">
                    <strong>Completion Notes</strong>
                    <p>{milestone.completionNotes}</p>
                  </div>
                )}

                {milestone.rejectionReason && (
                  <div className="rejection-notes">
                    <strong>Rejection Reason</strong>
                    <p>{milestone.rejectionReason}</p>
                  </div>
                )}

                <div className="milestone-actions">
                  {(isFreelancer || isClient) && milestone.status === "pending" && (
                    <>
                      <button
                        className="btn-edit"
                        onClick={() => handleEdit(milestone)}
                        disabled={isLoading}
                      >
                        Edit
                      </button>
                      <button
                        className="btn-delete"
                        onClick={() => handleDelete(milestone._id)}
                        disabled={isLoading}
                      >
                        Delete
                      </button>
                    </>
                  )}
                  {isFreelancer && milestone.status === "in_progress" && (
                    <button className="btn-edit" disabled>
                      In Progress
                    </button>
                  )}
                </div>
              </div>
            ))
        )}
      </div>
    </div>
  );
}
