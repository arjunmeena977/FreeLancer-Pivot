import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import MetaComponent from "@/components/common/MetaComponent";
import { API, EndPoint } from "@/Common/ServerAPI";

const metadata = {
  title: "Payment Verification - Freeio",
};

export default function PaymentVerificationPage() {
  const navigate = useNavigate();

  // Get user from localStorage
  const selectedPlan = JSON.parse(localStorage.getItem("selected_pricing_plan") || "null");

  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");

  // Handle verify payment method
  const handleVerifyPayment = async () => {
    setIsProcessing(true);
    setError("");

    try {
      const accessToken = localStorage.getItem("access_token");
      if (!accessToken) {
        navigate("/login");
        return;
      }

      // Mocking payment gateway details since we don't have a real one here
      const mockDetails = {
        card_last4: "4242",
        card_brand: "visa"
      };

      const response = await fetch(`${API.BaseUrl}${EndPoint.onboardingPaymentMethod}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          method_type: "stripe",
          account_details: mockDetails
        })
      });

      const contentType = response.headers.get("content-type") || "";
      const data = contentType.includes("application/json")
        ? await response.json()
        : { error: "Unexpected response from server. Please check API configuration." };

      if (!response.ok) {
        throw new Error(data.error || "Failed to add payment method");
      }

      navigate("/membership");
    } catch (error) {
      console.error("Error adding payment method:", error);
      setError(error.message || "Something went wrong. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle back
  const handleBack = () => {
    if (selectedPlan) {
      navigate("/pricing");
      return;
    }
    navigate("/email-verification");
  };

  // Handle skip
  const handleSkip = async () => {
    setIsProcessing(true);
    setError("");

    try {
      const accessToken = localStorage.getItem("access_token");
      if (!accessToken) {
        navigate("/login");
        return;
      }

      const response = await fetch(`${API.BaseUrl}${EndPoint.onboardingPaymentMethodSkip}`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${accessToken}`
        }
      });

      const contentType = response.headers.get("content-type") || "";
      const data = contentType.includes("application/json")
        ? await response.json()
        : { error: "Unexpected response from server. Please check API configuration." };

      if (!response.ok) {
        throw new Error(data.error || "Failed to skip payment verification");
      }

      navigate("/membership");
    } catch (error) {
      console.error("Error skipping payment verification:", error);
      setError(error.message || "Failed to proceed. Please try again.");
    } finally {
      setIsProcessing(false);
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
                <h2 className="title mb0">Payment verification</h2>
              </div>
            </div>
          </div>

          {/* Payment Verification Content */}
          <div className="row wow fadeInUp" data-wow-delay="300ms">
            <div className="col-lg-7 col-md-9 mx-auto">
              <div className="bgc-white p50 p30-sm default-box-shadow1 bdrs12 text-center">

                {/* Lock Icon */}
                <div className="payment-icon-wrapper mb40">
                  <div
                    className="payment-icon-box d-inline-flex align-items-center justify-content-center position-relative"
                    style={{
                      width: "120px",
                      height: "120px",
                    }}
                  >
                    <svg
                      width="120"
                      height="120"
                      viewBox="0 0 120 120"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      {/* Lock body */}
                      <rect
                        x="35"
                        y="55"
                        width="50"
                        height="35"
                        rx="4"
                        stroke="#1565C0"
                        strokeWidth="4"
                        fill="#e3f2e9"
                      />
                      {/* Lock shackle */}
                      <path
                        d="M 45 55 V 45 C 45 36.7157 51.7157 30 60 30 C 68.2843 30 75 36.7157 75 45 V 55"
                        stroke="#1565C0"
                        strokeWidth="4"
                        strokeLinecap="round"
                        fill="none"
                      />
                      {/* Keyhole */}
                      <circle
                        cx="60"
                        cy="70"
                        r="5"
                        fill="#1565C0"
                      />
                      <rect
                        x="58"
                        y="70"
                        width="4"
                        height="10"
                        fill="#1565C0"
                      />
                    </svg>
                  </div>
                </div>

                {/* Message */}
                <div className="mb30">
                  <h4 className="mb15">Verify payment method</h4>
                  <p className="text-muted fz15 mb0">
                    Your payment method is used to verify your identity and helps build trust.
                  </p>
                </div>

                {selectedPlan && (
                  <div className="mb30 p20 bdrs12" style={{ backgroundColor: "#e3f2fd", border: "1px solid #90caf9" }}>
                    <p className="text-muted fz13 mb5">Selected plan</p>
                    <h5 className="mb5">{selectedPlan.name}</h5>
                    <p className="mb0 fz14">
                      ${selectedPlan.price} / {selectedPlan.billingCycle}
                    </p>
                  </div>
                )}

                {/* Error Message */}
                {error && (
                  <div className="alert alert-danger mb20" style={{ backgroundColor: "#f8d7da", borderColor: "#f5c6cb", color: "#721c24" }}>
                    <i className="fas fa-exclamation-circle me-2" />
                    {error}
                  </div>
                )}

                {/* Verify Payment Button */}
                <div className="mb50">
                  <button
                    className="ud-btn btn-thm default-box-shadow2 bdrs8"
                    type="button"
                    onClick={handleVerifyPayment}
                    disabled={isProcessing}
                    style={{
                      padding: "15px 40px",
                      fontSize: "16px",
                      minWidth: "250px",
                    }}
                  >
                    {isProcessing ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" />
                        Processing...
                      </>
                    ) : (
                      "Verify payment method"
                    )}
                  </button>
                </div>

                {/* Benefits Section */}
                <div className="row mb40">
                  {/* Benefit 1 */}
                  <div className="col-md-4 mb30 mb-md-0">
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
                          <i className="fas fa-money-bill-wave" style={{ fontSize: "28px", color: "#1565C0" }} />
                        </div>
                      </div>
                      <h6 className="mb10 fw600">Get Paid Faster</h6>
                      <p className="text-muted fz14 mb0">
                        Attract shorter security periods and have a higher monthly withdrawal limit.
                      </p>
                    </div>
                  </div>

                  {/* Benefit 2 */}
                  <div className="col-md-4 mb30 mb-md-0">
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
                          <i className="fas fa-medal" style={{ fontSize: "28px", color: "#1565C0" }} />
                        </div>
                      </div>
                      <h6 className="mb10 fw600">Rank Higher</h6>
                      <p className="text-muted fz14 mb0">
                        Increase chances of ranking higher in bid lists and our directory.
                      </p>
                    </div>
                  </div>

                  {/* Benefit 3 */}
                  <div className="col-md-4">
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
                      <h6 className="mb10 fw600">Free Trial Membership</h6>
                      <p className="text-muted fz14 mb0">
                        Get access to a free one month trial for Plus Membership.
                      </p>
                    </div>
                  </div>
                </div>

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
                  <button
                    className="btn-link text-decoration-none"
                    type="button"
                    onClick={handleSkip}
                    style={{
                      color: "#1565C0",
                      fontSize: "16px",
                      fontWeight: "500",
                      border: "none",
                      background: "none",
                      cursor: "pointer",
                      padding: "12px 30px",
                    }}
                  >
                    Skip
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
