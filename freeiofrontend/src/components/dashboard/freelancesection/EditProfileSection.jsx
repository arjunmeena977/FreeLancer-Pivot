import { useState, useEffect } from "react";
import { getCompleteProfile, updateCompleteProfile } from "../../../services/profileApi";

export default function EditProfileSection() {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  // Personal Info State
  const [personalInfo, setPersonalInfo] = useState({
    name: "",
    email: "",
    bio: "",
    title: "",
    hourly_rate: "",
    location: "",
    phone: "",
    profile_image: ""
  });

  // Portfolio State
  const [portfolio, setPortfolio] = useState([]);
  const [portfolioUrl, setPortfolioUrl] = useState("");

  // Skills State
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState("");

  // Certifications State
  const [certifications, setCertifications] = useState([]);
  const [certificationInput, setCertificationInput] = useState({
    title: "",
    issuing_organization: "",
    issue_date: ""
  });

  // Languages State
  const [languages, setLanguages] = useState([]);
  const [languageInput, setLanguageInput] = useState({
    language_name: "",
    proficiency_level: ""
  });

  // Fetch profile data on component mount
  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    setLoading(true);
    setMessage({ type: "", text: "" });
    try {
      const data = await getCompleteProfile();
      
      // Populate personal info
      if (data.personal_info) {
        setPersonalInfo({
          name: data.personal_info.user_name || "",
          email: data.personal_info.user_email || "",
          bio: data.personal_info.bio || "",
          title: data.personal_info.title || "",
          hourly_rate: data.personal_info.hourly_rate || "",
          location: data.personal_info.location || "",
          phone: data.personal_info.phone || "",
          profile_image: data.personal_info.profile_image || ""
        });
      }

      // Populate portfolio
      setPortfolio(data.portfolio || []);

      // Populate skills
      setSkills(data.skills || []);

      // Populate certifications
      setCertifications(data.certifications || []);

      // Populate languages
      setLanguages(data.languages || []);
    } catch (error) {
      console.error("Error fetching profile:", error);
      const errorMsg = error?.message || error?.error || "Failed to load profile data. Please try again.";
      setMessage({ type: "error", text: errorMsg });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveChanges = async () => {
    setSaving(true);
    setMessage({ type: "", text: "" });

    try {
      const profileData = {
        personal_info: {
          bio: personalInfo.bio,
          title: personalInfo.title,
          hourly_rate: personalInfo.hourly_rate ? parseFloat(personalInfo.hourly_rate) : null,
          location: personalInfo.location,
          phone: personalInfo.phone,
          profile_image: personalInfo.profile_image
        },
        portfolio: portfolio,
        skills: skills,
        certifications: certifications,
        languages: languages
      };

      console.log("Sending profile data:", profileData);
      const response = await updateCompleteProfile(profileData);
      console.log("Response:", response);
      
      setMessage({ type: "success", text: "Profile updated successfully!" });
      
      // Refresh data after 1 second
      setTimeout(() => {
        fetchProfileData();
      }, 1000);
    } catch (error) {
      console.error("Error saving profile:", error);
      const errorMsg = error?.message || error?.error || "Failed to save profile. Please try again.";
      setMessage({ 
        type: "error", 
        text: errorMsg
      });
    } finally {
      setSaving(false);
    }
  };

  // Add skill to list
  const handleAddSkill = () => {
    if (skillInput.trim()) {
      const newSkill = {
        skill_name: skillInput.trim(),
        proficiency_level: "intermediate",
        years_experience: 1
      };
      setSkills([...skills, newSkill]);
      setSkillInput("");
    }
  };

  // Remove skill
  const handleRemoveSkill = (index) => {
    setSkills(skills.filter((_, i) => i !== index));
  };

  // Add certification
  const handleAddCertification = () => {
    if (certificationInput.title && certificationInput.issuing_organization) {
      setCertifications([...certifications, { ...certificationInput }]);
      setCertificationInput({ title: "", issuing_organization: "", issue_date: "" });
    }
  };

  // Remove certification
  const handleRemoveCertification = (index) => {
    setCertifications(certifications.filter((_, i) => i !== index));
  };

  // Add language
  const handleAddLanguage = () => {
    if (languageInput.language_name && languageInput.proficiency_level) {
      setLanguages([...languages, { ...languageInput }]);
      setLanguageInput({ language_name: "", proficiency_level: "" });
    }
  };

  // Remove language
  const handleRemoveLanguage = (index) => {
    setLanguages(languages.filter((_, i) => i !== index));
  };

  if (loading) {
    return (
      <div className="dashboard__content hover-bgc-color">
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading profile data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard__content hover-bgc-color">
      <div className="row pb40">
        <div className="col-lg-12">
          <div className="dashboard_title_area">
            <h2>Edit Profile</h2>
          </div>
        </div>
      </div>

      {/* Success/Error Message */}
      {message.text && (
        <div className={`alert alert-${message.type === "success" ? "success" : "danger"} mb30`}>
          {message.text}
        </div>
      )}

      {/* ====== Personal Info ====== */}
      <div className="dashboard_card mb40">
        <h4 className="mb20">Personal Info</h4>
        <div className="row">
          <div className="col-md-6 mb20">
            <label>Name</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="Your name" 
              value={personalInfo.name}
              disabled
            />
          </div>
          <div className="col-md-6 mb20">
            <label>Email</label>
            <input 
              type="email" 
              className="form-control" 
              placeholder="Email" 
              value={personalInfo.email}
              disabled
            />
          </div>
          <div className="col-md-6 mb20">
            <label>Professional Title</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="e.g., Full Stack Developer" 
              value={personalInfo.title}
              onChange={(e) => setPersonalInfo({...personalInfo, title: e.target.value})}
            />
          </div>
          <div className="col-md-6 mb20">
            <label>Hourly Rate ($)</label>
            <input 
              type="number" 
              className="form-control" 
              placeholder="50" 
              value={personalInfo.hourly_rate}
              onChange={(e) => setPersonalInfo({...personalInfo, hourly_rate: e.target.value})}
            />
          </div>
          <div className="col-md-6 mb20">
            <label>Location</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="City, Country" 
              value={personalInfo.location}
              onChange={(e) => setPersonalInfo({...personalInfo, location: e.target.value})}
            />
          </div>
          <div className="col-md-6 mb20">
            <label>Phone</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="+1234567890" 
              value={personalInfo.phone}
              onChange={(e) => setPersonalInfo({...personalInfo, phone: e.target.value})}
            />
          </div>
          <div className="col-md-12 mb20">
            <label>Bio</label>
            <textarea 
              className="form-control" 
              rows={4} 
              placeholder="Write a short bio..." 
              value={personalInfo.bio}
              onChange={(e) => setPersonalInfo({...personalInfo, bio: e.target.value})}
            />
          </div>
        </div>
      </div>

      {/* ====== Portfolio Section ====== */}
      <div className="dashboard_card mb40">
        <h4 className="mb20">Portfolio</h4>
        <div className="row">
          <div className="col-md-12 mb20">
            <label>Portfolio URL</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="https://your-portfolio.com" 
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
            />
          </div>

          {portfolio.length > 0 && (
            <div className="col-md-12 mb20">
              <label>Existing Portfolio Items</label>
              <ul className="list-group">
                {portfolio.map((item, index) => (
                  <li key={index} className="list-group-item d-flex justify-content-between align-items-center">
                    <span>{item.title}</span>
                    <button 
                      className="btn btn-sm btn-danger"
                      onClick={() => setPortfolio(portfolio.filter((_, i) => i !== index))}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* ====== Skills Section ====== */}
      <div className="dashboard_card mb40">
        <h4 className="mb20">Skills</h4>
        <div className="row">
          <div className="col-md-10 mb20">
            <label>Add Skills</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="e.g., React, UI/UX, Node.js" 
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddSkill()}
            />
          </div>
          <div className="col-md-2 mb20 d-flex align-items-end">
            <button className="btn btn-primary w-100" onClick={handleAddSkill}>Add</button>
          </div>

          {skills.length > 0 && (
            <div className="col-md-12">
              <label>Your Skills</label>
              <div className="d-flex flex-wrap gap-2">
                {skills.map((skill, index) => (
                  <span key={index} className="badge bg-primary p-2">
                    {skill.skill_name}
                    <button 
                      className="btn-close btn-close-white ms-2" 
                      style={{fontSize: '10px'}}
                      onClick={() => handleRemoveSkill(index)}
                    ></button>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ====== Certifications Section ====== */}
      <div className="dashboard_card mb40">
        <h4 className="mb20">Certifications</h4>
        <div className="row">
          <div className="col-md-4 mb20">
            <label>Certification Name</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="Certification Title" 
              value={certificationInput.title}
              onChange={(e) => setCertificationInput({...certificationInput, title: e.target.value})}
            />
          </div>
          <div className="col-md-4 mb20">
            <label>Issued By</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="Organization" 
              value={certificationInput.issuing_organization}
              onChange={(e) => setCertificationInput({...certificationInput, issuing_organization: e.target.value})}
            />
          </div>
          <div className="col-md-2 mb20">
            <label>Date</label>
            <input 
              type="date" 
              className="form-control" 
              value={certificationInput.issue_date}
              onChange={(e) => setCertificationInput({...certificationInput, issue_date: e.target.value})}
            />
          </div>
          <div className="col-md-2 mb20 d-flex align-items-end">
            <button className="btn btn-primary w-100" onClick={handleAddCertification}>Add</button>
          </div>

          {certifications.length > 0 && (
            <div className="col-md-12">
              <label>Your Certifications</label>
              <ul className="list-group">
                {certifications.map((cert, index) => (
                  <li key={index} className="list-group-item d-flex justify-content-between align-items-center">
                    <div>
                      <strong>{cert.title}</strong>
                      <br />
                      <small>{cert.issuing_organization} - {cert.issue_date}</small>
                    </div>
                    <button 
                      className="btn btn-sm btn-danger"
                      onClick={() => handleRemoveCertification(index)}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* ====== Languages Section ====== */}
      <div className="dashboard_card mb40">
        <h4 className="mb20">Languages</h4>
        <div className="row">
          <div className="col-md-5 mb20">
            <label>Language</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="e.g., English" 
              value={languageInput.language_name}
              onChange={(e) => setLanguageInput({...languageInput, language_name: e.target.value})}
            />
          </div>
          <div className="col-md-5 mb20">
            <label>Proficiency</label>
            <select 
              className="form-control"
              value={languageInput.proficiency_level}
              onChange={(e) => setLanguageInput({...languageInput, proficiency_level: e.target.value})}
            >
              <option value="">Select Level</option>
              <option value="basic">Basic</option>
              <option value="conversational">Conversational</option>
              <option value="fluent">Fluent</option>
              <option value="native">Native</option>
            </select>
          </div>
          <div className="col-md-2 mb20 d-flex align-items-end">
            <button className="btn btn-primary w-100" onClick={handleAddLanguage}>Add</button>
          </div>

          {languages.length > 0 && (
            <div className="col-md-12">
              <label>Your Languages</label>
              <ul className="list-group">
                {languages.map((lang, index) => (
                  <li key={index} className="list-group-item d-flex justify-content-between align-items-center">
                    <span>{lang.language_name} - <em>{lang.proficiency_level}</em></span>
                    <button 
                      className="btn btn-sm btn-danger"
                      onClick={() => handleRemoveLanguage(index)}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* ====== Save Button ====== */}
      <div className="row">
        <div className="col-md-12 mt20">
          <button 
            className="btn btn-primary" 
            onClick={handleSaveChanges}
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
