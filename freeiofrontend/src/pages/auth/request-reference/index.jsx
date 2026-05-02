import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import MetaComponent from "@/components/common/MetaComponent";

const metadata = {
  title: "Request a Reference - Freeio",
};

export default function RequestReferencePage() {
  const navigate = useNavigate();
  
  const [invitedUsers, setInvitedUsers] = useState([]);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  // Load invited users from localStorage
  useEffect(() => {
    const pendingRefs = JSON.parse(localStorage.getItem("pendingReferences") || "[]");
    setInvitedUsers(pendingRefs);
  }, []);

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

  // Add email
  const addEmail = () => {
    const emailTrimmed = email.trim();
    
    if (!emailTrimmed) {
      setError("Please enter an email address");
      return;
    }

    if (!isValidEmail(emailTrimmed)) {
      setError("Please enter a valid email address");
      return;
    }

    if (invitedUsers.includes(emailTrimmed)) {
      setError("This email has already been added");
      return;
    }

    // Add to invited users
    const updatedUsers = [...invitedUsers, emailTrimmed];
    setInvitedUsers(updatedUsers);
    localStorage.setItem("pendingReferences", JSON.stringify(updatedUsers));
    setEmail("");
    setError("");
  };

  // Handle key press
  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addEmail();
    }
  };

  // Remove email
  const removeEmail = (emailToRemove) => {
    const updatedUsers = invitedUsers.filter((email) => email !== emailToRemove);
    setInvitedUsers(updatedUsers);
    localStorage.setItem("pendingReferences", JSON.stringify(updatedUsers));
  };

  // Handle back
  const handleBack = () => {
    navigate("/add-references");
  };

  // Handle finish - save and go back to add-references
  const handleFinish = () => {
    if (invitedUsers.length === 0) {
      setError("Please add at least one email address");
      return;
    }

    // Save to final references
    const existingReferences = JSON.parse(localStorage.getItem("userReferences") || "[]");
    const allReferences = [...existingReferences, ...invitedUsers];
    localStorage.setItem("userReferences", JSON.stringify(allReferences));

    // Clear pending references
    localStorage.removeItem("pendingReferences");

    // TODO: Send to backend API
    console.log("Reference invitations sent:", invitedUsers);

    // Navigate back to add references page
    navigate("/add-references");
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
                <h2 className="title mb0">Request a reference</h2>
              </div>
            </div>
          </div>

          {/* Request Reference Form */}
          <div className="row wow fadeInUp" data-wow-delay="300ms">
            <div className="col-lg-8 col-md-10 mx-auto">
              <div className="bgc-white p50 p30-sm default-box-shadow1 bdrs12">
                
                {/* Description */}
                <div className="mb30">
                  <h4 className="mb15">Request a reference</h4>
                  <p className="text-muted fz15 mb0">
                    Invite your past employers to write a message about working with you. References will be displayed on your profile to build trust with potential clients.
                  </p>
                </div>

                {/* Email Input */}
                <div className="mb30">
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

                {/* Invited Users */}
                {invitedUsers.length > 0 && (
                  <div className="mb40">
                    <h5 className="mb20">Invited users</h5>
                    <div className="invited-users-list">
                      {invitedUsers.map((userEmail, index) => (
                        <div
                          key={index}
                          className="invited-user-item d-flex align-items-center justify-content-between p20 mb15 bdrs8"
                          style={{
                            backgroundColor: "#f8f9fa",
                            border: "1px solid #e9ecef",
                          }}
                        >
                          <div className="d-flex align-items-center">
                            <div
                              className="user-avatar d-flex align-items-center justify-content-center me15"
                              style={{
                                width: "40px",
                                height: "40px",
                                borderRadius: "50%",
                                backgroundColor: "#e9ecef",
                                color: "#6c757d",
                              }}
                            >
                              <i className="fas fa-user"></i>
                            </div>
                            <span className="fz15">{userEmail}</span>
                          </div>
                          <button
                            className="btn btn-link text-primary fz15"
                            onClick={() => removeEmail(userEmail)}
                            style={{ textDecoration: "none" }}
                          >
                            Cancel
                          </button>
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
                  <button
                    className="ud-btn btn-thm default-box-shadow2 bdrs8"
                    type="button"
                    onClick={handleFinish}
                    style={{
                      minWidth: "120px",
                      padding: "12px 30px",
                    }}
                  >
                    Finish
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
