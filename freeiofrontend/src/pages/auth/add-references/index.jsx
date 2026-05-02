import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import MetaComponent from "@/components/common/MetaComponent";
import { API, EndPoint } from "@/Common/ServerAPI";

const metadata = {
  title: "Add Your References - Freeio",
};

export default function AddReferencesPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sentReferences, setSentReferences] = useState([]);
  const [personalMessage, setPersonalMessage] = useState("");
  const [showMessage, setShowMessage] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);

  // Load sent references on mount
  React.useEffect(() => {
    const savedRefs = JSON.parse(localStorage.getItem("userReferences") || "[]");
    setSentReferences(savedRefs);
  }, []);

  // Generate personal message when email is entered
  React.useEffect(() => {
    if (email.length > 0 && !showMessage) {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const firstName = localStorage.getItem("userFirstName") || user.first_name || "";
      const lastName = localStorage.getItem("userLastName") || user.last_name || "";
      const userName = `${firstName} ${lastName}`.trim() || "User";

      const defaultMessage = `Hi! I'm applying for jobs on Freelancer and I was hoping you could provide a reference based on our time working together. It would help me a lot to have you as a reference.\n\nThank you!\n${userName}`;
      setPersonalMessage(defaultMessage);
      setShowMessage(true);
    }
    if (email.length === 0) {
      setShowMessage(false);
    }
  }, [email]);

  // Validate email format
  const isValidEmail = (email) => {
    return /^\S+@\S+\.\S+$/.test(email);
  };

  // Handle email change
  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    if (error) {
      setError("");
    }
  };

  // Handle send - save reference and stay on page
  const handleSend = async () => {
    const emailTrimmed = email.trim();

    if (!emailTrimmed) {
      setError("Please enter an email address");
      return;
    }

    if (!isValidEmail(emailTrimmed)) {
      setError("Please enter a valid email address");
      return;
    }

    if (!personalMessage.trim()) {
      setError("Please include a personal message");
      return;
    }

    setIsSending(true);
    setError("");

    try {
      const accessToken = localStorage.getItem("access_token");
      if (!accessToken) {
        navigate("/login");
        return;
      }

      const response = await fetch(`${API.BaseUrl}${EndPoint.onboardingReferences}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          reference_email: emailTrimmed,
          personal_message: personalMessage
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to send reference request");
      }

      // Save to sent references locally for display
      const existingReferences = JSON.parse(localStorage.getItem("userReferences") || "[]");
      existingReferences.push(emailTrimmed);
      localStorage.setItem("userReferences", JSON.stringify(existingReferences));

      setSentReferences(existingReferences);
      setEmail("");
      setPersonalMessage("");
      setShowMessage(false);
    } catch (error) {
      console.error("Error sending reference:", error);
      setError(error.message || "Failed to send reference. Please try again.");
    } finally {
      setIsSending(false);
    }
  };

  // Handle key press
  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSend();
    }
  };

  // Handle back
  const handleBack = () => {
    navigate(-1);
  };

  // Handle finish - go to dashboard
  const handleFinish = async () => {
    setIsFinishing(true);
    setError("");

    try {
      const accessToken = localStorage.getItem("access_token");
      if (!accessToken) {
        navigate("/login");
        return;
      }

      const response = await fetch(`${API.BaseUrl}${EndPoint.onboardingComplete}`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${accessToken}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to complete onboarding");
      }

      // Final redirect to dashboard
      navigate("/freelancer-dashboard");
    } catch (error) {
      console.error("Error finishing onboarding:", error);
      setError(error.message || "Failed to finalize onboarding. Please try again.");
    } finally {
      setIsFinishing(false);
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
                <h2 className="title mb0">Add your references</h2>
              </div>
            </div>
          </div>

          {/* Add References Form */}
          <div className="row wow fadeInUp" data-wow-delay="300ms">
            <div className="col-lg-7 col-md-9 mx-auto">
              <div className="bgc-white p50 p30-sm default-box-shadow1 bdrs12">

                {/* Description */}
                <div className="mb30">
                  <h4 className="mb15">Request a reference</h4>
                  <p className="text-muted fz15 mb0">
                    Invite your past employers to write a message about working with you. References will be displayed on your profile to build trust with potential clients.
                  </p>
                </div>

                {/* Email Input */}
                <div className="mb20">
                  <input
                    type="email"
                    className={`form-control ${error ? "is-invalid" : ""}`}
                    placeholder="Enter email addresses"
                    value={email}
                    onChange={handleEmailChange}
                    onKeyPress={handleKeyPress}
                    style={{
                      padding: "12px 20px",
                      fontSize: "15px",
                    }}
                  />
                  {error && (
                    <small className="text-danger mt5 d-block">{error}</small>
                  )}
                </div>

                {/* Personal Message - Shows when user starts typing */}
                {showMessage && (
                  <div className="mb30">
                    <label className="form-label fw500 dark-color mb10">
                      Personal message
                    </label>
                    <textarea
                      className="form-control"
                      rows="8"
                      value={personalMessage}
                      onChange={(e) => setPersonalMessage(e.target.value)}
                      style={{
                        padding: "15px 20px",
                        fontSize: "15px",
                        resize: "vertical",
                      }}
                    />
                    <small className="text-muted mt5 d-block">
                      Customize this message to make it more personal
                    </small>
                  </div>
                )}

                {/* Sent References */}
                {sentReferences.length > 0 && (
                  <div className="mb30">
                    <h5 className="mb20">Sent references</h5>
                    <div className="sent-references-list">
                      {sentReferences.map((refEmail, index) => (
                        <div
                          key={index}
                          className="sent-reference-item d-flex align-items-center p15 mb10 bdrs8"
                          style={{
                            backgroundColor: "#e3f2e9",
                            border: "1px solid #1565C0",
                          }}
                        >
                          <i className="fas fa-check-circle me10" style={{ color: "#1565C0" }}></i>
                          <span className="fz15">{refEmail}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="d-flex justify-content-between align-items-center">
                  <button
                    className="ud-btn btn-white2 bdrs8"
                    type="button"
                    onClick={handleBack}
                    style={{
                      border: "2px solid #e9ecef",
                      minWidth: "120px",
                      padding: "12px 30px",
                    }}
                  >
                    Back
                  </button>
                  <div className="d-flex gap-2">
                    {showMessage && (
                      <button
                        className="ud-btn btn-thm2 bdrs8"
                        type="button"
                        onClick={handleSend}
                        disabled={isSending || isFinishing}
                        style={{
                          minWidth: "120px",
                          padding: "12px 30px",
                        }}
                      >
                        {isSending ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" />
                            Sending...
                          </>
                        ) : (
                          "Send"
                        )}
                      </button>
                    )}
                    {sentReferences.length > 0 && (
                      <button
                        className="ud-btn btn-thm default-box-shadow2 bdrs8"
                        type="button"
                        onClick={handleFinish}
                        disabled={isSending || isFinishing}
                        style={{
                          minWidth: "120px",
                          padding: "12px 30px",
                        }}
                      >
                        {isFinishing ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" />
                            Finishing...
                          </>
                        ) : (
                          "Finish"
                        )}
                      </button>
                    )}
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
