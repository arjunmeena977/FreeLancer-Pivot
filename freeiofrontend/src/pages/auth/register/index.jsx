import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import MetaComponent from "@/components/common/MetaComponent";
import { API } from "@/Common/ServerAPI";

const metadata = {
  title: "Freeio - Freelance Marketplace | Register",
};

function generateUsernameSuggestions(base) {
  return [
    base,
    `${base}_dev`,
    `${base}01`,
    `${base}${Math.floor(Math.random() * 100)}`,
  ];
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    user_name: "",
    user_email: "",
    user_password: "",
    agree_terms: false,
    user_type: "",
    is_age_confirmed: false,
  });

  const [errors, setErrors] = useState({});
  const [usernameSuggestions, setUsernameSuggestions] = useState([]);
  const [emailExists, setEmailExists] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    // Generate username suggestions when first_name OR last_name changes
    if ((name === "first_name" || name === "last_name") && value.trim()) {
      const fullName = formData.first_name.trim() + formData.last_name.trim();
      if (fullName) {
        const base = fullName.toLowerCase().replace(/\s+/g, "").slice(0, 8);
        const suggestions = generateUsernameSuggestions(base);
        setUsernameSuggestions(suggestions);
        // Optionally pre-select first suggestion
        // setFormData(prev => ({ ...prev, user_name: suggestions[0] }));
      }
    }
  };

  const handleUsernameClick = (suggestion) => {
    setFormData((prev) => ({ ...prev, user_name: suggestion }));
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.first_name.trim()) {
      newErrors.first_name = "First name is required";
    }
    if (!formData.last_name.trim()) {
      newErrors.last_name = "Last name is required";
    }
    if (!formData.user_name.trim()) {
      newErrors.user_name = "Username is required - select from suggestions below";
    } else if (usernameSuggestions.length > 0 && !usernameSuggestions.includes(formData.user_name)) {
      newErrors.user_name = "Username must be selected from suggestions below";
    }
    if (!formData.user_email.trim()) {
      newErrors.user_email = "Email is required";
    } else if (!/^\S+@\S+\.\S+$/.test(formData.user_email)) {
      newErrors.user_email = "Enter a valid email";
    }
    if (!formData.user_password) {
      newErrors.user_password = "Password is required";
    } else if (formData.user_password.length < 6) {
      newErrors.user_password = "Password must be at least 6 characters";
    }
    if (!formData.agree_terms) {
      newErrors.agree_terms = "You must accept the terms";
    }
    if (!formData.user_type) {
      newErrors.user_type = "Please select an account type";
    }
    if (!formData.is_age_confirmed) {
      newErrors.is_age_confirmed = "You must confirm you are at least 16 years old";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const checkEmailExists = (email) => {
    return email.toLowerCase() === "test@example.com";
  };

  const handleSubmit = async () => {
    setEmailExists(false);

    if (checkEmailExists(formData.user_email)) {
      setEmailExists(true);
      setErrors((prev) => ({ ...prev, user_email: "Email already exists" }));
      return;
    }

    if (!validate()) return;

    setIsSubmitting(true);

    try {
      const response = await fetch(`${API.BaseUrl}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Registration failed");
      }

      console.log("âœ… Registration successful:", data);

      // Store user info and tokens
      localStorage.setItem("user", JSON.stringify(data.user));
      localStorage.setItem("access_token", data.session.access_token);
      localStorage.setItem("refresh_token", data.session.refresh_token);

      setEmailSent(true);

      // Navigate to skill selection page for freelancers
      setTimeout(() => {
        if (data.user.user_type === "freelancer") {
          navigate("/skill-selection");
        } else if (data.user.user_type === "client") {
          navigate("/client-onboarding");
        }
      }, 1500);
    } catch (error) {
      console.error("âŒ Registration error:", error);
      alert(error.message || "Registration failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <MetaComponent meta={metadata} />

      <section className="our-register">
        <div className="container">
          <div className="row">
            <div className="col-lg-6 m-auto wow fadeInUp" data-wow-delay="300ms">
              <div className="main-title text-center">
                <h2 className="title">Register</h2>
                <p className="paragraph">
                  Give your visitor a smooth online experience with a solid UX design
                </p>
              </div>
            </div>
          </div>

          <div className="row wow fadeInRight" data-wow-delay="300ms">
            <div className="col-xl-6 mx-auto">
              <div className="log-reg-form search-modal form-style1 bgc-white p30 p30-sm default-box-shadow1 bdrs12">
                <div className="mb30">
                  <h4>Let's create your account!</h4>
                  <p className="text mt20">
                    Already have an account?{" "}
                    <Link to="/login" className="text-thm">Log In!</Link>
                  </p>
                </div>

                {/* First Name */}
                <div className="mb25">
                  <label className="form-label fw500 dark-color">First Name</label>
                  <input
                    type="text"
                    name="first_name"
                    className="form-control"
                    placeholder="John"
                    value={formData.first_name}
                    onChange={handleChange}
                  />
                  {errors.first_name && (
                    <small className="text-danger">{errors.first_name}</small>
                  )}
                </div>

                {/* Last Name */}
                <div className="mb25">
                  <label className="form-label fw500 dark-color">Last Name</label>
                  <input
                    type="text"
                    name="last_name"
                    className="form-control"
                    placeholder="Doe"
                    value={formData.last_name}
                    onChange={handleChange}
                  />
                  {errors.last_name && (
                    <small className="text-danger">{errors.last_name}</small>
                  )}
                </div>

                {/* Username with Visible Suggestions */}
                <div className="mb25">
                  <label className="form-label fw500 dark-color">Username <small className="text-muted">(Click to select)</small></label>
                  <input
                    type="text"
                    name="user_name"
                    className={`form-control ${errors.user_name ? 'is-invalid' : ''}`}
                    placeholder="Suggestions will appear below after entering name"
                    value={formData.user_name}
                    onChange={handleChange}
                    readOnly // Prevent manual typing to force suggestion selection
                  />
                  {errors.user_name && (
                    <small className="text-danger">{errors.user_name}</small>
                  )}

                  {/* Visible Username Suggestions */}
                  {usernameSuggestions.length > 0 && (
                    <div className="mt-2">
                      <label className="form-label fw400 small text-muted mb-1">Suggested Usernames:</label>
                      <div className="d-flex flex-wrap gap-2">
                        {usernameSuggestions.map((suggestion) => (
                          <button
                            key={suggestion}
                            type="button"
                            className={`btn btn-outline-primary btn-sm fw500 px-3 py-1 ${formData.user_name === suggestion ? 'btn-primary text-white' : ''
                              }`}
                            onClick={() => handleUsernameClick(suggestion)}
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Email */}
                <div className="mb25">
                  <label className="form-label fw500 dark-color">Email</label>
                  <input
                    type="email"
                    name="user_email"
                    className="form-control"
                    placeholder="john.doe@example.com"
                    value={formData.user_email}
                    onChange={handleChange}
                    onBlur={() => setEmailExists(checkEmailExists(formData.user_email))}
                  />
                  {errors.user_email && (
                    <small className="text-danger">{errors.user_email}</small>
                  )}
                </div>

                {/* Password */}
                <div className="mb15">
                  <label className="form-label fw500 dark-color">Password</label>
                  <input
                    type="password"
                    name="user_password"
                    className="form-control"
                    placeholder="*******"
                    value={formData.user_password}
                    onChange={handleChange}
                  />
                  {errors.user_password && (
                    <small className="text-danger">{errors.user_password}</small>
                  )}
                </div>

                {/* Account Type */}
                <div className="mb15">
                  <label className="form-label fw500 dark-color">Account Type</label>
                  <div className="mt10">
                    <div className="d-flex align-items-center mb5">
                      <input
                        type="radio"
                        id="type_freelancer"
                        name="user_type"
                        value="freelancer"
                        className="form-check-input me-2"
                        checked={formData.user_type === "freelancer"}
                        onChange={handleChange}
                      />
                      <label htmlFor="type_freelancer" className="form-label mb-0" style={{ cursor: "pointer" }}>
                        I want to Earn Money (Freelancer)
                      </label>
                    </div>
                    <div className="d-flex align-items-center mb5">
                      <input
                        type="radio"
                        id="type_client"
                        name="user_type"
                        value="client"
                        className="form-check-input me-2"
                        checked={formData.user_type === "client"}
                        onChange={handleChange}
                      />
                      <label htmlFor="type_client" className="form-label mb-0" style={{ cursor: "pointer" }}>
                        I want to Hire (Client)
                      </label>
                    </div>
                  </div>
                  {errors.user_type && (
                    <small className="text-danger d-block mt-1">{errors.user_type}</small>
                  )}
                </div>

                {/* Age Confirmation */}
                <div className="mb15 d-flex align-items-center">
                  <input
                    type="checkbox"
                    id="ageConfirm"
                    name="is_age_confirmed"
                    className="form-check-input me-2"
                    checked={formData.is_age_confirmed}
                    onChange={handleChange}
                  />
                  <label htmlFor="ageConfirm" className="form-label mb-0">
                    I confirm I am at least 16 years old
                  </label>
                </div>
                {errors.is_age_confirmed && (
                  <small className="text-danger d-block mb10">{errors.is_age_confirmed}</small>
                )}

                {/* Terms Agreement */}
                <div className="mb15 d-flex align-items-center">
                  <input
                    type="checkbox"
                    id="agree_terms"
                    name="agree_terms"
                    className="form-check-input me-2"
                    checked={formData.agree_terms}
                    onChange={handleChange}
                  />
                  <label htmlFor="agree_terms" className="form-label mb-0">
                    Agree to Terms & Policies of Freeio.com
                  </label>
                </div>
                {errors.agree_terms && (
                  <small className="text-danger d-block mb10">{errors.agree_terms}</small>
                )}

                {/* Submit Button */}
                <div className="d-grid mb20">
                  <button
                    className="ud-btn btn-thm default-box-shadow2"
                    type="button"
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Creating Account..." : "Create Account"}
                    <i className="fal fa-arrow-right-long" />
                  </button>
                </div>

                {emailSent && (
                  <div className="alert alert-success">
                    Account created successfully! An email verification link has been sent to{" "}
                    <strong>{formData.user_email}</strong>. Please check your inbox.
                  </div>
                )}

                {/* Social Login */}
                <div className="hr_content mb20">
                  <hr />
                  <span className="hr_top_text">OR</span>
                </div>
                <div className="d-flex flex-column flex-md-row gap-2 justify-content-between social-login-buttons">
                  <button className="ud-btn btn-fb" type="button">
                    <i className="fab fa-facebook-f" /> Continue with Facebook
                  </button>
                  <button className="ud-btn btn-google" type="button">
                    <i className="fab fa-google" /> Continue with Google
                  </button>
                  <button className="ud-btn btn-apple" type="button">
                    <i className="fab fa-apple" /> Continue with Apple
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
