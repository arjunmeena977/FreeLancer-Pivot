import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import ClientDashboardLayout from "@/components/dashboard/ClientDashboardLayout";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";
import { getPublicFreelancerProfile } from "@/services/publicApi";
import { API } from "@/Common/ServerAPI";

const metadata = {
  title: "Freelancer Profile - Freeio",
};

const categories = [
  "Web Development", "Mobile Development", "Design & Creative", "Writing & Translation",
  "Marketing & Sales", "Admin & Customer Support", "IT & Networking", "Data Science & Analytics",
  "Engineering & Architecture", "Legal", "Finance & Accounting"
];

const subcategoriesMap = {
  "Web Development": [
    "Frontend Development",
    "Backend Development",
    "Full Stack Development",
    "WordPress/CMS Development",
    "E-commerce Development",
    "Web Application",
    "Other Web Development"
  ],
  "Mobile Development": [
    "iOS App Development",
    "Android App Development",
    "Cross-Platform Apps (React Native/Flutter)",
    "Mobile App UI/UX Design",
    "Other Mobile Development"
  ],
  "Design & Creative": [
    "UI/UX Design",
    "Graphic Design",
    "Logo & Brand Identity",
    "Illustration & Vector Art",
    "Video Editing & Animation",
    "3D Modeling & Rendering",
    "Other Design & Creative"
  ],
  "Writing & Translation": [
    "Content Writing & Blogging",
    "Copywriting",
    "Creative Writing",
    "Technical Writing",
    "Translation & Localization",
    "Proofreading & Editing",
    "Other Writing & Translation"
  ],
  "Marketing & Sales": [
    "Search Engine Optimization (SEO)",
    "Social Media Marketing (SMM)",
    "Search Engine Marketing (SEM/PPC)",
    "Email Marketing",
    "Content Marketing",
    "Lead Generation & Sales",
    "Other Marketing & Sales"
  ],
  "Admin & Customer Support": [
    "Virtual Assistant",
    "Data Entry",
    "Customer Support (Chat/Email/Phone)",
    "Technical Support",
    "Project Management",
    "Other Admin Support"
  ],
  "IT & Networking": [
    "Cloud Computing (AWS/GCP/Azure)",
    "System Administration",
    "Network Security & Cyber Security",
    "DevOps Engineering",
    "Database Administration",
    "Other IT & Networking"
  ],
  "Data Science & Analytics": [
    "Data Analysis & Visualization",
    "Machine Learning & AI",
    "Data Engineering",
    "Business Intelligence",
    "Quantitative Analysis",
    "Other Data Science"
  ],
  "Engineering & Architecture": [
    "CAD Design & Drafting",
    "3D Modeling & CAD",
    "Civil & Structural Engineering",
    "Mechanical Engineering",
    "Electrical Engineering",
    "Other Engineering"
  ],
  "Legal": [
    "Contract Law & Drafting",
    "Intellectual Property (IP)",
    "Corporate & Business Law",
    "Legal Research & Writing",
    "Other Legal Services"
  ],
  "Finance & Accounting": [
    "Bookkeeping",
    "Tax Preparation & Planning",
    "Financial Analysis & Modeling",
    "Accounting & Auditing",
    "Personal Finance & Wealth Management",
    "Other Finance & Accounting"
  ]
};

const projectDurations = [
  "Less than 1 week", "1-2 weeks", "2-4 weeks", "1-3 months", "3-6 months", "More than 6 months"
];


