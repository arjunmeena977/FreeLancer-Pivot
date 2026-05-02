import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import MetaComponent from "@/components/common/MetaComponent";
import { API, EndPoint } from "@/Common/ServerAPI";

const metadata = {
  title: "Connect Your Profile - Freeio",
};

export default function ConnectProfilePage() {
  const navigate = useNavigate();
  const [connecting, setConnecting] = useState({
    linkedin: false,
    facebook: false,
  });
  const [isSkipping, setIsSkipping] = useState(false);
  const [error, setError] = useState("");

  // Get user from localStorage
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  // Get access token helper
  const getAccessToken = () => {
    return localStorage.getItem("access_token");
  };

  // Handle LinkedIn Connect (OAuth flow - coming soon)
  const handleLinkedInConnect = async () => {
    setConnecting({ ...connecting, linkedin: true });
    setError("");

    try {
      // TODO: Implement OAuth flow for LinkedIn
      // For now, simulate and show coming soon
      setTimeout(() => {
        setConnecting({ ...connecting, linkedin: false });
        alert("LinkedIn OAuth integration coming soon!");
      }, 1000);
    } catch (err) {
      setError(err.message || "Failed to connect LinkedIn");
      setConnecting({ ...connecting, linkedin: false });
    }
  };

  // Handle Facebook Connect (OAuth flow - coming soon)
  const handleFacebookConnect = async () => {
    setConnecting({ ...connecting, facebook: true });
    setError("");

    try {
      // TODO: Implement OAuth flow for Facebook
      // For now, simulate and show coming soon
      setTimeout(() => {
        setConnecting({ ...connecting, facebook: false });
        alert("Facebook OAuth integration coming soon!");
      }, 1000);
    } catch (err) {
      setError(err.message || "Failed to connect Facebook");
      setConnecting({ ...connecting, facebook: false });
    }
  };

  // Handle Skip - calls backend API to update onboarding progress
  const handleSkip = async () => {
    setIsSkipping(true);
    setError("");

    try {
      const accessToken = getAccessToken();

      if (!accessToken) {
        setError("Session expired. Please login again.");
        navigate("/login");
        return;
      }

      const response = await fetch(`${API.BaseUrl}${EndPoint.onboardingSocialProfileSkip}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${accessToken}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to skip social connection");
      }

      // Navigate to profile setup page
      navigate("/profile-setup");
    } catch (err) {
      console.error("Error skipping social connection:", err);
      setError(err.message || "Failed to skip. Please try again.");
    } finally {
      setIsSkipping(false);
    }
  };

  // Handle Continue (same as Skip for now since OAuth not implemented)
  const handleContinue = async () => {
    await handleSkip();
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
                <h2 className="title">Connect Your Profile</h2>
                <p className="paragraph">
                  Link your social accounts to build trust and get more opportunities
                </p>
              </div>
            </div>
          </div>

          {/* Social Connection Box */}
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
                    <div className="step-line active" />
                    <div className="step-circle active">3</div>
                  </div>
                  <p className="text-muted mb0">Step 3 of 3</p>
                </div>

                {/* LinkedIn Connection */}
                <div className="social-connect-card mb20 p25 bdrs8 position-relative overflow-hidden">
                  <div className="d-flex align-items-center justify-content-between">
                    <div className="d-flex align-items-center">
                      <div
                        className="social-icon-wrapper d-flex align-items-center justify-content-center me-3"
                        style={{
                          width: "50px",
                          height: "50px",
                          backgroundColor: "#0077b5",
                          borderRadius: "8px",
                        }}
                      >
                        <i className="fab fa-linkedin-in text-white fz24" />
                      </div>
                      <div>
                        <h5 className="mb5">LinkedIn</h5>
                        <p className="text-muted mb0 fz14">
                          Connect your LinkedIn profile
                        </p>
                      </div>
                    </div>
                    <button
                      className="ud-btn btn-white2 bdrs8 px20"
                      type="button"
                      onClick={handleLinkedInConnect}
                      disabled={connecting.linkedin}
                      style={{
                        border: "2px solid #e9ecef",
                      }}
                    >
                      {connecting.linkedin ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" />
                          Connecting...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-link me-2" />
                          Connect
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Facebook Connection */}
                <div className="social-connect-card mb30 p25 bdrs8 position-relative overflow-hidden">
                  <div className="d-flex align-items-center justify-content-between">
                    <div className="d-flex align-items-center">
                      <div
                        className="social-icon-wrapper d-flex align-items-center justify-content-center me-3"
                        style={{
                          width: "50px",
                          height: "50px",
                          backgroundColor: "#1877f2",
                          borderRadius: "8px",
                        }}
                      >
                        <i className="fab fa-facebook-f text-white fz24" />
                      </div>
                      <div>
                        <h5 className="mb5">Facebook</h5>
                        <p className="text-muted mb0 fz14">
                          Connect your Facebook profile
                        </p>
                      </div>
                    </div>
                    <button
                      className="ud-btn btn-white2 bdrs8 px20"
                      type="button"
                      onClick={handleFacebookConnect}
                      disabled={connecting.facebook}
                      style={{
                        border: "2px solid #e9ecef",
                      }}
                    >
                      {connecting.facebook ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" />
                          Connecting...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-link me-2" />
                          Connect
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Benefits Section */}
                <div className="benefits-box p20 mb30 bdrs8" style={{ backgroundColor: "#f0f7f4" }}>
                  <div className="d-flex align-items-start mb15">
                    <i className="fas fa-shield-check me-3 mt5" style={{ color: "#1565C0", fontSize: "20px" }} />
                    <div>
                      <h6 className="mb5">Build Trust</h6>
                      <p className="text-muted mb0 fz14">
                        Verified social profiles help clients trust you more
                      </p>
                    </div>
                  </div>
                  <div className="d-flex align-items-start mb15">
                    <i className="fas fa-user-check me-3 mt5" style={{ color: "#1565C0", fontSize: "20px" }} />
                    <div>
                      <h6 className="mb5">Professional Credibility</h6>
                      <p className="text-muted mb0 fz14">
                        Showcase your professional network and experience
                      </p>
                    </div>
                  </div>
                  <div className="d-flex align-items-start">
                    <i className="fas fa-briefcase me-3 mt5" style={{ color: "#1565C0", fontSize: "20px" }} />
                    <div>
                      <h6 className="mb5">More Opportunities</h6>
                      <p className="text-muted mb0 fz14">
                        Connected profiles get 3x more job invitations
                      </p>
                    </div>
                  </div>
                </div>

                {/* Error Message */}
                {error && (
                  <div className="alert alert-danger mb20" role="alert">
                    <i className="fas fa-exclamation-circle me-2" />
                    {error}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="d-flex justify-content-between align-items-center">
                  <button
                    className="ud-btn btn-white2 bdrs8"
                    type="button"
                    onClick={handleSkip}
                    disabled={isSkipping}
                    style={{
                      border: "2px solid #e9ecef",
                      minWidth: "120px",
                      opacity: isSkipping ? 0.7 : 1,
                    }}
                  >
                    {isSkipping ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" />
                        Skipping...
                      </>
                    ) : (
                      "Skip for now"
                    )}
                  </button>
                  <button
                    className="ud-btn btn-thm default-box-shadow2 bdrs8"
                    type="button"
                    onClick={handleContinue}
                    disabled={isSkipping}
                    style={{
                      minWidth: "120px",
                      opacity: isSkipping ? 0.7 : 1,
                    }}
                  >
                    {isSkipping ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" />
                        Loading...
                      </>
                    ) : (
                      <>
                        Continue
                        <i className="fal fa-arrow-right-long ms-2" />
                      </>
                    )}
                  </button>
                </div>

                {/* Privacy Note */}
                <div className="text-center mt30">
                  <p className="text-muted fz14 mb0">
                    <i className="fas fa-lock me-2" style={{ color: "#1565C0" }} />
                    Your data is secure. We'll never post without your permission.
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
