import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import MetaComponent from "@/components/common/MetaComponent";
import { API, EndPoint } from "@/Common/ServerAPI";

const metadata = {
  title: "Email Verification - Freeio",
};

export default function EmailVerificationPage() {
  const navigate = useNavigate();

  // Get user from localStorage
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userEmail = user.user_email || "";

  const [verificationCode, setVerificationCode] = useState("");
  const [isResending, setIsResending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  const [showChangeEmail, setShowChangeEmail] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [error, setError] = useState("");


  // Send verification email on component mount
  useEffect(() => {
    if (userEmail) {
      sendVerificationEmail();
    }
  }, []);

  // Send verification email
  const sendVerificationEmail = async () => {
    try {
      const accessToken = localStorage.getItem("access_token");
      if (!accessToken) {
        setError("Session expired. Please login again.");
        return;
      }

      const response = await fetch(`${API.BaseUrl}${EndPoint.onboardingEmailSendVerification}`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${accessToken}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to send verification email");
      }



    } catch (error) {
      console.error("Error sending verification email:", error);
      setError(error.message || "Failed to send verification email");
    }
  };

  // Handle resend email
  const handleResendEmail = async () => {
    setIsResending(true);
    setResendSuccess(false);
    setError("");
    setError("");

    try {
      const accessToken = localStorage.getItem("access_token");
      const response = await fetch(`${API.BaseUrl}${EndPoint.onboardingEmailResend}`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${accessToken}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to resend email");
      }



      setResendSuccess(true);
      setTimeout(() => setResendSuccess(false), 3000);
    } catch (error) {
      setError(error.message || "Failed to resend email. Please try again.");
    } finally {
      setIsResending(false);
    }
  };

  // Handle Verify
  const handleVerify = async () => {
    if (!verificationCode || verificationCode.length !== 6) {
      setError("Please enter the 6-digit verification code");
      return;
    }

    setIsVerifying(true);
    setError("");

    try {
      const accessToken = localStorage.getItem("access_token");
      const response = await fetch(`${API.BaseUrl}${EndPoint.onboardingEmailVerify}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${accessToken}`
        },
        body: JSON.stringify({ code: verificationCode })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Invalid verification code");
      }

      // Navigate to payment verification page
      navigate("/payment-verification");
    } catch (error) {
      setError(error.message || "Verification failed. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  // Handle change email
  const handleChangeEmail = async () => {
    if (!newEmail.trim() || !/^\S+@\S+\.\S+$/.test(newEmail)) {
      setError("Please enter a valid email address");
      return;
    }

    try {
      const accessToken = localStorage.getItem("access_token");
      // TODO: Implement update-email API in backend if needed
      // For now just update localStorage and resend
      const updatedUser = { ...user, user_email: newEmail };
      localStorage.setItem("user", JSON.stringify(updatedUser));

      setShowChangeEmail(false);
      setNewEmail("");
      setError("");

      // Reload or just trigger send
      sendVerificationEmail();
      setResendSuccess(true);
      setTimeout(() => setResendSuccess(false), 3000);
    } catch (error) {
      setError("Failed to update email. Please try again.");
    }
  };

  // Handle back
  const handleBack = () => {
    navigate("/language-date");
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
                <h2 className="title mb0">Email verification</h2>
              </div>
            </div>
          </div>

          {/* Email Verification Content */}
          <div className="row wow fadeInUp" data-wow-delay="300ms">
            <div className="col-lg-6 col-md-8 mx-auto">
              <div className="bgc-white p50 p30-sm default-box-shadow1 bdrs12 text-center">

                {/* Email Icon */}
                <div className="email-icon-wrapper mb40">
                  <div
                    className="email-icon-box d-inline-flex align-items-center justify-content-center"
                    style={{
                      width: "120px",
                      height: "120px",
                      position: "relative",
                    }}
                  >
                    <svg
                      width="120"
                      height="120"
                      viewBox="0 0 120 120"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M20 35L60 60L100 35"
                        stroke="#1565C0"
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M20 35H100V85C100 87.7614 97.7614 90 95 90H25C22.2386 90 20 87.7614 20 85V35Z"
                        stroke="#1565C0"
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        fill="white"
                      />
                      <path
                        d="M20 35L60 60L100 35"
                        stroke="#1565C0"
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                </div>

                {/* Message */}
                <div className="mb30">
                  <h4 className="mb15">Almost there, {user.first_name || "User"}.</h4>
                  <p className="text-dark fz16 mb0">
                    Check your email to verify your account.
                  </p>
                </div>

                {/* Email Display */}
                <div className="mb30">
                  <div
                    className="email-display-box p15 bdrs8 mb15"
                    style={{
                      backgroundColor: "#f8f9fa",
                      border: "1px solid #e9ecef",
                    }}
                  >
                    <p className="mb0 fw500" style={{ color: "#222222" }}>{userEmail}</p>
                  </div>
                </div>

                {/* Verification Code Input */}
                <div className="mb30">
                  <h4 className="mb15">Enter 6-digit code</h4>
                  <div className="d-flex justify-content-center">
                    <input
                      type="text"
                      className="form-control text-center fw600"
                      placeholder="Â· Â· Â· Â· Â· Â·"
                      maxLength="6"
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ""))}
                      style={{
                        width: "200px",
                        letterSpacing: "8px",
                        fontSize: "24px",
                        height: "55px",
                        borderRadius: "8px",
                        border: "2px solid #e9ecef"
                      }}
                    />
                  </div>

                </div>

                {/* Success Message */}
                {resendSuccess && (
                  <div className="alert alert-success mb20" style={{ backgroundColor: "#d4edda", borderColor: "#c3e6cb", color: "#155724" }}>
                    <i className="fas fa-check-circle me-2" />
                    Verification email sent successfully!
                  </div>
                )}

                {/* Error Message */}
                {error && (
                  <div className="alert alert-danger mb20" style={{ backgroundColor: "#f8d7da", borderColor: "#f5c6cb", color: "#721c24" }}>
                    <i className="fas fa-exclamation-circle me-2" />
                    {error}
                  </div>
                )}

                {/* Change Email Section */}
                {showChangeEmail ? (
                  <div className="change-email-section mb30">
                    <div className="mb15">
                      <input
                        type="email"
                        className="form-control"
                        placeholder="Enter new email address"
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        style={{
                          padding: "12px 20px",
                          fontSize: "15px",
                        }}
                      />
                    </div>
                    <div className="d-flex gap-2 justify-content-center">
                      <button
                        className="ud-btn btn-white2 bdrs8"
                        type="button"
                        onClick={() => {
                          setShowChangeEmail(false);
                          setNewEmail("");
                          setError("");
                        }}
                        style={{
                          border: "2px solid #e9ecef",
                          padding: "10px 20px",
                        }}
                      >
                        Cancel
                      </button>
                      <button
                        className="ud-btn btn-thm bdrs8"
                        type="button"
                        onClick={handleChangeEmail}
                        style={{
                          padding: "10px 20px",
                        }}
                      >
                        Update Email
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="email-actions mb40 text-center">
                    <button
                      className="btn-link text-decoration-none d-inline-block mx-3"
                      type="button"
                      onClick={handleResendEmail}
                      disabled={isResending}
                      style={{
                        color: "#1565C0",
                        fontSize: "15px",
                        border: "none",
                        background: "none",
                        cursor: isResending ? "not-allowed" : "pointer",
                      }}
                    >
                      {isResending ? "Sending..." : "Resend code"}
                    </button>
                    <button
                      className="btn-link text-decoration-none d-inline-block mx-3"
                      type="button"
                      onClick={() => setShowChangeEmail(true)}
                      style={{
                        color: "#1565C0",
                        fontSize: "15px",
                        border: "none",
                        background: "none",
                        cursor: "pointer",
                      }}
                    >
                      Change email
                    </button>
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
                    <i className="fal fa-arrow-left-long me-2" />
                    Back
                  </button>
                  <button
                    className="ud-btn btn-thm default-box-shadow2 bdrs8"
                    type="button"
                    onClick={handleVerify}
                    disabled={isVerifying || verificationCode.length !== 6}
                    style={{
                      minWidth: "120px",
                      padding: "12px 30px",
                    }}
                  >
                    {isVerifying ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" />
                        Verifying...
                      </>
                    ) : (
                      <>
                        Verify & Next
                        <i className="fal fa-arrow-right-long ms-2" />
                      </>
                    )}
                  </button>
                </div>

                {/* Helper Text */}
                <div className="mt30">
                  <p className="text-muted fz14 mb0">
                    <i className="fas fa-info-circle me-2" style={{ color: "#1565C0" }} />
                    Can't find the email? Check your spam folder
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
