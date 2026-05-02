import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import MetaComponent from "@/components/common/MetaComponent";
import { API, EndPoint } from "@/Common/ServerAPI";

const metadata = {
  title: "Complete Your Profile - Freeio",
};

export default function ProfileSetupPage() {
  const navigate = useNavigate();

  // Get user from localStorage
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [formData, setFormData] = useState({
    first_name: user.first_name || "",
    last_name: user.last_name || "",
    profile_photo: null,
  });

  const [profilePreview, setProfilePreview] = useState(null);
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

  // Handle file upload
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        setErrors((prev) => ({ ...prev, profile_photo: "Please upload an image file" }));
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setErrors((prev) => ({ ...prev, profile_photo: "Image size should be less than 5MB" }));
        return;
      }

      setFormData((prev) => ({ ...prev, profile_photo: file }));

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePreview(reader.result);
      };
      reader.readAsDataURL(file);

      // Clear error
      setErrors((prev) => ({ ...prev, profile_photo: "" }));
    }
  };

  // Validate form
  const validate = () => {
    const newErrors = {};

    if (!formData.first_name.trim()) {
      newErrors.first_name = "First name is required";
    }
    if (!formData.last_name.trim()) {
      newErrors.last_name = "Last name is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle back
  const handleBack = () => {
    navigate("/connect-profile");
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

      // Call name update API
      const response = await fetch(`${API.BaseUrl}${EndPoint.onboardingName}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          first_name: formData.first_name,
          last_name: formData.last_name
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to update name");
      }

      // Update user data in localStorage
      const updatedUser = {
        ...user,
        first_name: formData.first_name,
        last_name: formData.last_name,
      };
      localStorage.setItem("user", JSON.stringify(updatedUser));

      // If profile photo exists, upload it first
      if (formData.profile_photo) {
        try {
          const photoFormData = new FormData();
          photoFormData.append("profile_picture", formData.profile_photo);

          const uploadResponse = await fetch(`${API.BaseUrl}${EndPoint.onboardingProfilePhotoUpload}`, {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${accessToken}`
              // Content-Type is not set for FormData, browser sets it automatically with boundary
            },
            body: photoFormData
          });

          const uploadData = await uploadResponse.json();

          if (!uploadResponse.ok) {
            console.warn("Photo upload failed:", uploadData.error);
            // We don't block the flow if photo upload fails, but we could show a warning
            // setApiError("Photo upload failed: " + (uploadData.error || "Unknown error"));
            // return; 
          } else if (uploadData.data && uploadData.data.photo_url) {
            // Successfully uploaded, now update the user profile with the URL
            // Note: The backend upload might return the URL which we can then save/associate

            // Let's also verify if we need to call updateProfilePhoto separately or if the upload endpoint handles it.
            // Based on previous code, there is an 'updateProfilePhoto' endpoint which takes a URL.
            // However, usually the upload endpoint should return the URL and we might want to store it in DB using another call OR the upload endpoint itself updates the user record.
            // Looking at my backend implementation: 
            // "static async uploadProfilePhoto(req, res)" -> returns { data: { photo_url: ... } }
            // It does NOT seem to update the user record in DB automatically in the code I wrote (it just returns the URL).
            // So I definitely need to call the PUT /profile-photo endpoint with this URL.

            const photoUrl = uploadData.data.photo_url;

            const updatePhotoResponse = await fetch(`${API.BaseUrl}${EndPoint.onboardingProfilePhoto}`, {
              method: "PUT",
              headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${accessToken}`
              },
              body: JSON.stringify({ photo_url: photoUrl })
            });

            if (!updatePhotoResponse.ok) {
              console.warn("Failed to link photo to profile");
            }
          }
        } catch (uploadErr) {
          console.error("Error uploading photo:", uploadErr);
        }
      }

      // Navigate to language and date page
      navigate("/language-date");
    } catch (error) {
      console.error("Error updating name:", error);
      setApiError(error.message || "Failed to update name. Please try again.");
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
            <div className="col-lg-6 m-auto wow fadeInUp" data-wow-delay="300ms">
              <div className="main-title text-center mb40">
                <h2 className="title">Complete Your Profile</h2>
                <p className="paragraph">
                  Add your details to build a professional profile
                </p>
              </div>
            </div>
          </div>

          {/* Profile Setup Form */}
          <div className="row wow fadeInUp" data-wow-delay="300ms">
            <div className="col-lg-6 col-md-8 mx-auto">
              <div className="bgc-white p50 p30-sm default-box-shadow1 bdrs12">

                {/* Progress Indicator */}
                <div className="text-center mb40">
                  <div className="d-flex justify-content-center align-items-center mb20">
                    <div className="step-circle completed me-2">
                      <i className="fas fa-check" />
                    </div>
                    <div className="step-line completed" />
                    <div className="step-circle completed me-2">
                      <i className="fas fa-check" />
                    </div>
                    <div className="step-line completed" />
                    <div className="step-circle completed me-2">
                      <i className="fas fa-check" />
                    </div>
                    <div className="step-line active" />
                    <div className="step-circle active">4</div>
                  </div>
                  <p className="text-muted mb0">Step 4 of 6</p>
                </div>

                {/* Profile Photo Upload */}
                <div className="text-center mb40">
                  <div className="profile-photo-wrapper position-relative d-inline-block">
                    <div
                      className="profile-photo-box d-flex align-items-center justify-content-center position-relative"
                      style={{
                        width: "200px",
                        height: "200px",
                        border: "3px solid #e9ecef",
                        borderRadius: "12px",
                        backgroundColor: "#f8f9fa",
                        overflow: "hidden",
                      }}
                    >
                      {profilePreview ? (
                        <img
                          src={profilePreview}
                          alt="Profile Preview"
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      ) : (
                        <i className="flaticon-user" style={{ fontSize: "80px", color: "#6c757d" }} />
                      )}
                    </div>

                    {/* Camera Icon Button */}
                    <label
                      htmlFor="profilePhotoInput"
                      className="profile-photo-upload-btn position-absolute d-flex align-items-center justify-content-center"
                      style={{
                        bottom: "0",
                        right: "0",
                        width: "50px",
                        height: "50px",
                        backgroundColor: "#1565C0",
                        borderRadius: "50%",
                        cursor: "pointer",
                        border: "4px solid #fff",
                        boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
                      }}
                    >
                      <i className="fas fa-camera text-white fz20" />
                    </label>
                    <input
                      type="file"
                      id="profilePhotoInput"
                      accept="image/*"
                      onChange={handleFileChange}
                      style={{ display: "none" }}
                    />
                  </div>
                  {errors.profile_photo && (
                    <div className="mt-2">
                      <small className="text-danger">{errors.profile_photo}</small>
                    </div>
                  )}
                  <p className="text-muted mt-3 mb-0 fz14">
                    Click the camera icon to upload your profile photo (Optional)
                  </p>
                </div>

                {/* Name Section */}
                <div className="mb30">
                  <h5 className="mb10">What is your name?</h5>
                  <p className="text-muted fz14">
                    Please use your real name as this will be required for identity verification.
                  </p>
                </div>

                {/* First Name */}
                <div className="mb25">
                  <label className="form-label fw500 dark-color">First name</label>
                  <input
                    type="text"
                    name="first_name"
                    className={`form-control ${errors.first_name ? "is-invalid" : ""}`}
                    placeholder="Enter your first name"
                    value={formData.first_name}
                    onChange={handleChange}
                  />
                  {errors.first_name && (
                    <small className="text-danger">{errors.first_name}</small>
                  )}
                </div>

                {/* Last Name */}
                <div className="mb40">
                  <label className="form-label fw500 dark-color">Last name</label>
                  <input
                    type="text"
                    name="last_name"
                    className={`form-control ${errors.last_name ? "is-invalid" : ""}`}
                    placeholder="Enter your last name"
                    value={formData.last_name}
                    onChange={handleChange}
                  />
                  {errors.last_name && (
                    <small className="text-danger">{errors.last_name}</small>
                  )}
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
