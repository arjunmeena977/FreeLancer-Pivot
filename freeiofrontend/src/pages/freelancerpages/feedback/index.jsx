import React, { useState } from 'react';
import FreelancerDashboardLayout from '@/components/dashboard/FreelancerDashboardLayout';
import { submitFeedback } from '@/services/freelancerToolsApi';
import { Star, Send, CheckCircle2 } from 'lucide-react';

export default function FeedbackPage() {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      setError("Please fill in all fields.");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const res = await submitFeedback({ subject, message, rating });
      if (res.success) {
        setSuccess(true);
        setSubject("");
        setMessage("");
        setRating(5);
      }
    } catch (err) {
      console.error("Feedback submit error:", err);
      setError("Failed to submit feedback. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <FreelancerDashboardLayout>
      <div className="container py-5" style={{ minHeight: "80vh" }}>
        <div className="row justify-content-center">
          <div className="col-12 col-md-10 col-lg-8 col-xl-7">
            
            {/* Header */}
            <div className="text-center mb-5">
              <h2 className="fw-bold mb-2 text-dark" style={{ letterSpacing: "-0.5px" }}>Share Your Feedback</h2>
              <p className="text-muted">Help us improve Freelance Pivot by sharing your ideas, bugs, or general thoughts.</p>
            </div>

            {success ? (
              /* Success Panel */
              <div className="card border-0 shadow-sm rounded-4 p-5 text-center bg-white border border-light">
                <div className="d-inline-flex p-3 bg-success bg-opacity-10 text-success rounded-circle mb-4">
                  <CheckCircle2 size={48} />
                </div>
                <h3 className="fw-bold text-dark mb-2">Thank You!</h3>
                <p className="text-muted mb-4 mx-auto" style={{ maxWidth: "420px" }}>
                  Your feedback has been successfully submitted. We review every piece of feedback to make our platform better for everyone.
                </p>
                <button 
                  onClick={() => setSuccess(false)} 
                  className="btn btn-primary px-4 py-2.5 rounded-3 fw-semibold shadow-sm"
                >
                  Send Another Feedback
                </button>
              </div>
            ) : (
              /* Feedback Form */
              <div className="card border-0 shadow-sm rounded-4 overflow-hidden bg-white" style={{ border: "1px solid rgba(0,0,0,0.02)" }}>
                <div className="card-body p-4 p-md-5">
                  {error && (
                    <div className="alert alert-danger border-0 rounded-3 p-3 mb-4" role="alert">
                      {error}
                    </div>
                  )}

                  <form onSubmit={handleSubmit}>
                    
                    {/* Star Rating */}
                    <div className="mb-4 text-center">
                      <label className="form-label fw-semibold text-muted mb-2 d-block" style={{ fontSize: "14px" }}>
                        How would you rate your experience?
                      </label>
                      <div className="d-flex justify-content-center gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            className="btn p-0 border-0 bg-transparent star-btn"
                            onClick={() => setRating(star)}
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(0)}
                            style={{ cursor: "pointer", transition: "all 0.15s" }}
                          >
                            <Star 
                              size={32} 
                              fill={(hoverRating || rating) >= star ? "#ffc107" : "transparent"} 
                              color={(hoverRating || rating) >= star ? "#ffc107" : "#dee2e6"}
                              style={{ transform: (hoverRating || rating) === star ? "scale(1.1)" : "scale(1)" }}
                            />
                          </button>
                        ))}
                      </div>
                      <span className="text-muted d-block mt-2" style={{ fontSize: "13px" }}>
                        {rating === 5 ? 'Excellent!' : rating === 4 ? 'Very Good' : rating === 3 ? 'Good / Average' : rating === 2 ? 'Fair' : 'Needs Improvement'}
                      </span>
                    </div>

                    {/* Subject Input */}
                    <div className="mb-4">
                      <label className="form-label fw-semibold text-dark mb-2" style={{ fontSize: "14px" }}>
                        Subject / Topic
                      </label>
                      <input
                        type="text"
                        className="form-control form-control-lg rounded-3 border-light-subtle shadow-none"
                        placeholder="e.g. Bug report, Feature request, Account issue"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        required
                        style={{ fontSize: "15px" }}
                      />
                    </div>

                    {/* Message Textarea */}
                    <div className="mb-4">
                      <label className="form-label fw-semibold text-dark mb-2" style={{ fontSize: "14px" }}>
                        Details
                      </label>
                      <textarea
                        className="form-control form-control-lg rounded-3 border-light-subtle shadow-none"
                        rows={5}
                        placeholder="Describe your issue or suggestion in detail..."
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        required
                        style={{ fontSize: "15px", resize: "none" }}
                      />
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={loading}
                      className="btn btn-primary btn-lg w-100 py-3 rounded-3 fw-bold d-flex align-items-center justify-content-center gap-2 shadow-sm transition-all submit-btn"
                    >
                      {loading ? (
                        <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                      ) : (
                        <>
                          <span>Submit Feedback</span>
                          <Send size={18} />
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .star-btn:hover {
          transform: scale(1.15);
        }
        .form-control:focus {
          border-color: #ff3c6a !important; /* Premium branding accent color */
          box-shadow: 0 0 0 3px rgba(255, 60, 106, 0.1) !important;
        }
        .submit-btn {
          background-color: #ff3c6a !important;
          border-color: #ff3c6a !important;
          transition: transform 0.15s, box-shadow 0.15s;
        }
        .submit-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 16px rgba(255, 60, 106, 0.2) !important;
        }
      `}</style>
    </FreelancerDashboardLayout>
  );
}
