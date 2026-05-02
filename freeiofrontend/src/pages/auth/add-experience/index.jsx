import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import MetaComponent from "@/components/common/MetaComponent";
import { API, EndPoint } from "@/Common/ServerAPI";

const metadata = {
  title: "Add Experience - Freeio",
};

export default function AddExperiencePage() {
  const navigate = useNavigate();

  // Get user from localStorage
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [experiences, setExperiences] = useState([
    {
      id: 1,
      title: "",
      company: "",
      startDate: "",
      endDate: "",
      isCurrentRole: false,
    }
  ]);

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");

  // Handle input change for a specific experience
  const handleInputChange = (id, field, value) => {
    setExperiences(experiences.map(exp =>
      exp.id === id ? { ...exp, [field]: value } : exp
    ));

    // Clear error for this field
    if (errors[`${id}_${field}`]) {
      const newErrors = { ...errors };
      delete newErrors[`${id}_${field}`];
      setErrors(newErrors);
    }
  };

  // Handle current role checkbox
  const handleCurrentRoleChange = (id) => {
    setExperiences(experiences.map(exp =>
      exp.id === id ? { ...exp, isCurrentRole: !exp.isCurrentRole, endDate: !exp.isCurrentRole ? "" : exp.endDate } : exp
    ));
  };

  // Add another experience
  const handleAddAnother = () => {
    const newId = Math.max(...experiences.map(exp => exp.id)) + 1;
    setExperiences([...experiences, {
      id: newId,
      title: "",
      company: "",
      startDate: "",
      endDate: "",
      isCurrentRole: false,
    }]);
  };

  // Remove experience
  const handleRemoveExperience = (id) => {
    if (experiences.length > 1) {
      setExperiences(experiences.filter(exp => exp.id !== id));
    }
  };

  // Validate form
  const validate = () => {
    const newErrors = {};

    experiences.forEach(exp => {
      if (!exp.title.trim()) {
        newErrors[`${exp.id}_title`] = "Title is required";
      }
      if (!exp.company.trim()) {
        newErrors[`${exp.id}_company`] = "Company is required";
      }
      if (!exp.startDate) {
        newErrors[`${exp.id}_startDate`] = "Start date is required";
      }
      if (!exp.isCurrentRole && !exp.endDate) {
        newErrors[`${exp.id}_endDate`] = "End date is required";
      }
      if (exp.startDate && exp.endDate && new Date(exp.endDate) < new Date(exp.startDate)) {
        newErrors[`${exp.id}_endDate`] = "End date must be after start date";
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle back
  const handleBack = () => {
    navigate("/membership");
  };

  // Handle skip
  const handleSkip = async () => {
    setIsSubmitting(true);
    setApiError("");
    try {
      const accessToken = localStorage.getItem("access_token");
      if (!accessToken) {
        navigate("/login");
        return;
      }

      const response = await fetch(`${API.BaseUrl}${EndPoint.onboardingWorkExperienceSkip}`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${accessToken}`
        }
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to skip work experience");
      }

      navigate("/add-references");
    } catch (error) {
      console.error("Error skipping work experience:", error);
      setApiError(error.message || "Failed to proceed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle next
  const handleNext = async () => {
    if (!validate()) return;

    setIsSubmitting(true);
    setApiError("");

    try {
      const accessToken = localStorage.getItem("access_token");
      if (!accessToken) {
        navigate("/login");
        return;
      }

      // Map to backend fields
      const experiencesPayload = experiences.map(exp => ({
        company_name: exp.company,
        job_title: exp.title,
        start_date: exp.startDate,
        end_date: exp.isCurrentRole ? null : exp.endDate,
        is_current: exp.isCurrentRole,
        description: "", // Currently no description field in UI
        skills_used: []
      }));

      const response = await fetch(`${API.BaseUrl}${EndPoint.onboardingWorkExperience}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${accessToken}`
        },
        body: JSON.stringify({ experiences: experiencesPayload })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to save work experience");
      }

      // Save to localStorage as backup
      localStorage.setItem("userExperiences", JSON.stringify(experiences));

      navigate("/add-references");
    } catch (error) {
      console.error("Error saving work experience:", error);
      setApiError(error.message || "Failed to save information. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <MetaComponent meta={metadata} />

      <section className="our-register pt60 pb60">
        <div className="container">
          {/* Header */}
          <div className="row">
            <div className="col-lg-8 m-auto wow fadeInUp" data-wow-delay="300ms">
              <div className="main-title text-center mb50">
                <div className="profile-header-bar w-100 mb30" style={{
                  backgroundColor: "#1565C0",
                  height: "4px",
                  borderRadius: "2px",
                }}></div>
                <h2 className="title mb0">Add experience</h2>
              </div>
            </div>
          </div>

          {/* Add Experience Form */}
          <div className="row wow fadeInUp" data-wow-delay="300ms">
            <div className="col-lg-8 col-md-10 mx-auto">
              <div className="bgc-white p50 p30-sm default-box-shadow1 bdrs12">

                {/* Title */}
                <div className="mb30">
                  <h4 className="mb10">Add your experience</h4>
                  <p className="text-muted fz15 mb0">
                    You can change and add more experience later in your profile page.
                  </p>
                </div>

                {/* Experience Forms */}
                {experiences.map((exp, index) => (
                  <div key={exp.id} className="experience-form-wrapper mb40">
                    {index > 0 && <hr className="mb30" />}

                    <div className="row">
                      {/* Title */}
                      <div className="col-md-6 mb20">
                        <label className="form-label fw500 dark-color">Title</label>
                        <input
                          type="text"
                          className={`form-control ${errors[`${exp.id}_title`] ? "is-invalid" : ""}`}
                          placeholder="Enter your position or title"
                          value={exp.title}
                          onChange={(e) => handleInputChange(exp.id, "title", e.target.value)}
                          style={{
                            padding: "12px 20px",
                            fontSize: "15px",
                          }}
                        />
                        {errors[`${exp.id}_title`] && (
                          <small className="text-danger mt5 d-block">{errors[`${exp.id}_title`]}</small>
                        )}
                      </div>

                      {/* Company */}
                      <div className="col-md-6 mb20">
                        <label className="form-label fw500 dark-color">Company</label>
                        <input
                          type="text"
                          className={`form-control ${errors[`${exp.id}_company`] ? "is-invalid" : ""}`}
                          placeholder="Enter company name"
                          value={exp.company}
                          onChange={(e) => handleInputChange(exp.id, "company", e.target.value)}
                          style={{
                            padding: "12px 20px",
                            fontSize: "15px",
                          }}
                        />
                        {errors[`${exp.id}_company`] && (
                          <small className="text-danger mt5 d-block">{errors[`${exp.id}_company`]}</small>
                        )}
                      </div>

                      {/* Start Date */}
                      <div className="col-md-6 mb20">
                        <label className="form-label fw500 dark-color">Start date</label>
                        <input
                          type="date"
                          className={`form-control ${errors[`${exp.id}_startDate`] ? "is-invalid" : ""}`}
                          placeholder="MM/DD/YYYY"
                          value={exp.startDate}
                          onChange={(e) => handleInputChange(exp.id, "startDate", e.target.value)}
                          max={new Date().toISOString().split('T')[0]}
                          style={{
                            padding: "12px 20px",
                            fontSize: "15px",
                          }}
                        />
                        {errors[`${exp.id}_startDate`] && (
                          <small className="text-danger mt5 d-block">{errors[`${exp.id}_startDate`]}</small>
                        )}
                      </div>

                      {/* End Date */}
                      <div className="col-md-6 mb20">
                        <label className="form-label fw500 dark-color">End date</label>
                        <input
                          type="date"
                          className={`form-control ${errors[`${exp.id}_endDate`] ? "is-invalid" : ""}`}
                          placeholder="MM/DD/YYYY"
                          value={exp.endDate}
                          onChange={(e) => handleInputChange(exp.id, "endDate", e.target.value)}
                          disabled={exp.isCurrentRole}
                          max={new Date().toISOString().split('T')[0]}
                          style={{
                            padding: "12px 20px",
                            fontSize: "15px",
                            backgroundColor: exp.isCurrentRole ? "#f8f9fa" : "#fff",
                          }}
                        />
                        {errors[`${exp.id}_endDate`] && (
                          <small className="text-danger mt5 d-block">{errors[`${exp.id}_endDate`]}</small>
                        )}
                      </div>

                      {/* Current Role Checkbox */}
                      <div className="col-12 mb20">
                        <div className="form-check">
                          <input
                            type="checkbox"
                            className="form-check-input"
                            id={`currentRole_${exp.id}`}
                            checked={exp.isCurrentRole}
                            onChange={() => handleCurrentRoleChange(exp.id)}
                          />
                          <label className="form-check-label" htmlFor={`currentRole_${exp.id}`}>
                            I'm currently working in this role
                          </label>
                        </div>
                      </div>

                      {/* Remove Button */}
                      {experiences.length > 1 && (
                        <div className="col-12">
                          <button
                            className="btn btn-link text-danger p-0"
                            type="button"
                            onClick={() => handleRemoveExperience(exp.id)}
                            style={{
                              fontSize: "14px",
                              textDecoration: "none",
                            }}
                          >
                            <i className="fas fa-times me-2" />
                            Remove this experience
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {/* Add Another Role Button */}
                <div className="mb40">
                  <button
                    className="btn btn-link p-0"
                    type="button"
                    onClick={handleAddAnother}
                    style={{
                      color: "#1565C0",
                      fontSize: "15px",
                      textDecoration: "none",
                      fontWeight: "500",
                    }}
                  >
                    <i className="fas fa-plus-circle me-2" />
                    Add another role
                  </button>
                </div>

                {/* API Error Message */}
                {apiError && (
                  <div className="alert alert-danger mt20" role="alert">
                    <i className="fas fa-exclamation-circle me-2" />
                    {apiError}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="d-flex justify-content-between align-items-center mt30">
                  <button
                    className="ud-btn btn-white2 bdrs8"
                    type="button"
                    onClick={handleBack}
                    disabled={isSubmitting}
                    style={{
                      border: "2px solid #e9ecef",
                      minWidth: "120px",
                      padding: "12px 30px",
                    }}
                  >
                    <i className="fal fa-arrow-left-long me-2" />
                    Back
                  </button>
                  <div className="d-flex gap-3 align-items-center">
                    <button
                      className="btn-link text-decoration-none"
                      type="button"
                      onClick={handleSkip}
                      disabled={isSubmitting}
                      style={{
                        color: "#1565C0",
                        fontSize: "16px",
                        fontWeight: "500",
                        border: "none",
                        background: "none",
                        cursor: isSubmitting ? "not-allowed" : "pointer",
                      }}
                    >
                      Skip
                    </button>
                    <button
                      className="ud-btn btn-thm default-box-shadow2 bdrs8"
                      type="button"
                      onClick={handleNext}
                      disabled={isSubmitting}
                      style={{
                        minWidth: "120px",
                        padding: "12px 30px",
                      }}
                    >
                      {isSubmitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" />
                          Saving...
                        </>
                      ) : (
                        <>
                          Next
                          <i className="fal fa-arrow-right-long ms-2" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
