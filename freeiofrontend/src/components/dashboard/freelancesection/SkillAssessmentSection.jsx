import { useState, useEffect } from "react";
import { 
  getAvailableAssessments, 
  getCompletedAssessments, 
  startAssessment, 
  submitAssessment,
  getAssessmentCertificate 
} from "@/services/freelancerApi";
import { getCertifications } from "@/services/freelancerApi";

export default function SkillAssessmentSection() {
  const [availableAssessments, setAvailableAssessments] = useState([]);
  const [completedAssessments, setCompletedAssessments] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Modal states
  const [showExamModal, setShowExamModal] = useState(false);
  const [showCertificateModal, setShowCertificateModal] = useState(false);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const [examInProgress, setExamInProgress] = useState(false);
  const [currentAttemptId, setCurrentAttemptId] = useState(null);
  const [examQuestions, setExamQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [examError, setExamError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const isAnyModalOpen = showExamModal || showCertificateModal;

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (!isAnyModalOpen) return undefined;

    const { body } = document;
    const previousOverflow = body.style.overflow;
    body.style.overflow = "hidden";

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setShowExamModal(false);
        setExamInProgress(false);
        setSelectedAssessment(null);
        setCurrentAttemptId(null);
        setExamQuestions([]);
        setAnswers({});
        setExamError("");
        setShowCertificateModal(false);
        setSelectedCertificate(null);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isAnyModalOpen]);

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const [available, completed, certs] = await Promise.all([
        getAvailableAssessments().catch(() => []),
        getCompletedAssessments().catch(() => []),
        getCertifications().catch(() => [])
      ]);
      
      setAvailableAssessments(available || []);
      setCompletedAssessments(completed || []);
      setCertifications(certs || []);
    } catch (err) {
      console.error("Error fetching assessment data:", err);
      setError("Failed to load assessment data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleStartExam = async (assessment) => {
    setSelectedAssessment(assessment);
    setShowExamModal(true);
    setExamInProgress(false);
    setCurrentAttemptId(null);
    setExamQuestions([]);
    setAnswers({});
    setExamError("");
  };

  const closeExamModal = () => {
    setShowExamModal(false);
    setExamInProgress(false);
    setSelectedAssessment(null);
    setCurrentAttemptId(null);
    setExamQuestions([]);
    setAnswers({});
    setExamError("");
  };

  const closeCertificateModal = () => {
    setShowCertificateModal(false);
    setSelectedCertificate(null);
  };

  const handleBeginExam = async () => {
    try {
      setSubmitting(true);
      const attempt = await startAssessment(selectedAssessment.assessment_id);
      const loadedQuestions = Array.isArray(attempt?.questions) ? attempt.questions : [];

      if (loadedQuestions.length < 20) {
        throw new Error("Assessment questions are not available. Please try again.");
      }

      setCurrentAttemptId(attempt.attempt_id);
      setExamQuestions(loadedQuestions);
      setSelectedAssessment((previous) => {
        if (!previous) return previous;
        return {
          ...previous,
          total_questions: attempt.total_questions || loadedQuestions.length,
          passing_score: attempt.passing_score || previous.passing_score,
        };
      });
      setExamInProgress(true);
      setAnswers({});
      setExamError("");
    } catch (err) {
      console.error("Error starting exam:", err);
      alert(err?.response?.data?.error || err?.message || "Failed to start exam. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitExam = async () => {
    if (!currentAttemptId) return;
    if (examQuestions.length < 20) {
      setExamError("This assessment must include at least 20 questions. Please restart the exam.");
      return;
    }

    const unansweredCount = examQuestions.filter((question) => !answers[question.question_id]).length;
    if (unansweredCount > 0) {
      setExamError(`Please answer all questions before submitting. ${unansweredCount} question(s) remaining.`);
      return;
    }
    
    try {
      setSubmitting(true);
      setExamError("");
      const result = await submitAssessment(currentAttemptId, answers);
      alert(`Exam submitted! Score: ${result.percentage}% - ${result.status === 'passed' ? 'PASSED' : 'FAILED'}`);
      setShowExamModal(false);
      setExamInProgress(false);
      setSelectedAssessment(null);
      setCurrentAttemptId(null);
      setExamQuestions([]);
      setAnswers({});
      setExamError("");
      fetchData(); // Refresh data
    } catch (err) {
      console.error("Error submitting exam:", err);
      alert(err?.response?.data?.error || err?.message || "Failed to submit exam. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewCertificate = async (cert) => {
    setSelectedCertificate(cert);
    setShowCertificateModal(true);
  };

  if (loading) {
    return (
      <div className="dashboard__content hover-bgc-color">
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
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
            <h2>Skill Assessment</h2>
            <p className="text-muted">Take assessments to verify your skills and earn certificates</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {/* Available Assessments Section */}
      <div className="row">
        <div className="col-lg-12">
          <h4 className="mb-3">Available Assessments</h4>
        </div>

        {availableAssessments.length > 0 ? (
          availableAssessments.map((assessment) => (
            <div className="col-lg-4 col-md-6 mb-4" key={assessment.assessment_id}>
              <div className="card p-4 shadow-sm h-100">
                <h5 className="mb-3">{assessment.skill_name}</h5>
                <p className="mb-2">
                  <i className="far fa-clock me-2"></i>
                  Questions: {assessment.total_questions}
                </p>
                <p className="mb-2">
                  <i className="far fa-check-circle me-2"></i>
                  Passing Score: {assessment.passing_score}%
                </p>
                <p className="mb-3 text-muted small">
                  {assessment.description || "Test your knowledge and earn a certificate"}
                </p>
                <button 
                  className="btn btn-primary w-100 mt-auto"
                  onClick={() => handleStartExam(assessment)}
                >
                  <i className="far fa-play-circle me-2"></i>
                  Take Assessment
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="col-12">
            <div className="alert alert-info">
              <i className="far fa-info-circle me-2"></i>
              No assessments available at the moment. Check back later!
            </div>
          </div>
        )}
      </div>

      {/* Completed Assessments Section */}
      {completedAssessments.length > 0 && (
        <div className="row mt-5">
          <div className="col-lg-12">
            <h4 className="mb-3">Completed Assessments</h4>
          </div>

          {completedAssessments.map((attempt) => (
            <div className="col-lg-6 mb-3" key={attempt.attempt_id}>
              <div className="card p-4 shadow-sm">
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <h5 className="mb-2">{attempt.skill_name}</h5>
                    <p className="mb-1">
                      <span className="text-muted">Score:</span> 
                      <span className={`ms-2 fw-bold ${attempt.status === 'passed' ? 'text-success' : 'text-danger'}`}>
                        {attempt.percentage}%
                      </span>
                    </p>
                    <p className="mb-1">
                      <span className="text-muted">Status:</span> 
                      <span className={`ms-2 badge ${attempt.status === 'passed' ? 'bg-success' : 'bg-danger'}`}>
                        {attempt.status?.toUpperCase()}
                      </span>
                    </p>
                    <p className="mb-0 text-muted small">
                      Completed: {new Date(attempt.completed_at).toLocaleDateString()}
                    </p>
                  </div>
                  {attempt.status === 'passed' && (
                    <button 
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => handleViewCertificate(attempt)}
                    >
                      <i className="far fa-certificate me-2"></i>
                      View Certificate
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Certifications Section */}
      <div className="row mt-5">
        <div className="col-lg-12">
          <h4 className="mb-3">
            <i className="far fa-certificate me-2"></i>
            Professional Certifications
          </h4>
        </div>

        {certifications.length > 0 ? (
          certifications.map((cert) => (
            <div className="col-lg-6 mb-3" key={cert.certification_id}>
              <div className="card p-4 shadow-sm">
                <div className="d-flex justify-content-between align-items-start">
                  <div className="flex-grow-1">
                    <h5 className="mb-2">{cert.title}</h5>
                    <p className="mb-1 text-muted">
                      <i className="far fa-building me-2"></i>
                      {cert.issuing_organization}
                    </p>
                    <p className="mb-1 text-muted small">
                      <i className="far fa-calendar me-2"></i>
                      Issued: {new Date(cert.issue_date).toLocaleDateString()}
                    </p>
                    {cert.expiry_date && (
                      <p className="mb-0 text-muted small">
                        <i className="far fa-calendar-times me-2"></i>
                        Expires: {new Date(cert.expiry_date).toLocaleDateString()}
                      </p>
                    )}
                    {cert.credential_id && (
                      <p className="mb-0 text-muted small mt-2">
                        <i className="far fa-id-card me-2"></i>
                        ID: {cert.credential_id}
                      </p>
                    )}
                  </div>
                  <div className="ms-3">
                    {cert.credential_url && (
                      <a 
                        href={cert.credential_url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="btn btn-outline-primary btn-sm mb-2 w-100"
                      >
                        <i className="far fa-external-link me-2"></i>
                        View
                      </a>
                    )}
                    {cert.certificate_file && (
                      <a 
                        href={cert.certificate_file} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="btn btn-outline-secondary btn-sm w-100"
                      >
                        <i className="far fa-download me-2"></i>
                        Download
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-12">
            <div className="alert alert-info">
              <i className="far fa-info-circle me-2"></i>
              No certifications added yet. You can add your professional certifications from your profile.
            </div>
          </div>
        )}
      </div>

      {/* Exam Modal */}
      {showExamModal && (
        <div className="skill-modal-backdrop" onClick={closeExamModal}>
          <div className="skill-modal-card skill-modal-lg" onClick={(event) => event.stopPropagation()}>
            <div className="skill-modal-header">
              <h5 className="mb-0">
                {examInProgress ? "Assessment in Progress" : "Start Assessment"}
              </h5>
              <button
                type="button"
                className="skill-modal-close"
                onClick={closeExamModal}
                aria-label="Close"
              >
                x
              </button>
            </div>
            <div className="skill-modal-body">
                {!examInProgress ? (
                  <div className="text-center py-4">
                    <h4>{selectedAssessment?.skill_name}</h4>
                    <p className="text-muted mb-4">
                      This assessment contains {selectedAssessment?.total_questions} questions. 
                      You need {selectedAssessment?.passing_score}% to pass.
                    </p>
                    <div className="alert alert-warning text-start">
                      <i className="far fa-exclamation-triangle me-2"></i>
                      Once you begin, you must complete the assessment in one session.
                    </div>
                    <button 
                      className="btn btn-primary btn-lg"
                      onClick={handleBeginExam}
                      disabled={submitting}
                    >
                      {submitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2"></span>
                          Starting...
                        </>
                      ) : (
                        <>
                          <i className="far fa-play-circle me-2"></i>
                          Begin Assessment
                        </>
                      )}
                    </button>
                  </div>
                ) : (
                  <div className="py-4">
                    <h5 className="mb-4">{selectedAssessment?.skill_name} - Assessment</h5>
                    <div className="alert alert-info">
                      <i className="far fa-info-circle me-2"></i>
                      Answer all questions before submitting. You can review your selections before final submit.
                    </div>

                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <span className="badge bg-primary-subtle text-primary-emphasis px-3 py-2">
                        Total Questions: {examQuestions.length}
                      </span>
                      <span className="badge bg-success-subtle text-success-emphasis px-3 py-2">
                        Answered: {examQuestions.filter((question) => !!answers[question.question_id]).length}/{examQuestions.length}
                      </span>
                    </div>

                    {examQuestions.map((question, index) => (
                      <div className="assessment-question-card mb-3" key={question.question_id}>
                        <h6 className="mb-2">Question {index + 1}</h6>
                        <p className="mb-3">{question.question_text}</p>
                        <div className="d-grid gap-2">
                          {(question.options || []).map((option) => {
                            const inputId = `${question.question_id}_${option.key}`;
                            return (
                              <div className="form-check assessment-option" key={inputId}>
                                <input
                                  id={inputId}
                                  className="form-check-input"
                                  type="radio"
                                  name={question.question_id}
                                  value={option.key}
                                  checked={answers[question.question_id] === option.key}
                                  onChange={(event) =>
                                    setAnswers((previous) => ({
                                      ...previous,
                                      [question.question_id]: event.target.value,
                                    }))
                                  }
                                />
                                <label htmlFor={inputId} className="form-check-label">
                                  <span className="me-2 fw-semibold">{option.key}.</span>
                                  {option.label}
                                </label>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}

                    {examError && (
                      <div className="alert alert-danger mb-3">
                        <i className="far fa-exclamation-circle me-2"></i>
                        {examError}
                      </div>
                    )}

                    <button 
                      className="btn btn-success w-100"
                      onClick={handleSubmitExam}
                      disabled={submitting}
                    >
                      {submitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2"></span>
                          Submitting...
                        </>
                      ) : (
                        <>
                          <i className="far fa-check-circle me-2"></i>
                          Submit Assessment
                        </>
                      )}
                    </button>
                  </div>
                )}
            </div>
          </div>
        </div>
      )}

      {/* Certificate Modal */}
      {showCertificateModal && selectedCertificate && (
        <div className="skill-modal-backdrop" onClick={closeCertificateModal}>
          <div className="skill-modal-card skill-modal-lg" onClick={(event) => event.stopPropagation()}>
            <div className="skill-modal-header">
              <h5 className="mb-0">Certificate of Achievement</h5>
              <button
                type="button"
                className="skill-modal-close"
                onClick={closeCertificateModal}
                aria-label="Close"
              >
                x
              </button>
            </div>
            <div className="skill-modal-body">
              <div className="certificate-view text-center py-5 bg-light border rounded-3">
                <div className="mb-4">
                  <i className="fas fa-certificate text-warning certificate-icon"></i>
                </div>
                <h3 className="mb-3">Certificate of Achievement</h3>
                <h4 className="text-primary mb-4">{selectedCertificate.skill_name}</h4>
                <p className="mb-2">This certifies that you have successfully completed</p>
                <p className="mb-4">the {selectedCertificate.skill_name} assessment</p>
                <p className="mb-2">
                  <strong>Score:</strong> {selectedCertificate.percentage}%
                </p>
                <p className="mb-4 text-muted">
                  Issued on: {new Date(selectedCertificate.completed_at).toLocaleDateString()}
                </p>
                <div className="border-top pt-3 mt-4">
                  <small className="text-muted">
                    Certificate ID: {selectedCertificate.attempt_id}
                  </small>
                </div>
              </div>
              <div className="text-center mt-3">
                <button className="btn btn-primary">
                  <i className="far fa-download me-2"></i>
                  Download Certificate
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .skill-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 2000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
          background: rgba(15, 23, 42, 0.56);
          backdrop-filter: blur(2px);
        }

        .skill-modal-card {
          width: min(100%, 520px);
          max-height: min(86vh, 900px);
          overflow-y: auto;
          background: #ffffff;
          border-radius: 16px;
          border: 1px solid #e9ecef;
          box-shadow: 0 24px 72px rgba(2, 6, 23, 0.25);
        }

        .skill-modal-lg {
          width: min(100%, 760px);
        }

        .skill-modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 16px 20px;
          border-bottom: 1px solid #e9ecef;
          position: sticky;
          top: 0;
          background: #fff;
          z-index: 1;
        }

        .skill-modal-body {
          padding: 20px;
        }

        .skill-modal-close {
          width: 34px;
          height: 34px;
          border: 1px solid #d1d5db;
          border-radius: 50%;
          background: #ffffff;
          color: #4b5563;
          line-height: 1;
          font-size: 16px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .skill-modal-close:hover {
          background: #111827;
          border-color: #111827;
          color: #ffffff;
        }

        .certificate-icon {
          font-size: 72px;
        }

        .assessment-question-card {
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          padding: 16px;
          background: #f8fafc;
        }

        .assessment-option {
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          padding: 10px 12px 10px 34px;
          background: #ffffff;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }

        .assessment-option:hover {
          border-color: #93c5fd;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.12);
        }

        @media (max-width: 576px) {
          .skill-modal-backdrop {
            padding: 10px;
          }

          .skill-modal-body {
            padding: 16px;
          }

          .skill-modal-header {
            padding: 14px 16px;
          }
        }
      `}</style>
    </div>
  );
}
