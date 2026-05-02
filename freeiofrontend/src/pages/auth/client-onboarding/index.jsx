import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import MetaComponent from "@/components/common/MetaComponent";
import { API } from "@/Common/ServerAPI";

const metadata = {
    title: "Freeio - Complete Your Client Profile",
};

export default function ClientOnboardingPage() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        company_name: "",
        company_website: "",
        industry: "",
        company_size: "",
        description: "",
        location: "",
        founded_year: "",
    });
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async () => {
        if (!formData.company_name) {
            setError("Company Name is required");
            return;
        }

        setIsLoading(true);
        setError("");

        try {
            const accessToken = localStorage.getItem("access_token");
            if (!accessToken) {
                navigate("/login");
                return;
            }

            const response = await fetch(`${API.BaseUrl}/client/onboarding`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${accessToken}`,
                },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Failed to save profile");
            }

            // Success
            localStorage.setItem("client_profile", JSON.stringify(data.data));
            navigate("/client-dashboard");
        } catch (err) {
            console.error("Error saving profile:", err);
            setError(err.message || "Something went wrong");
        } finally {
            setIsLoading(false);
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
                                <h2 className="title">Complete Your Profile</h2>
                                <p className="paragraph">
                                    Tell us a bit about your company to get started.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="row wow fadeInRight" data-wow-delay="300ms">
                        <div className="col-xl-6 mx-auto">
                            <div className="log-reg-form search-modal form-style1 bgc-white p30 p30-sm default-box-shadow1 bdrs12">
                                <div className="mb30">
                                    <h4>Company Details</h4>
                                    <p className="text mt20">
                                        Provide details to help freelancers understand your business.
                                    </p>
                                </div>

                                {/* Company Name */}
                                <div className="mb25">
                                    <label className="form-label fw500 dark-color">Company Name *</label>
                                    <input
                                        type="text"
                                        name="company_name"
                                        className="form-control"
                                        placeholder="e.g. Acme Corp"
                                        value={formData.company_name}
                                        onChange={handleChange}
                                    />
                                </div>

                                {/* Website */}
                                <div className="mb25">
                                    <label className="form-label fw500 dark-color">Website</label>
                                    <input
                                        type="text"
                                        name="company_website"
                                        className="form-control"
                                        placeholder="https://example.com"
                                        value={formData.company_website}
                                        onChange={handleChange}
                                    />
                                </div>

                                {/* Industry */}
                                <div className="mb25">
                                    <label className="form-label fw500 dark-color">Industry</label>
                                    <input
                                        type="text"
                                        name="industry"
                                        className="form-control"
                                        placeholder="e.g. Technology, Healthcare"
                                        value={formData.industry}
                                        onChange={handleChange}
                                    />
                                </div>

                                {/* Company Size */}
                                <div className="mb25">
                                    <label className="form-label fw500 dark-color">Company Size</label>
                                    <select
                                        name="company_size"
                                        className="form-control"
                                        value={formData.company_size}
                                        onChange={handleChange}
                                    >
                                        <option value="">Select Size</option>
                                        <option value="1-10">1-10 Employees</option>
                                        <option value="11-50">11-50 Employees</option>
                                        <option value="51-200">51-200 Employees</option>
                                        <option value="201-500">201-500 Employees</option>
                                        <option value="500+">500+ Employees</option>
                                    </select>
                                </div>

                                {/* Description */}
                                <div className="mb25">
                                    <label className="form-label fw500 dark-color">Description</label>
                                    <textarea
                                        name="description"
                                        className="form-control"
                                        rows="4"
                                        placeholder="Tell us about your company..."
                                        value={formData.description}
                                        onChange={handleChange}
                                    />
                                </div>

                                {/* Location */}
                                <div className="mb25">
                                    <label className="form-label fw500 dark-color">Location</label>
                                    <input
                                        type="text"
                                        name="location"
                                        className="form-control"
                                        placeholder="e.g. New York, USA"
                                        value={formData.location}
                                        onChange={handleChange}
                                    />
                                </div>

                                {/* Founded Year */}
                                <div className="mb25">
                                    <label className="form-label fw500 dark-color">Founded Year</label>
                                    <input
                                        type="number"
                                        name="founded_year"
                                        className="form-control"
                                        placeholder="e.g. 2020"
                                        value={formData.founded_year}
                                        onChange={handleChange}
                                    />
                                </div>

                                {error && (
                                    <div className="alert alert-danger mb25">{error}</div>
                                )}

                                <div className="d-grid mb20">
                                    <button
                                        className="ud-btn btn-thm default-box-shadow2"
                                        type="button"
                                        onClick={handleSubmit}
                                        disabled={isLoading}
                                    >
                                        {isLoading ? "Saving..." : "Complete Setup"}
                                        <i className="fal fa-arrow-right-long" />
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