export default function FreelancerProfile() {
  const params = useParams();
  const freelancer_id = params.freelancer_id || params.id;
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("about");
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showHireModal, setShowHireModal] = useState(false);
  const [hireProject, setHireProject] = useState({
    title: "",
    description: "",
    category: "",
    subcategory: "",
    skills: "",
    budgetType: "fixed",
    fixedBudget: "",
    minHourlyRate: "",
    maxHourlyRate: "",
    duration: "1-2 weeks",
    deadline: ""
  });
  const [hireLoading, setHireLoading] = useState(false);
  const [hireError, setHireError] = useState(null);
  const [hireSuccess, setHireSuccess] = useState(false);

  const handleHireChange = (e) => {
    const { name, value } = e.target;
    if (name === 'category') {
      setHireProject({
        ...hireProject,
        category: value,
        subcategory: ""
      });
    } else {
      setHireProject({
        ...hireProject,
        [name]: value
      });
    }
  };

  const handleHireSubmit = async (e) => {
    e.preventDefault();
    if (!hireProject.title.trim() || !hireProject.description.trim() || !hireProject.category) {
      setHireError("Please fill out all required fields.");
      return;
    }

    setHireLoading(true);
    setHireError(null);
    setHireSuccess(false);

    try {
      const accessToken = localStorage.getItem("access_token");
      if (!accessToken) {
        setHireError("You must be logged in to hire freelancers.");
        setHireLoading(false);
        return;
      }

      const skillsArray = hireProject.skills
        ? hireProject.skills.split(",").map(s => s.trim()).filter(Boolean)
        : [];

      const payload = {
        title: hireProject.title,
        description: hireProject.description,
        category: hireProject.category,
        subcategory: hireProject.subcategory || null,
        skills: skillsArray,
        budgetType: hireProject.budgetType,
        fixedBudget: hireProject.budgetType === 'fixed' ? parseFloat(hireProject.fixedBudget) : null,
        minHourlyRate: hireProject.budgetType === 'hourly' ? parseFloat(hireProject.minHourlyRate) : null,
        maxHourlyRate: hireProject.budgetType === 'hourly' ? parseFloat(hireProject.maxHourlyRate) : null,
        duration: hireProject.duration,
        deadline: hireProject.deadline || null,
        freelancerId: freelancer_id
      };

      const response = await fetch(`${API.BaseUrl}/client/projects`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${accessToken}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || data.message || "Failed to create direct hire project");
      }

      setHireSuccess(true);
      setHireProject({
        title: "",
        description: "",
        category: "",
        subcategory: "",
        skills: "",
        budgetType: "fixed",
        fixedBudget: "",
        minHourlyRate: "",
        maxHourlyRate: "",
        duration: "1-2 weeks",
        deadline: ""
      });
      setTimeout(() => {
        setShowHireModal(false);
        setHireSuccess(false);
      }, 2000);
    } catch (err) {
      setHireError(err.message || "Failed to send hire offer");
    } finally {
      setHireLoading(false);
    }
  };

  // Fetch freelancer profile data
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError(null);
        let data;
        try {
          data = await getPublicFreelancerProfile(freelancer_id);
        } catch (initialError) {
          data = await getPublicFreelancerProfile(freelancer_id, { bySlug: true });
        }
        setProfileData(data);
      } catch (err) {
        console.error("Failed to fetch freelancer profile:", err);
        setError(err?.response?.data?.error || err?.message || "Failed to load profile");
      } finally {
        setLoading(false);
      }
    };

    if (freelancer_id) {
      fetchProfile();
    }
  }, [freelancer_id]);

  if (loading) {
    return (
      <>
        <MetaComponent meta={metadata} />
        <MobileNavigation2 />
        <ClientDashboardLayout>
          <div className="dashboard__content bg-light-4">
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-3">Loading freelancer profile...</p>
            </div>
          </div>
        </ClientDashboardLayout>
      </>
    );
  }

  if (error || !profileData) {
    return (
      <>
        <MetaComponent meta={metadata} />
        <MobileNavigation2 />
        <ClientDashboardLayout>
          <div className="dashboard__content bg-light-4">
            <div className="alert alert-danger m-4">
              {error || "Freelancer profile not found"}
            </div>
          </div>
        </ClientDashboardLayout>
      </>
    );
  }

  const { account, profile } = profileData;
  const trustSignals = profileData?.trust_signals || {};
  const profileImage = profile?.profile_picture 
    ? `${import.meta.env.VITE_API_BASE_URL || "http://localhost:2004"}/uploads/${profile.profile_picture}`
    : "/images/team/client-1.png";
  
  // Safe rating display
  const rating = profile?.rating ? Number(profile.rating) : 0;
  const reviewCount = profile?.total_reviews || profile?.review_count || 0;

  return (
    <>
      <MetaComponent meta={{
        title: profile?.meta_title || profile?.title || metadata.title,
        description: profile?.meta_description || profile?.bio || "",
        canonical: `${window.location.origin}/freelancers/${profile?.slug || freelancer_id}`,
        schemaJson: profile?.schema_json || null,
      }} />
      <ClientDashboardLayout>
        <MobileNavigation2 />
        <div className="dashboard__content bg-light-4 p0">
          {/* Profile Header */}
          <div className="bgc-white border-bottom">
              <div className="container-fluid px-0">
                <div className="row g-0">
                  <div className="col-12">
                    <div className="d-flex align-items-center justify-content-between py-3 px-4">
                      {/* Left: Profile Picture + Name & Rating */}
                      <div className="d-flex align-items-center gap-3">
                        <div className="position-relative">
                          <img
                            src={profileImage}
                            alt={account?.user_name || "Profile"}
                            className="rounded-circle"
                            style={{ width: "70px", height: "70px", objectFit: "cover" }}
                            onError={(e) => {
                              e.target.src = "/images/team/client-1.png";
                            }}
                          />
                          <span 
                            className="position-absolute bottom-0 end-0 bg-success rounded-circle"
                            style={{ width: "16px", height: "16px", border: "3px solid white" }}
                          ></span>
                        </div>
                        <div>
                          <h3 className="mb-1" style={{ fontSize: "24px", fontWeight: "600" }}>
                            {profile?.full_name || account?.user_name || "Freelancer"}
                          </h3>
                          <div className="d-flex align-items-center gap-2">
                            <div className="d-flex align-items-center">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <i 
                                  key={star} 
                                  className={star <= Math.floor(rating) ? "fas fa-star text-warning" : "far fa-star text-muted"} 
                                  style={{ fontSize: "14px" }}
                                ></i>
                              ))}
                            </div>
                            <span className="text-muted" style={{ fontSize: "14px" }}>
                              {rating.toFixed(1)} ({reviewCount} reviews)
                            </span>
                          </div>
                          <div className="d-flex flex-wrap gap-2 mt-2">
                            {trustSignals?.is_top_ten_percent && (
                              <span className="badge bg-warning text-dark">Top 10%</span>
                            )}
                            {Number(trustSignals?.passed_assessments || 0) > 0 && (
                              <span className="badge bg-success">Skill-Certified</span>
                            )}
                            {trustSignals?.trusted && (
                              <span className="badge bg-primary">Trusted Freelancer</span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right: Contact & Hire Buttons */}
                      <div className="d-flex gap-2">
                        <button className="ud-btn btn-thm px-4" style={{ fontSize: "16px", fontWeight: "500" }}>
                          Contact
                          <i className="fal fa-arrow-right-long ms-2"></i>
                        </button>
                        <button 
                          onClick={() => setShowHireModal(true)} 
                          className="ud-btn btn-thm px-4" 
                          style={{ 
                            fontSize: "16px", 
                            fontWeight: "500", 
                            backgroundColor: "#28a745", 
                            borderColor: "#28a745", 
                            color: "white" 
                          }}
                        >
                          Hire Me
                          <i className="fal fa-briefcase ms-2"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tab Navigation */}
              <div className="container-fluid px-0">
                <div className="row g-0">
                  <div className="col-12">
                    <ul className="nav nav-tabs border-0 px-4" style={{ gap: "40px" }}>
                      <li className="nav-item">
                        <button
                          className={`nav-link border-0 bg-transparent px-0 pb-3 ${activeTab === "about" ? "active" : ""}`}
                          onClick={() => setActiveTab("about")}
                          style={{
                            color: activeTab === "about" ? "#1d78d3" : "#6c757d",
                            borderBottom: activeTab === "about" ? "3px solid #1d78d3" : "none",
                            fontWeight: "500",
                            fontSize: "15px"
                          }}
                        >
                          About Me
                        </button>
                      </li>
                      <li className="nav-item">
                        <button
                          className={`nav-link border-0 bg-transparent px-0 pb-3 ${activeTab === "portfolio" ? "active" : ""}`}
                          onClick={() => setActiveTab("portfolio")}
                          style={{
                            color: activeTab === "portfolio" ? "#1d78d3" : "#6c757d",
                            borderBottom: activeTab === "portfolio" ? "3px solid #1d78d3" : "none",
                            fontWeight: "500",
                            fontSize: "15px"
                          }}
                        >
                          Portfolio Items
                        </button>
                      </li>
                      <li className="nav-item">
                        <button
                          className={`nav-link border-0 bg-transparent px-0 pb-3 ${activeTab === "reviews" ? "active" : ""}`}
                          onClick={() => setActiveTab("reviews")}
                          style={{
                            color: activeTab === "reviews" ? "#1d78d3" : "#6c757d",
                            borderBottom: activeTab === "reviews" ? "3px solid #1d78d3" : "none",
                            fontWeight: "500",
                            fontSize: "15px"
                          }}
                        >
                          Reviews
                        </button>
                      </li>
                      <li className="nav-item">
                        <button
                          className={`nav-link border-0 bg-transparent px-0 pb-3 ${activeTab === "experience" ? "active" : ""}`}
                          onClick={() => setActiveTab("experience")}
                          style={{
                            color: activeTab === "experience" ? "#1d78d3" : "#6c757d",
                            borderBottom: activeTab === "experience" ? "3px solid #1d78d3" : "none",
                            fontWeight: "500",
                            fontSize: "15px"
                          }}
                        >
                          Experience
                        </button>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Tab Content */}
            <div className="container-fluid px-0 py-4">
              <div className="row g-0">
                <div className="col-12 px-4">
                  {activeTab === "about" && (
                    <div className="ps-widget bgc-white bdrs4 p30 mb30">
                      <h4 className="title mb20">About Me</h4>
                      <p className="text">{profile?.bio || "This freelancer hasn't added a bio yet."}</p>
                      <div className="mt-4">
                        <div className="row">
                          <div className="col-md-6 mb-3">
                            <p className="mb-1"><strong>Title:</strong></p>
                            <p className="text-muted">{profile?.title || "Professional Freelancer"}</p>
                          </div>
                          <div className="col-md-6 mb-3">
                            <p className="mb-1"><strong>Hourly Rate:</strong></p>
                            <p className="text-muted">${profile?.hourly_rate || "50"}/hr</p>
                          </div>
                          <div className="col-md-6 mb-3">
                            <p className="mb-1"><strong>Location:</strong></p>
                            <p className="text-muted">{profile?.location || "Not specified"}</p>
                          </div>
                          <div className="col-md-6 mb-3">
                            <p className="mb-1"><strong>Member Since:</strong></p>
                            <p className="text-muted">{account?.member_since ? new Date(account.member_since).toLocaleDateString() : "Recently joined"}</p>
                          </div>
                          <div className="col-md-6 mb-3">
                            <p className="mb-1"><strong>Projects Completed:</strong></p>
                            <p className="text-muted">{profile?.total_projects_completed || 0}</p>
                          </div>
                          <div className="col-md-6 mb-3">
                            <p className="mb-1"><strong>Success Rate:</strong></p>
                            <p className="text-muted">{profile?.success_rate || "N/A"}%</p>
                          </div>
                          <div className="col-md-6 mb-3">
                            <p className="mb-1"><strong>Passed Skill Assessments:</strong></p>
                            <p className="text-muted">{Number(trustSignals?.passed_assessments || 0)}</p>
                          </div>
                          <div className="col-md-6 mb-3">
                            <p className="mb-1"><strong>Assessment Certificates:</strong></p>
                            <p className="text-muted">{Number(trustSignals?.skill_assessment_certificates || 0)}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === "portfolio" && (
                    <div className="ps-widget bgc-white bdrs4 p30 mb30">
                      <h4 className="title mb20">Portfolio Items</h4>
                      {profileData.portfolio && profileData.portfolio.length > 0 ? (
                        <div className="row">
                          {profileData.portfolio.map((item) => (
                            <div key={item.portfolio_id} className="col-md-4 mb-4">
                              <div className="card h-100 border">
                                {item.images && item.images.length > 0 && (
                                  <img 
                                    src={`${import.meta.env.VITE_API_BASE_URL || "http://localhost:2004"}/uploads/${item.images[0]}`}
                                    alt={item.title}
                                    className="card-img-top"
                                    style={{ height: "200px", objectFit: "cover" }}
                                    onError={(e) => e.target.src = "/images/team/client-1.png"}
                                  />
                                )}
                                <div className="card-body">
                                  <h5 className="card-title">{item.title}</h5>
                                  <p className="card-text text-muted">{item.description}</p>
                                  {item.project_link && (
                                    <a href={item.project_link} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-outline-primary">
                                      View Project
                                    </a>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-4">
                          <i className="fas fa-briefcase text-muted" style={{ fontSize: "48px" }}></i>
                          <p className="text-muted mt-3">No portfolio items added yet.</p>
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === "reviews" && (
                    <div className="ps-widget bgc-white bdrs4 p30 mb30">
                      <h4 className="title mb20">Reviews</h4>
                      {profileData.reviews && profileData.reviews.length > 0 ? (
                        <div>
                          {profileData.reviews.map((review, index) => (
                            <div key={index} className="border-bottom pb-3 mb-3">
                              <div className="d-flex align-items-center gap-2 mb-2">
                                <div className="d-flex">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <i 
                                      key={star} 
                                      className={star <= review.rating ? "fas fa-star text-warning" : "far fa-star text-muted"} 
                                      style={{ fontSize: "14px" }}
                                    ></i>
                                  ))}
                                </div>
                                <span className="text-muted">by {review.client_name}</span>
                              </div>
                              <p>{review.comment}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-4">
                          <i className="fas fa-star text-muted" style={{ fontSize: "48px" }}></i>
                          <p className="text-muted mt-3">No reviews yet. Be the first to review this freelancer!</p>
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === "experience" && (
                    <div className="ps-widget bgc-white bdrs4 p30 mb30">
                      <h4 className="title mb20">Work Experience</h4>
                      {profileData.work_experience && profileData.work_experience.length > 0 ? (
                        <div>
                          {profileData.work_experience.map((exp) => (
                            <div key={exp.experience_id} className="border-bottom pb-4 mb-4 last:border-0">
                              <h5 className="mb-1">{exp.job_title || exp.position}</h5>
                              <p className="text-primary mb-2">{exp.company_name}</p>
                              <p className="text-muted small mb-2">
                                <i className="far fa-calendar me-2"></i>
                                {exp.start_date ? new Date(exp.start_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'N/A'} - {exp.end_date ? new Date(exp.end_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : "Present"}
                              </p>
                              {exp.location && (
                                <p className="text-muted small mb-2">
                                  <i className="far fa-map-marker-alt me-2"></i>
                                  {exp.location}
                                </p>
                              )}
                              {exp.description && <p className="mt-2">{exp.description}</p>}
                              {exp.skills_used && exp.skills_used.length > 0 && (
                                <div className="mt-2">
                                  {exp.skills_used.map((skill, idx) => (
                                    <span key={idx} className="badge bg-light text-dark me-2 mb-2">{skill}</span>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-4">
                          <i className="fas fa-briefcase text-muted" style={{ fontSize: "48px" }}></i>
                          <p className="text-muted mt-3">No work experience added yet.</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Hire Me Modal Overlay */}
          {showHireModal && (
            <div className="custom-modal-overlay d-flex align-items-center justify-content-center" style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: "rgba(0,0,0,0.5)",
              zIndex: 9999,
              overflowY: "auto",
              padding: "20px"
            }}>
              <div className="bg-white rounded-4 shadow p-4" style={{ width: "100%", maxWidth: "600px", maxHeight: "90vh", overflowY: "auto" }}>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h4 className="fw-bold mb-0">Hire {profile?.full_name || account?.user_name}</h4>
                  <button onClick={() => setShowHireModal(false)} className="btn btn-link text-muted p-0" style={{ textDecoration: "none", fontSize: "20px" }}>
                    <i className="fas fa-times"></i>
                  </button>
                </div>

                {hireSuccess ? (
                  <div className="alert alert-success text-center py-4 my-3">
                    <i className="fas fa-check-circle text-success mb-2" style={{ fontSize: "40px" }}></i>
                    <h5>Offer Sent Successfully!</h5>
                    <p className="text-muted mb-0">A direct project offer has been sent to the freelancer.</p>
                  </div>
                ) : (
                  <form onSubmit={handleHireSubmit}>
                    {hireError && <div className="alert alert-danger p-2 small">{hireError}</div>}
                    
                    <div className="mb-3">
                      <label className="form-label fw-semibold">Project Title <span className="text-danger">*</span></label>
                      <input
                        type="text"
                        name="title"
                        className="form-control"
                        value={hireProject.title}
                        onChange={handleHireChange}
                        placeholder="e.g. Need Web Development"
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-semibold">Description <span className="text-danger">*</span></label>
                      <textarea
                        name="description"
                        className="form-control"
                        value={hireProject.description}
                        onChange={handleHireChange}
                        rows="4"
                        placeholder="Describe the scope of work..."
                        required
                      ></textarea>
                    </div>

                    <div className="row mb-3">
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">Category <span className="text-danger">*</span></label>
                        <select
                          name="category"
                          className="form-select"
                          value={hireProject.category}
                          onChange={handleHireChange}
                          required
                        >
                          <option value="">Select Category</option>
                          {categories.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">Subcategory</label>
                        <select
                          name="subcategory"
                          className="form-select"
                          value={hireProject.subcategory}
                          onChange={handleHireChange}
                          disabled={!hireProject.category}
                        >
                          <option value="">Select Subcategory</option>
                          {hireProject.category && subcategoriesMap[hireProject.category]?.map(s => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-semibold">Required Skills (Comma separated)</label>
                      <input
                        type="text"
                        name="skills"
                        className="form-control"
                        value={hireProject.skills}
                        onChange={handleHireChange}
                        placeholder="React, CSS, Node.js"
                      />
                    </div>

                    <div className="row mb-3">
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">Budget Type</label>
                        <select
                          name="budgetType"
                          className="form-select"
                          value={hireProject.budgetType}
                          onChange={handleHireChange}
                        >
                          <option value="fixed">Fixed Price</option>
                          <option value="hourly">Hourly Rate</option>
                        </select>
                      </div>
                      <div className="col-md-6">
                        {hireProject.budgetType === 'fixed' ? (
                          <div>
                            <label className="form-label fw-semibold">Fixed Budget ($)</label>
                            <input
                              type="number"
                              name="fixedBudget"
                              className="form-control"
                              value={hireProject.fixedBudget}
                              onChange={handleHireChange}
                              placeholder="e.g. 500"
                              required
                            />
                          </div>
                        ) : (
                          <div className="row">
                            <div className="col-6">
                              <label className="form-label fw-semibold">Min ($/hr)</label>
                              <input
                                type="number"
                                name="minHourlyRate"
                                className="form-control"
                                value={hireProject.minHourlyRate}
                                onChange={handleHireChange}
                                placeholder="e.g. 20"
                                required
                              />
                            </div>
                            <div className="col-6">
                              <label className="form-label fw-semibold">Max ($/hr)</label>
                              <input
                                type="number"
                                name="maxHourlyRate"
                                className="form-control"
                                value={hireProject.maxHourlyRate}
                                onChange={handleHireChange}
                                placeholder="e.g. 50"
                                required
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="row mb-3">
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">Duration</label>
                        <select
                          name="duration"
                          className="form-select"
                          value={hireProject.duration}
                          onChange={handleHireChange}
                        >
                          {projectDurations.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">Deadline</label>
                        <input
                          type="date"
                          name="deadline"
                          className="form-control"
                          value={hireProject.deadline}
                          onChange={handleHireChange}
                        />
                      </div>
                    </div>

                    <div className="d-flex justify-content-end gap-2 mt-4">
                      <button type="button" onClick={() => setShowHireModal(false)} className="btn btn-secondary px-4 py-2 rounded-3" disabled={hireLoading}>
                        Cancel
                      </button>
                      <button type="submit" className="btn btn-primary px-4 py-2 rounded-3" disabled={hireLoading} style={{ backgroundColor: "#1d78d3", borderColor: "#1d78d3" }}>
                        {hireLoading ? "Sending Offer..." : "Send Hire Offer"}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}
      </ClientDashboardLayout>
    </>
  );
}

