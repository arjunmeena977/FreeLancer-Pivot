import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import MetaComponent from "@/components/common/MetaComponent";
import { API, EndPoint } from "@/Common/ServerAPI";

const metadata = {
  title: "Additional Information - Freeio",
};

// Common languages list
const commonLanguages = [
  "English", "Spanish", "French", "German", "Chinese", "Japanese",
  "Korean", "Arabic", "Hindi", "Portuguese", "Russian", "Italian",
  "Dutch", "Turkish", "Swedish", "Polish", "Vietnamese", "Thai",
  "Indonesian", "Greek", "Hebrew", "Czech", "Danish", "Finnish"
];

export default function LanguageDatePage() {
  const navigate = useNavigate();

  // Get user from localStorage
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [languages, setLanguages] = useState([]);
  const [languageInput, setLanguageInput] = useState("");
  const [showLanguageSuggestions, setShowLanguageSuggestions] = useState(false);
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");

  // Filter language suggestions
  const getLanguageSuggestions = () => {
    if (!languageInput.trim()) return [];
    return commonLanguages.filter(
      lang =>
        lang.toLowerCase().includes(languageInput.toLowerCase()) &&
        !languages.includes(lang)
    );
  };

  // Add language
  const addLanguage = (lang) => {
    if (!languages.includes(lang)) {
      setLanguages([...languages, lang]);
      setLanguageInput("");
      setShowLanguageSuggestions(false);
      if (errors.languages) {
        setErrors((prev) => ({ ...prev, languages: "" }));
      }
    }
  };

  // Remove language
  const removeLanguage = (lang) => {
    setLanguages(languages.filter(l => l !== lang));
  };

  // Handle language input change
  const handleLanguageInputChange = (e) => {
    setLanguageInput(e.target.value);
    setShowLanguageSuggestions(true);
  };

  // Handle language input key press
  const handleLanguageKeyPress = (e) => {
    if (e.key === "Enter" && languageInput.trim()) {
      e.preventDefault();
      addLanguage(languageInput.trim());
    }
  };

  // Handle date change
  const handleDateChange = (e) => {
    setDateOfBirth(e.target.value);
    if (errors.dateOfBirth) {
      setErrors((prev) => ({ ...prev, dateOfBirth: "" }));
    }
  };

  // Validate age (must be 16+)
  const validateAge = (dob) => {
    const today = new Date();
    const birthDate = new Date(dob);
    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      return age - 1 >= 16;
    }
    return age >= 16;
  };

  // Validate form
  const validate = () => {
    const newErrors = {};

    if (languages.length === 0) {
      newErrors.languages = "Please add at least one language";
    }
    if (!dateOfBirth) {
      newErrors.dateOfBirth = "Please enter your date of birth";
    } else if (!validateAge(dateOfBirth)) {
      newErrors.dateOfBirth = "You must be at least 16 years old to use Freelancer";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle back
  const handleBack = () => {
    navigate("/profile-setup");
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

      // Call languages API
      const languagesPayload = languages.map(lang => ({
        language_name: lang,
        proficiency_level: "conversational" // Default proficiency
      }));

      const langResponse = await fetch(`${API.BaseUrl}${EndPoint.onboardingLanguages}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${accessToken}`
        },
        body: JSON.stringify({ languages: languagesPayload })
      });

      const langData = await langResponse.json();

      if (!langResponse.ok) {
        throw new Error(langData.error || "Failed to save languages");
      }

      // Call date of birth API
      const dobResponse = await fetch(`${API.BaseUrl}${EndPoint.onboardingDateOfBirth}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${accessToken}`
        },
        body: JSON.stringify({ date_of_birth: dateOfBirth })
      });

      const dobData = await dobResponse.json();

      if (!dobResponse.ok) {
        throw new Error(dobData.error || "Failed to save date of birth");
      }

      // Save to localStorage as backup
      const additionalInfo = {
        languages: languages,
        dateOfBirth: dateOfBirth,
      };
      localStorage.setItem("additionalInfo", JSON.stringify(additionalInfo));

      // Navigate to profile details page
      navigate("/profile-details");
    } catch (error) {
      console.error("Error saving additional info:", error);
      setApiError(error.message || "Failed to save information. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const suggestions = getLanguageSuggestions();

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
                <h2 className="title mb0">Additional information</h2>
              </div>
            </div>
          </div>

          {/* Language and DOB Form */}
          <div className="row wow fadeInUp" data-wow-delay="300ms">
            <div className="col-lg-7 col-md-9 mx-auto">
              <div className="bgc-white p50 p30-sm default-box-shadow1 bdrs12">

                {/* Language Icon */}
                <div className="mb30">
                  <div className="language-icon-wrapper mb20">
                    <div
                      className="icon-box d-inline-flex align-items-center justify-content-center"
                      style={{
                        width: "70px",
                        height: "70px",
                        border: "3px solid #1565C0",
                        borderRadius: "12px",
                        backgroundColor: "#fff",
                      }}
                    >
                      <i className="fas fa-globe" style={{ fontSize: "32px", color: "#1565C0" }} />
                    </div>
                  </div>

                  <h4 className="mb10">What languages do you speak?</h4>
                  <p className="text-muted fz15 mb20">
                    We will use this to help match you with clients who are fluent in these languages.
                  </p>

                  {/* Selected Languages */}
                  {languages.length > 0 && (
                    <div className="selected-languages-container mb15 p15 bdrs8" style={{ backgroundColor: "#f8f9fa", border: "1px solid #e9ecef" }}>
                      {languages.map((lang, index) => (
                        <span
                          key={index}
                          className="language-tag d-inline-flex align-items-center bdrs20 px15 py8 me10 mb10"
                          style={{
                            backgroundColor: "#fff",
                            border: "1px solid #e9ecef",
                          }}
                        >
                          <span className="me-2">{lang}</span>
                          <i
                            className="fas fa-times cursor-pointer"
                            onClick={() => removeLanguage(lang)}
                            style={{ cursor: "pointer", color: "#6c757d", fontSize: "12px" }}
                          />
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Language Input */}
                  <div className="position-relative">
                    <input
                      type="text"
                      className={`form-control ${errors.languages ? "is-invalid" : ""}`}
                      placeholder="Type a language and press Enter"
                      value={languageInput}
                      onChange={handleLanguageInputChange}
                      onKeyPress={handleLanguageKeyPress}
                      onFocus={() => setShowLanguageSuggestions(true)}
                      style={{
                        padding: "12px 20px",
                        fontSize: "15px",
                      }}
                    />

                    {/* Language Suggestions Dropdown */}
                    {showLanguageSuggestions && suggestions.length > 0 && (
                      <div
                        className="language-suggestions position-absolute w-100 bdrs8 bgc-white default-box-shadow1 mt5"
                        style={{
                          maxHeight: "200px",
                          overflowY: "auto",
                          zIndex: 10,
                          border: "1px solid #e9ecef",
                        }}
                      >
                        {suggestions.map((lang, index) => (
                          <div
                            key={index}
                            className="suggestion-item p12 cursor-pointer"
                            onClick={() => addLanguage(lang)}
                            style={{
                              cursor: "pointer",
                              borderBottom: index < suggestions.length - 1 ? "1px solid #f1f1f1" : "none",
                            }}
                            onMouseEnter={(e) => e.target.style.backgroundColor = "#f8f9fa"}
                            onMouseLeave={(e) => e.target.style.backgroundColor = "#fff"}
                          >
                            {lang}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  {errors.languages && (
                    <small className="text-danger mt5 d-block">{errors.languages}</small>
                  )}
                </div>

                {/* Date of Birth */}
                <div className="mb50">
                  <h4 className="mb10">When were you born?</h4>
                  <p className="text-muted fz15 mb20">
                    You need to be at least 16 years old to use Freelancer. This information will be used for verification and will be kept confidential.
                  </p>

                  <div className="position-relative">
                    <input
                      type="date"
                      className={`form-control ${errors.dateOfBirth ? "is-invalid" : ""}`}
                      placeholder="MM/DD/YYYY"
                      value={dateOfBirth}
                      onChange={handleDateChange}
                      max={new Date().toISOString().split('T')[0]}
                      style={{
                        padding: "12px 20px",
                        fontSize: "15px",
                      }}
                    />
                    {errors.dateOfBirth && (
                      <div className="d-flex align-items-center mt10">
                        <i className="fas fa-exclamation-circle text-danger me-2" />
                        <small className="text-danger">{errors.dateOfBirth}</small>
                      </div>
                    )}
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
                      padding: "12px 30px",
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
      </section>
    </>
  );
}
