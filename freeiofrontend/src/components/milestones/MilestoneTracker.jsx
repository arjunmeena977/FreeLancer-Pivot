import { useState, useEffect } from "react";
import {
  completeMilestone,
  approveMilestone,
  rejectMilestone,
  releaseMilestonePayment,
  releaseFinalPayment,
  getPaymentHistory,
  getProjectProgress,
} from "@/services/milestoneService";
import "./milestoneTracker.css";

export default function MilestoneTracker({
  projectId,
  milestones,
  isFreelancer,
  isClient,
  freelancerId,
  clientId,
  onRefresh,
}) {
  const [activeModal, setActiveModal] = useState(null);
  const [selectedMilestone, setSelectedMilestone] = useState(null);
  const [modalData, setModalData] = useState({
    notes: "",
    reason: "",
    feedback: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [projectProgress, setProjectProgress] = useState(null);
  const currentUserId = (() => {
    try {
      const u = JSON.parse(localStorage.getItem("user") || "null");
      return u?.id || u?.user_id || null;
    } catch {
      return null;
    }
  })();

  // Fetch payment history and progress on mount
  useEffect(() => {
    fetchPaymentHistory();
    fetchProjectProgress();
  }, [projectId, milestones]);

  const fetchPaymentHistory = async () => {
    try {
      const history = await getPaymentHistory(projectId);
      setPaymentHistory(history);
    } catch (error) {
      console.error("Error fetching payment history:", error);
    }
  };

  const fetchProjectProgress = async () => {
    try {
      const progress = await getProjectProgress(projectId);
      setProjectProgress(progress);
    } catch (error) {
      console.error("Error fetching project progress:", error);
    }
  };

  const openModal = (type, milestone) => {
    setActiveModal(type);
    setSelectedMilestone(milestone);
    setModalData({ notes: "", reason: "", feedback: "" });
  };

  const closeModal = () => {
    setActiveModal(null);
    setSelectedMilestone(null);
    setModalData({ notes: "", reason: "", feedback: "" });
  };

  const handleModalChange = (e) => {
    const { name, value } = e.target;
    setModalData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCompleteMilestone = async () => {
    if (!modalData.notes.trim()) {
      alert("Please add completion notes");
      return;
    }

    setIsLoading(true);
    try {
      await completeMilestone(selectedMilestone._id, {
        notes: modalData.notes,
        userId: currentUserId,
      });
      closeModal();
      if (typeof onRefresh === "function") {
        await onRefresh();
      }
      alert("Milestone marked as completed!");
    } catch (error) {
      console.error("Error completing milestone:", error);
      alert("Failed to complete milestone");
    } finally {
      setIsLoading(false);
    }
  };

  const handleApproveMilestone = async () => {
    if (!modalData.notes.trim()) {
      alert("Please add approval notes");
      return;
    }

    setIsLoading(true);
    try {
      await approveMilestone(selectedMilestone._id, {
        notes: modalData.notes,
        userId: currentUserId,
      });

      // Release payment (15% platform fee will be deducted)
      const paymentResult = await releaseMilestonePayment(selectedMilestone._id);

      closeModal();
      fetchPaymentHistory();
      if (typeof onRefresh === "function") {
        await onRefresh();
      }

      if (paymentResult?.transaction?.grossAmount) {
        const { grossAmount, commissionAmount, netAmount } = paymentResult.transaction;
        alert(`Milestone approved and payment released!\n\nGross: $${grossAmount.toFixed(2)}\nPlatform fee (15%): -$${commissionAmount.toFixed(2)}\nFreelancer receives: $${netAmount.toFixed(2)}`);
      } else {
        alert("Milestone approved and payment released! (15% platform fee deducted)");
      }
    } catch (error) {
      console.error("Error approving milestone:", error);
      alert("Failed to approve milestone");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRejectMilestone = async () => {
    if (!modalData.reason.trim()) {
      alert("Please provide a rejection reason");
      return;
    }

    setIsLoading(true);
    try {
      await rejectMilestone(selectedMilestone._id, {
        reason: modalData.reason,
        feedback: modalData.feedback,
        userId: currentUserId,
      });
      closeModal();
      if (typeof onRefresh === "function") {
        await onRefresh();
      }
      alert("Milestone rejected. Freelancer can resubmit.");
    } catch (error) {
      console.error("Error rejecting milestone:", error);
      alert("Failed to reject milestone");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReleaseFinalPayment = async () => {
    if (
      !window.confirm(
        "Are you sure you want to release the final payment? This will complete the project."
      )
    ) {
      return;
    }

    setIsLoading(true);
    try {
      await releaseFinalPayment(projectId);
      alert("Final payment released! Project completed.");
      fetchPaymentHistory();
      if (typeof onRefresh === "function") {
        await onRefresh();
      }
    } catch (error) {
      console.error("Error releasing final payment:", error);
      alert("Failed to release final payment");
    } finally {
      setIsLoading(false);
    }
  };

  const isAllMilestonesCompleted =
    milestones && milestones.every((m) => m.status === "approved");

  return (
    <div className="milestone-tracker">
      {/* Project Progress Bar */}
      {projectProgress && (
        <div className="project-progress">
          <div className="progress-header">
            <h3>Project Progress</h3>
            <span className="progress-percentage">
              {projectProgress.progressPercentage}%
            </span>
          </div>
          <div className="progress-bar-container">
            <div className="progress-bar-background">
              <div
                className="progress-bar-fill"
                style={{ width: `${projectProgress.progressPercentage}%` }}
              />
            </div>
          </div>
          <div className="progress-details">
            <div className="detail-item">
              <span className="label">Completed</span>
              <span className="badge">{projectProgress.completed}</span>
            </div>
            <div className="detail-item">
              <span className="label">In Progress</span>
              <span className="badge">{projectProgress.inProgress}</span>
            </div>
            <div className="detail-item">
              <span className="label">Pending</span>
              <span className="badge">{projectProgress.pending}</span>
            </div>
            <div className="detail-item">
              <span className="label">Total</span>
              <span className="badge total">{projectProgress.total}</span>
            </div>
          </div>
        </div>
      )}

      {/* Timeline */}
      <div className="milestone-timeline">
        <h3>Milestone Timeline</h3>
        <div className="timeline">
          {milestones?.map((milestone, index) => (
            <div key={milestone._id} className={`timeline-item status-${milestone.status}`}>
              <div className="timeline-marker">
                <div className="marker-dot" />
                {index < milestones.length - 1 && <div className="marker-line" />}
              </div>
              <div className="timeline-content">
                <div className="timeline-header">
                  <h4>{milestone.title}</h4>
                  <span className={`timeline-status ${milestone.status}`}>
                    {milestone.status === "pending" && "Pending"}
                    {milestone.status === "in_progress" && "In Progress"}
                    {milestone.status === "completed" && "Submitted"}
                    {milestone.status === "approved" && "Approved"}
                    {milestone.status === "rejected" && "Rejected"}
                  </span>
                </div>
                <p className="timeline-description">{milestone.description}</p>
                <div className="timeline-info">
                  <span className="info-item">
                    ${milestone.amount.toFixed(2)}
                  </span>
                  <span className="info-item">
                    {new Date(milestone.dueDate).toLocaleDateString()}
                  </span>
                  <span className={`info-item payment-${milestone.paymentReleased ? "released" : "pending"}`}>
                    {milestone.paymentReleased ? "Payment Released" : "Payment Pending"}
                  </span>
                </div>

                {/* Action Buttons */}
                {isFreelancer && (milestone.status === "pending" || milestone.status === "in_progress") && (
                  <button
                    className="btn-action complete"
                    onClick={() => openModal("complete", milestone)}
                  >
                    Submit for Approval
                  </button>
                )}

                {isFreelancer && milestone.status === "rejected" && (
                  <button
                    className="btn-action resubmit"
                    onClick={() => openModal("complete", milestone)}
                  >
                    Resubmit
                  </button>
                )}

                {isClient && milestone.status === "completed" && (
                  <div className="approval-actions">
                    <button
                      className="btn-action approve"
                      onClick={() => openModal("approve", milestone)}
                    >
                      Approve
                    </button>
                    <button
                      className="btn-action reject"
                      onClick={() => openModal("reject", milestone)}
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Payment History */}
      {paymentHistory && paymentHistory.length > 0 && (
        <div className="payment-history">
          <h3>Payment History</h3>
          <div className="history-table">
            <div className="table-header">
              <div className="col">Milestone</div>
              <div className="col">Amount</div>
              <div className="col">Status</div>
              <div className="col">Date</div>
            </div>
            {paymentHistory.map((payment) => (
              <div key={payment._id} className="table-row">
                <div className="col">{payment.milestoneTitle}</div>
                <div className="col">${payment.amount.toFixed(2)}</div>
                <div className={`col status-${payment.status}`}>
                  {payment.status === "pending" && "Pending"}
                  {payment.status === "released" && "Released"}
                  {payment.status === "refunded" && "Refunded"}
                </div>
                <div className="col">
                  {new Date(payment.date).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Final Payment Section */}
      {isAllMilestonesCompleted && isClient && (
        <div className="final-payment-section">
          <div className="final-payment-content">
            <h3>All Milestones Completed!</h3>
            <p>All milestones have been approved. You can now release the final payment.</p>
            <button
              className="btn-final-payment"
              onClick={handleReleaseFinalPayment}
              disabled={isLoading}
            >
              Release Final Payment
            </button>
          </div>
        </div>
      )}

      {/* Modals */}

      {/* Complete Milestone Modal */}
      {activeModal === "complete" && selectedMilestone && (
        <div className="modal-overlay">
          <div className="modal">
            <h4>Submit Milestone for Approval</h4>
            <div className="modal-body">
              <p className="modal-subtitle">{selectedMilestone.title}</p>
              <div className="form-group">
                <label>Completion Notes *</label>
                <textarea
                  name="notes"
                  placeholder="Describe what you've completed, any notes for the client..."
                  rows="5"
                  value={modalData.notes}
                  onChange={handleModalChange}
                />
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn-cancel" onClick={closeModal}>
                Cancel
              </button>
              <button
                className="btn-submit"
                onClick={handleCompleteMilestone}
                disabled={isLoading}
              >
                {isLoading ? "Submitting..." : "Submit"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Approve Milestone Modal */}
      {activeModal === "approve" && selectedMilestone && (
        <div className="modal-overlay">
          <div className="modal">
            <h4>Approve Milestone</h4>
            <div className="modal-body">
              <p className="modal-subtitle">{selectedMilestone.title}</p>
              <div className="approval-info">
                <p>Payment to be released: <strong>${selectedMilestone.amount.toFixed(2)}</strong></p>
              </div>
              <div className="form-group">
                <label>Approval Notes</label>
                <textarea
                  name="notes"
                  placeholder="Add any feedback or notes..."
                  rows="4"
                  value={modalData.notes}
                  onChange={handleModalChange}
                />
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn-cancel" onClick={closeModal}>
                Cancel
              </button>
              <button
                className="btn-approve"
                onClick={handleApproveMilestone}
                disabled={isLoading}
              >
                {isLoading ? "Approving..." : "Approve & Release Payment"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Milestone Modal */}
      {activeModal === "reject" && selectedMilestone && (
        <div className="modal-overlay">
          <div className="modal">
            <h4>Reject Milestone</h4>
            <div className="modal-body">
              <p className="modal-subtitle">{selectedMilestone.title}</p>
              <div className="rejection-warning">
                <p>The freelancer will need to resubmit this milestone.</p>
              </div>
              <div className="form-group">
                <label>Rejection Reason *</label>
                <textarea
                  name="reason"
                  placeholder="Explain why this milestone doesn't meet the requirements..."
                  rows="3"
                  value={modalData.reason}
                  onChange={handleModalChange}
                />
              </div>
              <div className="form-group">
                <label>Feedback (Optional)</label>
                <textarea
                  name="feedback"
                  placeholder="Provide constructive feedback to help the freelancer improve..."
                  rows="3"
                  value={modalData.feedback}
                  onChange={handleModalChange}
                />
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn-cancel" onClick={closeModal}>
                Cancel
              </button>
              <button
                className="btn-reject"
                onClick={handleRejectMilestone}
                disabled={isLoading}
              >
                {isLoading ? "Rejecting..." : "Reject"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
