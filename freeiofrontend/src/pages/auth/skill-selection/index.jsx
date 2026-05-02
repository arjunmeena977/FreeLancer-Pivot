import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import MetaComponent from "@/components/common/MetaComponent";
import { skillCategories } from "@/data/skills";
import { API, EndPoint } from "@/Common/ServerAPI";

const metadata = {
  title: "Select Your Skills - Freeio",
};

export default function SkillSelectionPage() {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const MAX_SKILLS = 20;

  // Get user from localStorage to check user type
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  // Filter skills based on search query
  const getFilteredSkills = () => {
    if (!selectedCategory) return [];

    const category = skillCategories.find(cat => cat.id === selectedCategory);
    if (!category) return [];

    if (!searchQuery.trim()) return category.skills;

    return category.skills.filter(skill =>
      skill.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  };

  // Handle category selection
  const handleCategorySelect = (categoryId) => {
    setSelectedCategory(categoryId);
    setSearchQuery("");
  };

  // Handle skill toggle
  const handleSkillToggle = (skill) => {
    const isSelected = selectedSkills.some(s => s.id === skill.id);

    if (isSelected) {
      setSelectedSkills(selectedSkills.filter(s => s.id !== skill.id));
    } else {
      if (selectedSkills.length < MAX_SKILLS) {
        setSelectedSkills([...selectedSkills, skill]);
      }
    }
  };

  // Handle skill removal
  const handleSkillRemove = (skillId) => {
    setSelectedSkills(selectedSkills.filter(s => s.id !== skillId));
  };

  // Handle search
  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  // Handle next button
  const handleNext = async () => {
    if (selectedSkills.length === 0) {
      setError("Please select at least one skill to continue");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      // Get access token from localStorage
      const accessToken = localStorage.getItem("access_token");

      if (!accessToken) {
        setError("Session expired. Please login again.");
        navigate("/login");
        return;
      }

      // Map frontend skills to backend format (skill_name)
      const skillsPayload = selectedSkills.map(skill => skill.name);

      const response = await fetch(`${API.BaseUrl}${EndPoint.onboardingSkills}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${accessToken}`
        },
        body: JSON.stringify({ skills: skillsPayload })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to save skills");
      }

      // Save skills to localStorage as backup
      localStorage.setItem("userSkills", JSON.stringify(selectedSkills));

      // Navigate to connect profile page
      navigate("/connect-profile");
    } catch (err) {
      console.error("Error saving skills:", err);
      setError(err.message || "Failed to save skills. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const filteredSkills = getFilteredSkills();
  const selectedCategoryData = skillCategories.find(cat => cat.id === selectedCategory);

  return (
    <>
      <MetaComponent meta={metadata} />

      <section className="our-register pt60 pb60">
        <div className="container">
          {/* Header */}
          <div className="row">
            <div className="col-lg-8 m-auto wow fadeInUp" data-wow-delay="300ms">
              <div className="main-title text-center mb40">
                <h2 className="title">Tell us your top skills</h2>
                <p className="paragraph">
                  This helps us recommend jobs for you.
                </p>
              </div>
            </div>
          </div>

          {/* Search Bar */}
          <div className="row mb30">
            <div className="col-lg-10 mx-auto">
              <div className="search-field">
                <div className="ud-search style2 bdrs12 position-relative">
                  <div className="input-group">
                    <span className="input-group-text">
                      <i className="flaticon-search" />
                    </span>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Search a skill"
                      value={searchQuery}
                      onChange={handleSearchChange}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* OR Divider */}
          <div className="row mb30">
            <div className="col-lg-10 mx-auto">
              <div className="text-center position-relative">
                <hr className="mb0" />
                <span
                  className="position-absolute top-50 start-50 translate-middle bg-white px-3 fw500"
                  style={{ color: "#6c757d" }}
                >
                  OR
                </span>
              </div>
            </div>
          </div>

          {/* Three Column Layout */}
          <div className="row wow fadeInUp" data-wow-delay="300ms">
            {/* Column 1: Category Selection */}
            <div className="col-lg-4 col-md-12 mb30">
              <div className="skill-selection-box bgc-white p30 bdrs12 default-box-shadow1 h-100">
                <h5 className="title mb20">Select a category</h5>
                <div className="category-list" style={{ maxHeight: "450px", overflowY: "auto" }}>
                  {skillCategories.map((category) => (
                    <div
                      key={category.id}
                      className={`category-item d-flex align-items-center justify-content-between p15 mb10 bdrs8 cursor-pointer ${selectedCategory === category.id ? "bgc-thm-light" : "bgc-light"
                        }`}
                      onClick={() => handleCategorySelect(category.id)}
                      style={{
                        cursor: "pointer",
                        transition: "all 0.3s ease",
                        border: selectedCategory === category.id ? "2px solid #1565C0" : "2px solid transparent",
                      }}
                    >
                      <div className="d-flex align-items-center">
                        <i className={`${category.icon} fz24 me-3`} style={{ color: "#1565C0" }} />
                        <span className="fw500">{category.name}</span>
                      </div>
                      <i className="far fa-chevron-right" />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Column 2: Skill Selection */}
            <div className="col-lg-4 col-md-12 mb30">
              <div className="skill-selection-box bgc-white p30 bdrs12 default-box-shadow1 h-100">
                <h5 className="title mb20">
                  {selectedCategoryData ? selectedCategoryData.name : "No category selected"}
                </h5>
                {!selectedCategory ? (
                  <div className="text-center py-5">
                    <p className="text-muted">
                      Select a category to start adding skills to your profile.
                    </p>
                  </div>
                ) : (
                  <div className="skills-list" style={{ maxHeight: "450px", overflowY: "auto" }}>
                    {filteredSkills.length === 0 ? (
                      <div className="text-center py-5">
                        <p className="text-muted">No skills found matching "{searchQuery}"</p>
                      </div>
                    ) : (
                      filteredSkills.map((skill) => {
                        const isSelected = selectedSkills.some(s => s.id === skill.id);
                        const isMaxReached = selectedSkills.length >= MAX_SKILLS && !isSelected;

                        return (
                          <div
                            key={skill.id}
                            className={`skill-item d-flex align-items-center justify-content-between p15 mb10 bdrs8 ${isMaxReached ? "opacity-50" : "cursor-pointer"
                              }`}
                            onClick={() => !isMaxReached && handleSkillToggle(skill)}
                            style={{
                              cursor: isMaxReached ? "not-allowed" : "pointer",
                              border: "1px solid #e9ecef",
                              transition: "all 0.3s ease",
                            }}
                          >
                            <div>
                              <div className="fw500">{skill.name}</div>
                              <small className="text-muted">({skill.jobCount} jobs)</small>
                            </div>
                            {isSelected ? (
                              <i className="far fa-check-circle fz20" style={{ color: "#1565C0" }} />
                            ) : (
                              <i className="far fa-plus-circle fz20 text-muted" />
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Column 3: Selected Skills */}
            <div className="col-lg-4 col-md-12 mb30">
              <div className="skill-selection-box bgc-white p30 bdrs12 default-box-shadow1 h-100">
                <h5 className="title mb20">
                  {selectedSkills.length} out of {MAX_SKILLS} skills selected
                </h5>
                {selectedSkills.length === 0 ? (
                  <div className="text-center py-5">
                    <p className="text-muted">
                      Select at least one skill to help us recommend customized jobs for you.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="mb20">
                      <p className="fw500 mb10">
                        {selectedSkills.reduce((total, skill) => total + skill.jobCount, 0).toLocaleString()} jobs matching your skills
                      </p>
                    </div>
                    <div className="selected-skills-list" style={{ maxHeight: "350px", overflowY: "auto" }}>
                      {selectedSkills.map((skill) => (
                        <div
                          key={skill.id}
                          className="selected-skill-tag d-inline-flex align-items-center bdrs20 px15 py10 me10 mb10"
                          style={{
                            backgroundColor: "#f0f7f4",
                            border: "1px solid #1565C0",
                          }}
                        >
                          <span className="me-2">{skill.name}</span>
                          <i
                            className="far fa-times cursor-pointer"
                            onClick={() => handleSkillRemove(skill.id)}
                            style={{ cursor: "pointer", color: "#1565C0" }}
                          />
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="row mt20">
              <div className="col-lg-10 mx-auto">
                <div className="alert alert-danger" role="alert">
                  <i className="fas fa-exclamation-circle me-2" />
                  {error}
                </div>
              </div>
            </div>
          )}

          {/* Next Button */}
          <div className="row mt40">
            <div className="col-lg-10 mx-auto text-end">
              <button
                className="ud-btn btn-thm default-box-shadow2"
                type="button"
                onClick={handleNext}
                disabled={selectedSkills.length === 0 || isLoading}
                style={{
                  minWidth: "150px",
                  opacity: (selectedSkills.length === 0 || isLoading) ? 0.5 : 1,
                  cursor: (selectedSkills.length === 0 || isLoading) ? "not-allowed" : "pointer",
                }}
              >
                {isLoading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" />
                    Saving...
                  </>
                ) : (
                  <>
                    Next
                    <i className="fal fa-arrow-right-long ms-2" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
