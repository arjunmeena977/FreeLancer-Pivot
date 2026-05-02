import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import MetaComponent from "@/components/common/MetaComponent";
import { API, EndPoint } from "@/Common/ServerAPI";

const metadata = {
  title: "Membership - Freeio",
};

export default function MembershipPage() {
  const navigate = useNavigate();

  const selectedPlan = JSON.parse(localStorage.getItem("selected_pricing_plan") || "null");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const planName = selectedPlan?.name || "Plus Membership";
  const planBilling = selectedPlan?.billingCycle || "monthly";
  const planPrice = selectedPlan?.price;
  const planType = selectedPlan?.planType || "plus";

  // Handle start plan
  const handleStartTrial = async () => {
    setIsSubmitting(true);
    setError("");

    try {
      const accessToken = localStorage.getItem("access_token");
      if (!accessToken) {
        navigate("/login");
        return;
      }

      const response = await fetch(`${API.BaseUrl}${EndPoint.onboardingMembership}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          plan_type: planType
        })
      });

      const contentType = response.headers.get("content-type") || "";
      const data = contentType.includes("application/json")
        ? await response.json()
        : { error: "Unexpected response from server. Please check API configuration." };

      if (!response.ok) {
        throw new Error(data.error || "Failed to start membership plan");
      }

      localStorage.removeItem("selected_pricing_plan");
      navigate("/add-experience");
    } catch (error) {
      console.error("Error starting membership trial:", error);
      setError(error.message || "Failed to start trial. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle back
  const handleBack = () => {
    navigate("/payment-verification");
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
                <h2 className="title mb0">{planName}</h2>
              </div>
            </div>
          </div>

          {/* Membership Content */}
          <div className="row wow fadeInUp" data-wow-delay="300ms">
            <div className="col-lg-7 col-md-9 mx-auto">
              <div className="bgc-white p50 p30-sm default-box-shadow1 bdrs12 text-center">

                {/* Shield Star Icon */}
                <div className="membership-icon-wrapper mb40">
                  <div
                    className="membership-icon-box d-inline-flex align-items-center justify-content-center position-relative"
                    style={{
                      width: "140px",
                      height: "140px",
                    }}
                  >
                    <svg
                      width="140"
                      height="140"
                      viewBox="0 0 140 140"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      {/* Shield outline */}
                      <path
                        d="M 70 25 L 95 30 C 95 30 110 35 110 50 L 110 70 C 110 85 100 100 70 115 C 40 100 30 85 30 70 L 30 50 C 30 35 45 30 45 30 L 70 25 Z"
                        stroke="#1565C0"
                        strokeWidth="4"
                        fill="#e3f2e9"
                        strokeLinejoin="round"
                      />
                      {/* Star inside shield */}
                      <path
                        d="M 70 50 L 76 62 L 90 64 L 80 74 L 82 88 L 70 82 L 58 88 L 60 74 L 50 64 L 64 62 Z"
                        stroke="#1565C0"
                        strokeWidth="3"
                        fill="white"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                </div>

                {/* Message */}
                <div className="mb30">
                  <h4 className="mb15">Get {planName} today</h4>
                  <p className="text-dark fz15 mb0">
                    Freelancers with <strong>{planName}</strong> are <strong>227%</strong> more likely to win projects.*
                  </p>
                </div>

                {/* Error Message */}
                {error && (
                  <div className="alert alert-danger mb20" style={{ backgroundColor: "#f8d7da", borderColor: "#f5c6cb", color: "#721c24" }}>
                    <i className="fas fa-exclamation-circle me-2" />
                    {error}
                  </div>
                )}

                {/* Start Plan Button */}
                <div className="mb50">
                  <button
                    className="ud-btn btn-thm default-box-shadow2 bdrs8"
                    type="button"
                    onClick={handleStartTrial}
                    disabled={isSubmitting}
                    style={{
                      padding: "15px 40px",
                      fontSize: "16px",
                      minWidth: "250px",
                    }}
                  >
                    {isSubmitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" />
                        Processing...
                      </>
                    ) : (
                      planType === "free" ? "Activate free plan" : "Start membership"
                    )}
                  </button>
                </div>

                {/* Benefits Section */}
                <div className="row mb40">
                  {/* Benefit 1 */}
                  <div className="col-md-6 col-lg-3 mb30 mb-lg-0">
                    <div className="benefit-item">
                      <div className="benefit-icon-wrapper mb15">
                        <div
                          className="d-inline-flex align-items-center justify-content-center"
                          style={{
                            width: "60px",
                            height: "60px",
                            borderRadius: "50%",
                            backgroundColor: "#f0f7f4",
                          }}
                        >
                          <i className="fas fa-briefcase" style={{ fontSize: "28px", color: "#1565C0" }} />
                        </div>
                      </div>
                      <h6 className="mb10 fw600 fz14">Apply to 100 jobs per month</h6>
                      <p className="text-muted fz13 mb0">
                        Increase chances of winning a project.
                      </p>
                    </div>
                  </div>

                  {/* Benefit 2 */}
                  <div className="col-md-6 col-lg-3 mb30 mb-lg-0">
                    <div className="benefit-item">
                      <div className="benefit-icon-wrapper mb15">
                        <div
                          className="d-inline-flex align-items-center justify-content-center"
                          style={{
                            width: "60px",
                            height: "60px",
                            borderRadius: "50%",
                            backgroundColor: "#f0f7f4",
                          }}
                        >
                          <i className="fas fa-award" style={{ fontSize: "28px", color: "#1565C0" }} />
                        </div>
                      </div>
                      <h6 className="mb10 fw600 fz14">80 skills in your profile</h6>
                      <p className="text-muted fz13 mb0">
                        Find the right work for your expertise.
                      </p>
                    </div>
                  </div>

                  {/* Benefit 3 */}
                  <div className="col-md-6 col-lg-3 mb30 mb-md-0">
                    <div className="benefit-item">
                      <div className="benefit-icon-wrapper mb15">
                        <div
                          className="d-inline-flex align-items-center justify-content-center"
                          style={{
                            width: "60px",
                            height: "60px",
                            borderRadius: "50%",
                            backgroundColor: "#f0f7f4",
                          }}
                        >
                          <i className="fas fa-rocket" style={{ fontSize: "28px", color: "#1565C0" }} />
                        </div>
                      </div>
                      <h6 className="mb10 fw600 fz14">Daily withdrawal request</h6>
                      <p className="text-muted fz13 mb0">
                        Pocket your earnings faster.
                      </p>
                    </div>
                  </div>

                  {/* Benefit 4 */}
                  <div className="col-md-6 col-lg-3">
                    <div className="benefit-item">
                      <div className="benefit-icon-wrapper mb15">
                        <div
                          className="d-inline-flex align-items-center justify-content-center"
                          style={{
                            width: "60px",
                            height: "60px",
                            borderRadius: "50%",
                            backgroundColor: "#f0f7f4",
                          }}
                        >
                          <i className="fas fa-gift" style={{ fontSize: "28px", color: "#1565C0" }} />
                        </div>
                      </div>
                      <h6 className="mb10 fw600 fz14">Freelancer rewards</h6>
                      <p className="text-muted fz13 mb0">
                        Spend credits on different items.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Pricing Info */}
                <div className="pricing-info mb30">
                  <p className="text-muted fz14 mb5">
                    {planType === "free"
                      ? "Free plan - Cancel anytime"
                      : `${planPrice ? `$${planPrice}` : ""} / ${planBilling} - Cancel anytime`}
                  </p>
                  <a
                    href="#"
                    className="text-decoration-none"
                    style={{ color: "#1565C0", fontSize: "14px" }}
                  >
                    Learn more
                  </a>
                </div>

                {/* Disclaimer */}
                <div className="disclaimer mb30">
                  <p className="text-muted fz12 mb0" style={{ fontSize: "12px" }}>
                    *When compared to freelancers not on a membership, based on internal data from November 10, 2019 to November 10, 2020
                  </p>
                </div>

                {/* Action Button */}
                <div className="text-start">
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
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
