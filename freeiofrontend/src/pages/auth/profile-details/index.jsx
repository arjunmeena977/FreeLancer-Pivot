import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import MetaComponent from "@/components/common/MetaComponent";
import { API, EndPoint } from "@/Common/ServerAPI";

const metadata = {
  title: "Profile Details - Freeio",
};

export default function ProfileDetailsPage() {
  const navigate = useNavigate();

  // Get user from localStorage
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [formData, setFormData] = useState({
    title: "",
    bio: "",
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error when user types
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  // Validate form
  const validate = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = "Please write a one line description about yourself";
    }
    if (!formData.bio.trim()) {
      newErrors.bio = "Please describe yourself";
    } else if (formData.bio.trim().length < 50) {
      newErrors.bio = "Description should be at least 50 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle back
  const handleBack = () => {
    navigate("/language-date");
  };

  // Handle next
  const handleNext = async () => {
    if (!validate()) return;

    setIsSubmitting(true);
    setApiError("");

    try {
      const accessToken = localStorage.getItem("access_token");

      if (!accessToken) {
        setApiError("Session expired. Please login again.");
        navigate("/login");
        return;
      }

      // Call profile details API
      const response = await fetch(`${API.BaseUrl}${EndPoint.onboardingProfileDetails}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          title: formData.title,
          bio: formData.bio
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to save profile details");
      }

      // Save profile details to localStorage as backup
      const profileDetails = {
        title: formData.title,
        bio: formData.bio,
      };
      localStorage.setItem("profileDetails", JSON.stringify(profileDetails));

      // Navigate to email verification page
      navigate("/email-verification");
    } catch (error) {
      console.error("Error saving profile details:", error);
      setApiError(error.message || "Failed to save profile details. Please try again.");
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
                <h2 className="title mb0">Profile details</h2>
              </div>
            </div>
          </div>

          {/* Profile Details Form */}
          <div className="row wow fadeInUp" data-wow-delay="300ms">
            <div className="col-lg-7 col-md-9 mx-auto">
              <div className="bgc-white p50 p30-sm default-box-shadow1 bdrs12">

                {/* Icon and Title */}
                <div className="text-center mb40">
                  <div className="profile-icon-wrapper d-inline-flex align-items-center justify-content-center position-relative mb20">
                    <div
                      className="icon-box d-flex align-items-center justify-content-center"
                      style={{
                        width: "80px",
                        height: "80px",
                        border: "3px solid #1565C0",
                        borderRadius: "12px",
                        backgroundColor: "#fff",
                      }}
                    >
                      <i className="flaticon-user" style={{ fontSize: "40px", color: "#1565C0" }} />
                    </div>
                    <div
                      className="info-badge position-absolute d-flex align-items-center justify-content-center"
                      style={{
                        top: "-5px",
                        right: "-5px",
                        width: "28px",
                        height: "28px",
                        backgroundColor: "#1565C0",
                        borderRadius: "50%",
                        border: "3px solid #fff",
                      }}
                    >
                      <i className="fas fa-info text-white" style={{ fontSize: "12px" }} />
                    </div>
                  </div>
                  <h4 className="mb10">Tell us a bit about yourself</h4>
                  <p className="text-muted fz15 mb0">
                    Fill out your profile for clients to better understand your services.
                  </p>
                </div>

                {/* What do you do */}
                <div className="mb30">
                  <label className="form-label fw600 dark-color mb10">
                    What do you do?
                  </label>
                  <p className="text-muted fz14 mb15">
                    Write a one line description about yourself.
                  </p>
                  <input
                    type="text"
                    name="title"
                    className={`form-control ${errors.title ? "is-invalid" : ""}`}
                    placeholder="e.g. Data Scientist"
                    value={formData.title}
                    onChange={handleChange}
                    style={{
                      padding: "12px 20px",
                      fontSize: "15px",
                    }}
                  />
                  {errors.title && (
                    <small className="text-danger mt5 d-block">{errors.title}</small>
                  )}
                </div>

                {/* Describe yourself */}
                <div className="mb50">
                  <label className="form-label fw600 dark-color mb10">
                    Describe yourself
                  </label>
                  <textarea
                    name="bio"
                    className={`form-control ${errors.bio ? "is-invalid" : ""}`}
                    rows="6"
                    placeholder="Describe your top skills, strengths, and experiences. Provide more detail on the services you offer, things you're interested in working on, and what you like to do."
                    value={formData.bio}
                    onChange={handleChange}
                    style={{
                      padding: "15px 20px",
                      fontSize: "15px",
                      resize: "vertical",
                    }}
                  />
                  {errors.bio && (
                    <small className="text-danger mt5 d-block">{errors.bio}</small>
                  )}
                  <div className="text-end mt10">
                    <small className="text-muted fz13">
                      {formData.bio.length} characters (min. 50 required)
                    </small>
                  </div>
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
                    }}
                  >
                    <i className="fal fa-arrow-left-long me-2" />
                    Back
                  </button>
                  <button
                    className="ud-btn btn-thm default-box-shadow2 bdrs8"
                    type="button"
                    onClick={handleNext}
                    disabled={isSubmitting}
                    style={{
                      minWidth: "120px",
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
      </section>
    </>
  );
}
