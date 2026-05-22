import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getPublicFreelancerProfile } from "@/services/publicApi";
import MetaComponent from "@/components/common/MetaComponent";
import ClientDashboardLayout from "@/components/dashboard/ClientDashboardLayout";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import Header16 from "@/components/header/Header16";

const metadata = {
  title: "Freelancer Profile - Freeio",
};

export default function FreelancerProfile() {
  const { freelancer_id } = useParams();
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const data = await getPublicFreelancerProfile(freelancer_id);
        setProfileData(data);
      } catch (err) {
        console.error("Failed to fetch profile:", err);
        setError(err?.response?.data?.error || "Failed to load profile");
      } finally {
        setLoading(false);
      }
    };

    if (freelancer_id) {
      fetchProfile();
    }
  }, [freelancer_id]);

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });
  };

  const formatDateFull = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <>
        <MetaComponent meta={metadata} />
        <ClientDashboardLayout>
          <MobileNavigation2 />
          <div className="dashboard__main pl0-md">
            <div className="dashboard__content bg-light-4">
              <div className="row pb40">
                <div className="col-lg-12">
                  <div className="dashboard_title_area">
                    <h2>Freelancer Profile</h2>
                    <p className="text">Loading freelancer information...</p>
                  </div>
                </div>
              </div>
              <div className="row">
                <div className="col-12">
                  <div className="text-center py-5">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-3">Loading profile...</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </ClientDashboardLayout>
      </>
    );
  }

  if (error) {
    return (
      <>
        <MetaComponent meta={metadata} />
        <ClientDashboardLayout>
          <MobileNavigation2 />
          <div className="dashboard__main pl0-md">
            <div className="dashboard__content bg-light-4">
              <div className="row pb40">
                <div className="col-lg-12">
                  <div className="dashboard_title_area">
                    <h2>Freelancer Profile</h2>
                    <p className="text">Error loading profile</p>
                  </div>
                </div>
              </div>
              <div className="row">
                <div className="col-12">
                  <div className="alert alert-danger">
                    <h5>Error</h5>
                    <p>{error}</p>
                    <button className="ud-btn btn-dark btn-sm mt-2" onClick={() => navigate(-1)}>
                      <i className="flaticon-left me-2"></i>Go Back
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </ClientDashboardLayout>
      </>
    );
  }

  const { account, profile, portfolio, skills, education, workExperience, certifications, awards, languages } = profileData || {};

  return (
    <>
      <MetaComponent 
        meta={{
          title: `${account?.user_name || "Freelancer"} - ${profile?.title || "Profile"} | Freeio`,
        }} 
      />
      <div className="wrapper ovh">
        <div className="preloader" />
        <Header16 />

        <div className="body_content">
          {/* Hero/Header Section with Cover Image */}
          <section 
            className="pt-0 pb-0" 
            style={{
              backgroundImage: profile?.cover_image 
                ? `url(${profile.cover_image})` 
                : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              backgroundSize: "cover",
              backgroundPosition: "center",
              height: "280px",
              position: "relative"
            }}
          >
            <div style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: "rgba(0, 0, 0, 0.3)"
            }} />
          </section>

          {/* Profile Header */}
          <section className="pt-0" style={{ fontFamily: "Poppins, sans-serif", marginTop: "-80px", position: "relative", zIndex: 1 }}>
            <div className="container">
              <div className="row">
                <div className="col-lg-12">
                  <div className="card border-0 shadow-lg">
                    <div className="card-body p-4">
                      <div className="d-flex align-items-start flex-wrap gap-4">
                        {/* Profile Picture */}
                        <div style={{ position: "relative", marginTop: "-60px" }}>
                          <img
                            src={
                              profile?.profile_picture ||
                              `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                account?.user_name || "User"
                              )}&size=120&background=1d78d3&color=fff`
                            }
                            alt={account?.user_name}
                            className="rounded-circle border border-5 border-white shadow"
                            width="120"
                            height="120"
                            style={{ objectFit: "cover", background: "#fff" }}
                          />
                          {profile?.availability === "available" && (
                            <span 
                              className="position-absolute bottom-0 end-0 bg-success rounded-circle border border-3 border-white"
                              style={{ width: "24px", height: "24px" }}
                              title="Available"
                            />
                          )}
                        </div>

                        {/* Profile Info */}
                        <div className="flex-grow-1">
                          <div className="d-flex justify-content-between align-items-start flex-wrap">
                            <div>
                              <h2 className="mb-1" style={{ fontWeight: 600 }}>
                                {account?.user_name || "Unknown User"}
                                <span className="text-muted ms-2" style={{ fontSize: "0.9rem", fontWeight: 400 }}>
                                  @{account?.user_name?.toLowerCase().replace(/\s+/g, "") || ""}
                                </span>
                              </h2>
                              <h5 className="text-muted mb-2" style={{ fontWeight: 400 }}>
                                {profile?.title || "Freelancer"}
                              </h5>
                              <div className="d-flex align-items-center gap-3 mb-2 flex-wrap">
                                {profile?.rating > 0 && (
                                  <div className="d-flex align-items-center">
                                    <span className="text-warning me-1" style={{ fontSize: "1.1rem" }}>
                                      {"★".repeat(Math.round(profile.rating))}
                                      {"☆".repeat(5 - Math.round(profile.rating))}
                                    </span>
                                    <span style={{ fontWeight: 500 }}>
                                      {parseFloat(profile.rating).toFixed(1)}
                                    </span>
                                  </div>
                                )}
                                {profile?.total_reviews > 0 && (
                                  <span className="text-muted">
                                    <i className="flaticon-review me-1"></i>
                                    {profile.total_reviews} {profile.total_reviews === 1 ? "Review" : "Reviews"}
                                  </span>
                                )}
                                {profile?.location && (
                                  <span className="text-muted">
                                    <i className="flaticon-place me-1"></i>
                                    {profile.location}
                                  </span>
                                )}
                                {account?.member_since && (
                                  <span className="text-muted">
                                    <i className="flaticon-calendar me-1"></i>
                                    Joined {formatDate(account.member_since)}
                                  </span>
                                )}
                              </div>
                              {profile?.hourly_rate && (
                                <p className="mb-2">
                                  <strong style={{ fontSize: "1.3rem", color: "#1d78d3" }}>
                                    ${profile.hourly_rate} USD / Hour
                                  </strong>
                                </p>
                              )}
                            </div>
                            
                            {/* CTA Buttons */}
                            <div className="d-flex gap-2 flex-wrap">
                              <button className="ud-btn btn-thm" style={{ fontFamily: "Poppins, sans-serif" }}>
                                <i className="flaticon-email me-2"></i>
                                Contact Me
                              </button>
                              <button className="ud-btn btn-white" style={{ fontFamily: "Poppins, sans-serif" }}>
                                <i className="flaticon-like me-2"></i>
                                Save
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Stats Bar */}
                      {(profile?.total_projects_completed > 0 || profile?.success_rate > 0) && (
                        <div className="row mt-4 pt-3 border-top">
                          {profile?.total_projects_completed > 0 && (
                            <div className="col-6 col-md-3 text-center">
                              <h4 style={{ fontWeight: 600, color: "#1d78d3" }}>
                                {profile.total_projects_completed}
                              </h4>
                              <p className="text-muted mb-0" style={{ fontSize: "0.9rem" }}>Projects Completed</p>
                            </div>
                          )}
                          {profile?.success_rate > 0 && (
                            <div className="col-6 col-md-3 text-center">
                              <h4 style={{ fontWeight: 600, color: "#1d78d3" }}>
                                {profile.success_rate}%
                              </h4>
                              <p className="text-muted mb-0" style={{ fontSize: "0.9rem" }}>Success Rate</p>
                            </div>
                          )}
                          {profile?.response_time && (
                            <div className="col-6 col-md-3 text-center">
                              <h4 style={{ fontWeight: 600, color: "#1d78d3" }}>
                                {profile.response_time} min
                              </h4>
                              <p className="text-muted mb-0" style={{ fontSize: "0.9rem" }}>Response Time</p>
                            </div>
                          )}
                          {profile?.profile_views > 0 && (
                            <div className="col-6 col-md-3 text-center">
                              <h4 style={{ fontWeight: 600, color: "#1d78d3" }}>
                                {profile.profile_views}
                              </h4>
                              <p className="text-muted mb-0" style={{ fontSize: "0.9rem" }}>Profile Views</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Main Content */}
          <section className="pt-30 pb-90" style={{ fontFamily: "Poppins, sans-serif" }}>
            <div className="container">
              <div className="row">
                <div className="col-lg-12">
                  {/* About/Bio */}
                  {profile?.bio && (
                    <div className="card border-0 shadow-sm mb-4">
                      <div className="card-body p-4">
                        <h4 className="mb-3" style={{ fontWeight: 600 }}>About</h4>
                        <p style={{ lineHeight: 1.8, whiteSpace: "pre-wrap" }}>{profile.bio}</p>
                      </div>
                    </div>
                  )}

                  {/* Skills */}
                  {skills && skills.length > 0 && (
                    <div className="card border-0 shadow-sm mb-4">
                      <div className="card-body p-4">
                        <h4 className="mb-3" style={{ fontWeight: 600 }}>Skills</h4>
                        <div className="d-flex flex-wrap gap-2">
                          {skills.map((skill, index) => (
                            <span
                              key={index}
                              className="badge"
                              style={{
                                backgroundColor: "#f0f4ff",
                                color: "#1d78d3",
                                padding: "8px 16px",
                                fontSize: "0.9rem",
                                fontWeight: 500,
                                border: "1px solid #d4e2ff"
                              }}
                            >
                              {skill.skill_name}
                              {skill.proficiency_level && (
                                <span className="ms-2 text-muted" style={{ fontSize: "0.85rem" }}>
                                  • {skill.proficiency_level}
                                </span>
                              )}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Portfolio */}
                  {portfolio && portfolio.length > 0 && (
                    <div className="card border-0 shadow-sm mb-4">
                      <div className="card-body p-4">
                        <h4 className="mb-4" style={{ fontWeight: 600 }}>Portfolio</h4>
                        <div className="row g-4">
                          {portfolio.map((item, index) => (
                            <div className="col-md-6 col-lg-4" key={index}>
                              <div className="card h-100 border">
                                {item.images && item.images.length > 0 && (
                                  <div 
                                    style={{ 
                                      height: "200px", 
                                      background: "#f5f5f5",
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "center",
                                      overflow: "hidden"
                                    }}
                                  >
                                    <img 
                                      src={item.images[0]} 
                                      alt={item.title}
                                      style={{ 
                                        width: "100%", 
                                        height: "100%", 
                                        objectFit: "cover" 
                                      }}
                                    />
                                  </div>
                                )}
                                {(!item.images || item.images.length === 0) && (
                                  <div 
                                    style={{ 
                                      height: "200px", 
                                      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "center"
                                    }}
                                  >
                                    <i className="flaticon-content" style={{ fontSize: "3rem", color: "white" }}></i>
                                  </div>
                                )}
                                <div className="card-body">
                                  <h6 style={{ fontWeight: 600 }}>{item.title}</h6>
                                  <p className="text-muted mb-2" style={{ fontSize: "0.9rem", lineHeight: 1.5 }}>
                                    {item.description && item.description.length > 100
                                      ? item.description.substring(0, 100) + "..."
                                      : item.description}
                                  </p>
                                  {item.skills_used && item.skills_used.length > 0 && (
                                    <div className="mb-2">
                                      {item.skills_used.slice(0, 3).map((skill, idx) => (
                                        <span
                                          key={idx}
                                          className="badge bg-light text-dark me-1 mb-1"
                                          style={{ fontSize: "0.75rem" }}
                                        >
                                          {skill}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                  {item.project_link && (
                                    <a 
                                      href={item.project_link} 
                                      target="_blank" 
                                      rel="noopener noreferrer"
                                      className="text-decoration-none"
                                      style={{ color: "#1d78d3", fontSize: "0.9rem" }}
                                    >
                                      View Project <i className="flaticon-right-arrow ms-1"></i>
                                    </a>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Reviews Section Placeholder */}
                  {profile?.total_reviews > 0 && (
                    <div className="card border-0 shadow-sm mb-4">
                      <div className="card-body p-4">
                        <h4 className="mb-3" style={{ fontWeight: 600 }}>Reviews</h4>
                        <div className="text-center py-4 text-muted">
                          <i className="flaticon-review" style={{ fontSize: "3rem", opacity: 0.3 }}></i>
                          <p className="mt-2">No reviews to see here!</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Work Experience */}
                  {workExperience && workExperience.length > 0 && (
                    <div className="card border-0 shadow-sm mb-4">
                      <div className="card-body p-4">
                        <h4 className="mb-4" style={{ fontWeight: 600 }}>Experience</h4>
                        {workExperience.map((exp, index) => (
                          <div key={index} className={`d-flex gap-3 ${index < workExperience.length - 1 ? "mb-4 pb-4 border-bottom" : ""}`}>
                            <div 
                              className="flex-shrink-0"
                              style={{
                                width: "48px",
                                height: "48px",
                                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                                borderRadius: "8px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center"
                              }}
                            >
                              <i className="flaticon-briefcase" style={{ color: "white", fontSize: "1.2rem" }}></i>
                            </div>
                            <div className="flex-grow-1">
                              <h6 style={{ fontWeight: 600, marginBottom: "4px" }}>
                                {exp.job_title || exp.position}
                              </h6>
                              <p className="text-muted mb-1" style={{ fontSize: "0.95rem" }}>
                                {exp.company_name}
                                {exp.employment_type && ` • ${exp.employment_type}`}
                              </p>
                              <p className="text-muted mb-2" style={{ fontSize: "0.9rem" }}>
                                {formatDate(exp.start_date)} - {exp.is_current ? "Present" : formatDate(exp.end_date)}
                                {exp.location && ` • ${exp.location}`}
                              </p>
                              {exp.description && (
                                <p style={{ fontSize: "0.95rem", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
                                  {exp.description}
                                </p>
                              )}
                              {exp.skills_used && exp.skills_used.length > 0 && (
                                <div className="mt-2">
                                  {exp.skills_used.map((skill, idx) => (
                                    <span
                                      key={idx}
                                      className="badge bg-light text-dark me-1 mb-1"
                                      style={{ fontSize: "0.8rem", fontWeight: 400 }}
                                    >
                                      {skill}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Education */}
                  {education && education.length > 0 && (
                    <div className="card border-0 shadow-sm mb-4">
                      <div className="card-body p-4">
                        <h4 className="mb-4" style={{ fontWeight: 600 }}>Education</h4>
                        {education.map((edu, index) => (
                          <div key={index} className={`d-flex gap-3 ${index < education.length - 1 ? "mb-4 pb-4 border-bottom" : ""}`}>
                            <div 
                              className="flex-shrink-0"
                              style={{
                                width: "48px",
                                height: "48px",
                                background: "#ffeaa7",
                                borderRadius: "8px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center"
                              }}
                            >
                              <i className="flaticon-mortarboard" style={{ color: "#6c5ce7", fontSize: "1.2rem" }}></i>
                            </div>
                            <div className="flex-grow-1">
                              <h6 style={{ fontWeight: 600, marginBottom: "4px" }}>
                                {edu.degree}
                                {edu.field_of_study && ` in ${edu.field_of_study}`}
                              </h6>
                              <p className="text-muted mb-1" style={{ fontSize: "0.95rem" }}>
                                {edu.institution_name}
                              </p>
                              <p className="text-muted mb-2" style={{ fontSize: "0.9rem" }}>
                                {formatDate(edu.start_date)} - {edu.is_current ? "Present" : formatDate(edu.end_date)}
                                {edu.location && ` • ${edu.location}`}
                              </p>
                              {edu.grade && (
                                <p className="mb-2" style={{ fontSize: "0.95rem" }}>
                                  <strong>Grade:</strong> {edu.grade}
                                </p>
                              )}
                              {edu.description && (
                                <p style={{ fontSize: "0.95rem", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
                                  {edu.description}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Certifications/Qualifications */}
                  {certifications && certifications.length > 0 && (
                    <div className="card border-0 shadow-sm mb-4">
                      <div className="card-body p-4">
                        <h4 className="mb-4" style={{ fontWeight: 600 }}>Qualifications</h4>
                        {certifications.map((cert, index) => (
                          <div key={index} className={`d-flex gap-3 ${index < certifications.length - 1 ? "mb-4 pb-4 border-bottom" : ""}`}>
                            <div 
                              className="flex-shrink-0"
                              style={{
                                width: "48px",
                                height: "48px",
                                background: "#a29bfe",
                                borderRadius: "8px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center"
                              }}
                            >
                              <i className="flaticon-badge" style={{ color: "white", fontSize: "1.2rem" }}></i>
                            </div>
                            <div className="flex-grow-1">
                              <h6 style={{ fontWeight: 600, marginBottom: "4px" }}>{cert.title}</h6>
                              <p className="text-muted mb-1" style={{ fontSize: "0.95rem" }}>
                                {cert.issuing_organization}
                              </p>
                              <p className="text-muted mb-2" style={{ fontSize: "0.9rem" }}>
                                Issued {formatDateFull(cert.issue_date)}
                                {cert.expiry_date && ` • Expires ${formatDateFull(cert.expiry_date)}`}
                              </p>
                              {cert.credential_id && (
                                <p className="text-muted mb-2" style={{ fontSize: "0.9rem" }}>
                                  <strong>Credential ID:</strong> {cert.credential_id}
                                </p>
                              )}
                              {cert.credential_url && (
                                <a 
                                  href={cert.credential_url} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="text-decoration-none"
                                  style={{ color: "#1d78d3", fontSize: "0.9rem" }}
                                >
                                  View Credential <i className="flaticon-right-arrow ms-1"></i>
                                </a>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Awards/Publications */}
                  {awards && awards.length > 0 && (
                    <div className="card border-0 shadow-sm mb-4">
                      <div className="card-body p-4">
                        <h4 className="mb-4" style={{ fontWeight: 600 }}>Publications</h4>
                        {awards.map((award, index) => (
                          <div key={index} className={`d-flex gap-3 ${index < awards.length - 1 ? "mb-4 pb-4 border-bottom" : ""}`}>
                            <div 
                              className="flex-shrink-0"
                              style={{
                                width: "48px",
                                height: "48px",
                                background: "#00b894",
                                borderRadius: "8px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center"
                              }}
                            >
                              <i className="flaticon-trophy" style={{ color: "white", fontSize: "1.2rem" }}></i>
                            </div>
                            <div className="flex-grow-1">
                              <h6 style={{ fontWeight: 600, marginBottom: "4px" }}>{award.title}</h6>
                              <p className="text-muted mb-1" style={{ fontSize: "0.95rem" }}>
                                {award.issuer}
                              </p>
                              <p className="text-muted mb-2" style={{ fontSize: "0.9rem" }}>
                                {formatDateFull(award.date_received)}
                              </p>
                              {award.description && (
                                <p style={{ fontSize: "0.95rem", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
                                  {award.description}
                                </p>
                              )}
                              {award.award_url && (
                                <a 
                                  href={award.award_url} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="text-decoration-none"
                                  style={{ color: "#1d78d3", fontSize: "0.9rem" }}
                                >
                                  View Award <i className="flaticon-right-arrow ms-1"></i>
                                </a>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Languages */}
                  {languages && languages.length > 0 && (
                    <div className="card border-0 shadow-sm mb-4">
                      <div className="card-body p-4">
                        <h4 className="mb-3" style={{ fontWeight: 600 }}>Languages</h4>
                        <div className="row">
                          {languages.map((lang, index) => (
                            <div className="col-md-6 mb-3" key={index}>
                              <div className="d-flex align-items-center gap-2">
                                <i className="flaticon-translator text-muted"></i>
                                <div>
                                  <strong>{lang.language_name}</strong>
                                  <span className="text-muted ms-2" style={{ fontSize: "0.9rem" }}>
                                    • {lang.proficiency_level}
                                  </span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Empty State if no data */}
                  {!profile?.bio && 
                   (!skills || skills.length === 0) && 
                   (!portfolio || portfolio.length === 0) && 
                   (!workExperience || workExperience.length === 0) && 
                   (!education || education.length === 0) && 
                   (!certifications || certifications.length === 0) && 
                   (!awards || awards.length === 0) && (
                    <div className="card border-0 shadow-sm mb-4">
                      <div className="card-body p-5 text-center">
                        <i className="flaticon-user" style={{ fontSize: "4rem", color: "#ddd" }}></i>
                        <h5 className="mt-3 text-muted">{"This freelancer hasn't completed their profile yet."}</h5>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
