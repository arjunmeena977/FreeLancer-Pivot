import { useState, useEffect } from "react";
import { 
  getCompleteProfile, 
  updatePersonalInfo,
  changePassword,
  addSkill,
  updateSkill,
  deleteSkill,
  addEducation,
  updateEducation,
  deleteEducation,
  addWorkExperience,
  updateWorkExperience,
  deleteWorkExperience,
  addAward,
  updateAward,
  deleteAward
} from "../../../services/profileApi";

export default function NewFreelancerProfile() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [activeSection, setActiveSection] = useState("profile");

  // Profile Data State
  const [profileData, setProfileData] = useState({
    user_name: "",
    user_email: "",
    first_name: "",
    last_name: "",
    title: "",
    bio: "",
    hourly_rate: "",
    location: "",
    phone: ""
  });

  // Skills State
  const [skills, setSkills] = useState([]);
  const [skillForm, setSkillForm] = useState({
    skill_name: "",
    proficiency_level: "intermediate",
    years_experience: ""
  });
  const [editingSkill, setEditingSkill] = useState(null);

  // Education State
  const [education, setEducation] = useState([]);
  const [educationForm, setEducationForm] = useState({
    institution_name: "",
    degree: "",
    field_of_study: "",
    start_date: "",
    end_date: "",
    is_current: false,
    grade: "",
    description: "",
    location: ""
  });
  const [editingEducation, setEditingEducation] = useState(null);

  // Work Experience State
  const [workExperience, setWorkExperience] = useState([]);
  const [experienceForm, setExperienceForm] = useState({
    company_name: "",
    position: "",
    employment_type: "full-time",
    location: "",
    start_date: "",
    end_date: "",
    is_current: false,
    description: ""
  });
  const [editingExperience, setEditingExperience] = useState(null);

  // Awards State
  const [awards, setAwards] = useState([]);
  const [awardForm, setAwardForm] = useState({
    title: "",
    issuer: "",
    date_received: "",
    description: "",
    award_url: ""
  });
  const [editingAward, setEditingAward] = useState(null);

  // Password Change State
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  // Fetch profile data on mount
  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    setLoading(true);
    try {
      const data = await getCompleteProfile();
      
      // Set profile data
      if (data.profile) {
        setProfileData({
          user_name: data.profile.user_name || "",
          user_email: data.profile.user_email || "",
          first_name: data.profile.first_name || "",
          last_name: data.profile.last_name || "",
          title: data.profile.title || "",
          bio: data.profile.bio || "",
          hourly_rate: data.profile.hourly_rate || "",
          location: data.profile.location || "",
          phone: data.profile.phone || ""
        });
      }

      setSkills(data.skills || []);
      setEducation(data.education || []);
      setWorkExperience(data.workExperience || []);
      setAwards(data.awards || []);
    } catch (error) {
      console.error("Error fetching profile:", error);
      setMessage({ type: "error", text: error.error || "Failed to load profile data" });
    } finally {
      setLoading(false);
    }
  };

  // Profile Details Handlers
  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: "", text: "" });
    
    try {
      await updatePersonalInfo(profileData);
      setMessage({ type: "success", text: "Profile updated successfully!" });
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (error) {
      setMessage({ type: "error", text: error.error || "Failed to update profile" });
    } finally {
      setSaving(false);
    }
  };

  // Password Change Handlers
  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm(prev => ({ ...prev, [name]: value }));
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setMessage({ type: "error", text: "New passwords do not match" });
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      setMessage({ type: "error", text: "Password must be at least 6 characters" });
      return;
    }

    setSaving(true);
    setMessage({ type: "", text: "" });
    
    try {
      await changePassword({
        oldPassword: passwordForm.oldPassword,
        newPassword: passwordForm.newPassword
      });
      setMessage({ type: "success", text: "Password changed successfully!" });
      setPasswordForm({ oldPassword: "", newPassword: "", confirmPassword: "" });
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (error) {
      setMessage({ type: "error", text: error.error || "Failed to change password" });
    } finally {
      setSaving(false);
    }
  };

  // Skills Handlers
  const handleSkillFormChange = (e) => {
    const { name, value } = e.target;
    setSkillForm(prev => ({ ...prev, [name]: value }));
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      const newSkill = await addSkill(skillForm);
      setSkills([...skills, newSkill]);
      setSkillForm({ skill_name: "", proficiency_level: "intermediate", years_experience: "" });
      setMessage({ type: "success", text: "Skill added successfully!" });
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (error) {
      setMessage({ type: "error", text: error.error || "Failed to add skill" });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateSkill = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      const updated = await updateSkill(editingSkill.skill_id, skillForm);
      setSkills(skills.map(s => s.skill_id === updated.skill_id ? updated : s));
      setEditingSkill(null);
      setSkillForm({ skill_name: "", proficiency_level: "intermediate", years_experience: "" });
      setMessage({ type: "success", text: "Skill updated successfully!" });
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (error) {
      setMessage({ type: "error", text: error.error || "Failed to update skill" });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSkill = async (skillId) => {
    if (!window.confirm("Are you sure you want to delete this skill?")) return;
    
    try {
      await deleteSkill(skillId);
      setSkills(skills.filter(s => s.skill_id !== skillId));
      setMessage({ type: "success", text: "Skill deleted successfully!" });
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (error) {
      setMessage({ type: "error", text: error.error || "Failed to delete skill" });
    }
  };

  const startEditSkill = (skill) => {
    setEditingSkill(skill);
    setSkillForm({
      skill_name: skill.skill_name,
      proficiency_level: skill.proficiency_level,
      years_experience: skill.years_experience || ""
    });
  };

  // Education Handlers
  const handleEducationFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEducationForm(prev => ({ 
      ...prev, 
      [name]: type === "checkbox" ? checked : value 
    }));
  };

  const handleAddEducation = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      const newEducation = await addEducation(educationForm);
      setEducation([...education, newEducation]);
      setEducationForm({
        institution_name: "",
        degree: "",
        field_of_study: "",
        start_date: "",
        end_date: "",
        is_current: false,
        grade: "",
        description: "",
        location: ""
      });
      setMessage({ type: "success", text: "Education added successfully!" });
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (error) {
      setMessage({ type: "error", text: error.error || "Failed to add education" });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateEducation = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      const updated = await updateEducation(editingEducation.education_id, educationForm);
      setEducation(education.map(ed => ed.education_id === updated.education_id ? updated : ed));
      setEditingEducation(null);
      setEducationForm({
        institution_name: "",
        degree: "",
        field_of_study: "",
        start_date: "",
        end_date: "",
        is_current: false,
        grade: "",
        description: "",
        location: ""
      });
      setMessage({ type: "success", text: "Education updated successfully!" });
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (error) {
      setMessage({ type: "error", text: error.error || "Failed to update education" });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEducation = async (educationId) => {
    if (!window.confirm("Are you sure you want to delete this education record?")) return;
    
    try {
      await deleteEducation(educationId);
      setEducation(education.filter(ed => ed.education_id !== educationId));
      setMessage({ type: "success", text: "Education deleted successfully!" });
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (error) {
      setMessage({ type: "error", text: error.error || "Failed to delete education" });
    }
  };

  const startEditEducation = (ed) => {
    setEditingEducation(ed);
    setEducationForm({
      institution_name: ed.institution_name,
      degree: ed.degree,
      field_of_study: ed.field_of_study || "",
      start_date: ed.start_date ? ed.start_date.split('T')[0] : "",
      end_date: ed.end_date ? ed.end_date.split('T')[0] : "",
      is_current: ed.is_current || false,
      grade: ed.grade || "",
      description: ed.description || "",
      location: ed.location || ""
    });
  };

  // Work Experience Handlers
  const handleExperienceFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setExperienceForm(prev => ({ 
      ...prev, 
      [name]: type === "checkbox" ? checked : value 
    }));
  };

  const handleAddExperience = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      const newExperience = await addWorkExperience(experienceForm);
      setWorkExperience([...workExperience, newExperience]);
      setExperienceForm({
        company_name: "",
        position: "",
        employment_type: "full-time",
        location: "",
        start_date: "",
        end_date: "",
        is_current: false,
        description: ""
      });
      setMessage({ type: "success", text: "Work experience added successfully!" });
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (error) {
      setMessage({ type: "error", text: error.error || "Failed to add work experience" });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateExperience = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      const updated = await updateWorkExperience(editingExperience.experience_id, experienceForm);
      setWorkExperience(workExperience.map(exp => exp.experience_id === updated.experience_id ? updated : exp));
      setEditingExperience(null);
      setExperienceForm({
        company_name: "",
        position: "",
        employment_type: "full-time",
        location: "",
        start_date: "",
        end_date: "",
        is_current: false,
        description: ""
      });
      setMessage({ type: "success", text: "Work experience updated successfully!" });
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (error) {
      setMessage({ type: "error", text: error.error || "Failed to update work experience" });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteExperience = async (experienceId) => {
    if (!window.confirm("Are you sure you want to delete this work experience?")) return;
    
    try {
      await deleteWorkExperience(experienceId);
      setWorkExperience(workExperience.filter(exp => exp.experience_id !== experienceId));
      setMessage({ type: "success", text: "Work experience deleted successfully!" });
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (error) {
      setMessage({ type: "error", text: error.error || "Failed to delete work experience" });
    }
  };

  const startEditExperience = (exp) => {
    setEditingExperience(exp);
    setExperienceForm({
      company_name: exp.company_name,
      position: exp.position,
      employment_type: exp.employment_type,
      location: exp.location || "",
      start_date: exp.start_date ? exp.start_date.split('T')[0] : "",
      end_date: exp.end_date ? exp.end_date.split('T')[0] : "",
      is_current: exp.is_current || false,
      description: exp.description || ""
    });
  };

  // Awards Handlers
  const handleAwardFormChange = (e) => {
    const { name, value } = e.target;
    setAwardForm(prev => ({ ...prev, [name]: value }));
  };

  const handleAddAward = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      const newAward = await addAward(awardForm);
      setAwards([...awards, newAward]);
      setAwardForm({
        title: "",
        issuer: "",
        date_received: "",
        description: "",
        award_url: ""
      });
      setMessage({ type: "success", text: "Award added successfully!" });
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (error) {
      setMessage({ type: "error", text: error.error || "Failed to add award" });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateAward = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      const updated = await updateAward(editingAward.award_id, awardForm);
      setAwards(awards.map(aw => aw.award_id === updated.award_id ? updated : aw));
      setEditingAward(null);
      setAwardForm({
        title: "",
        issuer: "",
        date_received: "",
        description: "",
        award_url: ""
      });
      setMessage({ type: "success", text: "Award updated successfully!" });
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (error) {
      setMessage({ type: "error", text: error.error || "Failed to update award" });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAward = async (awardId) => {
    if (!window.confirm("Are you sure you want to delete this award?")) return;
    
    try {
      await deleteAward(awardId);
      setAwards(awards.filter(aw => aw.award_id !== awardId));
      setMessage({ type: "success", text: "Award deleted successfully!" });
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (error) {
      setMessage({ type: "error", text: error.error || "Failed to delete award" });
    }
  };

  const startEditAward = (award) => {
    setEditingAward(award);
    setAwardForm({
      title: award.title,
      issuer: award.issuer,
      date_received: award.date_received ? award.date_received.split('T')[0] : "",
      description: award.description || "",
      award_url: award.award_url || ""
    });
  };

  if (loading) {
    return (
      <div className="dashboard__content hover-bgc-color">
        <div className="row pb40">
          <div className="col-lg-12">
            <div className="dashboard_title_area">
              <h2>My Profile</h2>
              <p className="text">Loading...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard__content hover-bgc-color">
      <div className="row pb40">
        <div className="col-lg-12">
          <div className="dashboard_title_area">
            <h2>My Profile</h2>
            <p className="text">Manage your professional profile</p>
          </div>
        </div>
      </div>

      {message.text && (
        <div className="row mb-3">
          <div className="col-12">
            <div className={`alert alert-${message.type === 'success' ? 'success' : 'danger'}`} role="alert">
              {message.text}
            </div>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="row">
        <div className="col-12">
          <div className="navtab-style1 mb30">
            <nav>
              <div className="nav nav-tabs" role="tablist">
                <button
                  className={`nav-link ${activeSection === 'profile' ? 'active fw600' : ''}`}
                  onClick={() => setActiveSection('profile')}
                  style={{ borderColor: activeSection === 'profile' ? '#1d78d3' : '' }}
                >
                  Profile Details
                </button>
                <button
                  className={`nav-link ${activeSection === 'skills' ? 'active fw600' : ''}`}
                  onClick={() => setActiveSection('skills')}
                  style={{ borderColor: activeSection === 'skills' ? '#1d78d3' : '' }}
                >
                  Skills
                </button>
                <button
                  className={`nav-link ${activeSection === 'education' ? 'active fw600' : ''}`}
                  onClick={() => setActiveSection('education')}
                  style={{ borderColor: activeSection === 'education' ? '#1d78d3' : '' }}
                >
                  Education
                </button>
                <button
                  className={`nav-link ${activeSection === 'experience' ? 'active fw600' : ''}`}
                  onClick={() => setActiveSection('experience')}
                  style={{ borderColor: activeSection === 'experience' ? '#1d78d3' : '' }}
                >
                  Work & Experience
                </button>
                <button
                  className={`nav-link ${activeSection === 'awards' ? 'active fw600' : ''}`}
                  onClick={() => setActiveSection('awards')}
                  style={{ borderColor: activeSection === 'awards' ? '#1d78d3' : '' }}
                >
                  Awards
                </button>
                <button
                  className={`nav-link ${activeSection === 'password' ? 'active fw600' : ''}`}
                  onClick={() => setActiveSection('password')}
                  style={{ borderColor: activeSection === 'password' ? '#1d78d3' : '' }}
                >
                  Change Password
                </button>
              </div>
            </nav>
          </div>
        </div>
      </div>

      {/* Content Sections */}
      <div className="row">
        <div className="col-xl-12">
          <div className="ps-widget bgc-white bdrs4 p30 overflow-hidden position-relative">
            
            {/* Profile Details Section */}
            {activeSection === 'profile' && (
              <form onSubmit={handleSaveProfile}>
                <div className="col-xl-12">
                  <h4 className="title fz17 mb30">Profile Details</h4>
                  <div className="row">
                    <div className="col-sm-6">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">First Name</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          name="first_name"
                          value={profileData.first_name}
                          onChange={handleProfileChange}
                        />
                      </div>
                    </div>
                    <div className="col-sm-6">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">Last Name</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          name="last_name"
                          value={profileData.last_name}
                          onChange={handleProfileChange}
                        />
                      </div>
                    </div>
                    <div className="col-sm-6">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">Username</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          name="user_name"
                          value={profileData.user_name}
                          onChange={handleProfileChange}
                        />
                      </div>
                    </div>
                    <div className="col-sm-6">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">Email</label>
                        <input 
                          type="email" 
                          className="form-control" 
                          name="user_email"
                          value={profileData.user_email}
                          onChange={handleProfileChange}
                          readOnly
                        />
                      </div>
                    </div>
                    <div className="col-sm-6">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">Professional Title</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          name="title"
                          value={profileData.title}
                          onChange={handleProfileChange}
                          placeholder="e.g. Full Stack Developer"
                        />
                      </div>
                    </div>
                    <div className="col-sm-6">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">Hourly Rate ($)</label>
                        <input 
                          type="number" 
                          className="form-control" 
                          name="hourly_rate"
                          value={profileData.hourly_rate}
                          onChange={handleProfileChange}
                          placeholder="50"
                        />
                      </div>
                    </div>
                    <div className="col-sm-6">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">Location</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          name="location"
                          value={profileData.location}
                          onChange={handleProfileChange}
                          placeholder="City, Country"
                        />
                      </div>
                    </div>
                    <div className="col-sm-6">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">Phone</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          name="phone"
                          value={profileData.phone}
                          onChange={handleProfileChange}
                          placeholder="+1 234 567 8900"
                        />
                      </div>
                    </div>
                    <div className="col-md-12">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">Bio / About</label>
                        <textarea 
                          rows="6" 
                          className="form-control"
                          name="bio"
                          value={profileData.bio}
                          onChange={handleProfileChange}
                          placeholder="Tell us about yourself..."
                        />
                      </div>
                    </div>
                    <div className="col-md-12">
                      <div className="text-start">
                        <button 
                          type="submit" 
                          className="ud-btn btn-thm" 
                          disabled={saving}
                          style={{ backgroundColor: '#1d78d3', borderColor: '#1d78d3' }}
                        >
                          {saving ? "Saving..." : "Save Profile"}
                          <i className="fal fa-arrow-right-long" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </form>
            )}

            {/* Skills Section */}
            {activeSection === 'skills' && (
              <div>
                <h4 className="title fz17 mb30">Skills Management</h4>
                <form onSubmit={editingSkill ? handleUpdateSkill : handleAddSkill} className="mb40">
                  <div className="row">
                    <div className="col-md-4">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">Skill Name *</label>
                        <input type="text" className="form-control" name="skill_name" value={skillForm.skill_name} onChange={handleSkillFormChange} required />
                      </div>
                    </div>
                    <div className="col-md-4">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">Proficiency *</label>
                        <select className="form-select" name="proficiency_level" value={skillForm.proficiency_level} onChange={handleSkillFormChange}>
                          <option value="beginner">Beginner</option>
                          <option value="intermediate">Intermediate</option>
                          <option value="advanced">Advanced</option>
                          <option value="expert">Expert</option>
                        </select>
                      </div>
                    </div>
                    <div className="col-md-4">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">Years</label>
                        <input type="number" className="form-control" name="years_experience" value={skillForm.years_experience} onChange={handleSkillFormChange} />
                      </div>
                    </div>
                    <div className="col-12">
                      <button type="submit" className="ud-btn btn-thm" disabled={saving} style={{ backgroundColor: '#1d78d3' }}>
                        {saving ? "Saving..." : editingSkill ? "Update" : "Add Skill"}
                      </button>
                      {editingSkill && <button type="button" className="ud-btn btn-white ms-2" onClick={() => { setEditingSkill(null); setSkillForm({ skill_name: "", proficiency_level: "intermediate", years_experience: "" }); }}>Cancel</button>}
                    </div>
                  </div>
                </form>
                <h5 className="mb20">Your Skills</h5>
                {skills.length === 0 ? <p className="text-muted">No skills added yet.</p> : (
                  <div className="row">
                    {skills.map((skill) => (
                      <div key={skill.skill_id} className="col-md-4 mb20">
                        <div className="card p-3">
                          <div className="d-flex justify-content-between">
                            <div>
                              <h6>{skill.skill_name}</h6>
                              <span className="badge" style={{ backgroundColor: '#1d78d3' }}>{skill.proficiency_level}</span>
                              {skill.years_experience && <p className="mb-0 small">{skill.years_experience} yrs</p>}
                            </div>
                            <div>
                              <button className="btn btn-sm btn-link" onClick={() => startEditSkill(skill)}>Edit</button>
                              <button className="btn btn-sm btn-link text-danger" onClick={() => handleDeleteSkill(skill.skill_id)}>Del</button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Education Section */}
            {activeSection === 'education' && (
              <div>
                <h4 className="title fz17 mb30">Education</h4>
                <form onSubmit={editingEducation ? handleUpdateEducation : handleAddEducation} className="mb40">
                  <div className="row">
                    <div className="col-md-6">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">Institution *</label>
                        <input type="text" className="form-control" name="institution_name" value={educationForm.institution_name} onChange={handleEducationFormChange} required />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">Degree *</label>
                        <input type="text" className="form-control" name="degree" value={educationForm.degree} onChange={handleEducationFormChange} required />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">Field of Study</label>
                        <input type="text" className="form-control" name="field_of_study" value={educationForm.field_of_study} onChange={handleEducationFormChange} />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">Location</label>
                        <input type="text" className="form-control" name="location" value={educationForm.location} onChange={handleEducationFormChange} />
                      </div>
                    </div>
                    <div className="col-md-4">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">Start Date</label>
                        <input type="date" className="form-control" name="start_date" value={educationForm.start_date} onChange={handleEducationFormChange} />
                      </div>
                    </div>
                    <div className="col-md-4">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">End Date</label>
                        <input type="date" className="form-control" name="end_date" value={educationForm.end_date} onChange={handleEducationFormChange} disabled={educationForm.is_current} />
                      </div>
                    </div>
                    <div className="col-md-4">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">Grade/GPA</label>
                        <input type="text" className="form-control" name="grade" value={educationForm.grade} onChange={handleEducationFormChange} />
                      </div>
                    </div>
                    <div className="col-12">
                      <div className="mb20 form-check">
                        <input type="checkbox" className="form-check-input" id="eduCurrent" name="is_current" checked={educationForm.is_current} onChange={handleEducationFormChange} />
                        <label className="form-check-label" htmlFor="eduCurrent">Currently studying</label>
                      </div>
                    </div>
                    <div className="col-12">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">Description</label>
                        <textarea rows="3" className="form-control" name="description" value={educationForm.description} onChange={handleEducationFormChange} />
                      </div>
                    </div>
                    <div className="col-12">
                      <button type="submit" className="ud-btn btn-thm" disabled={saving} style={{ backgroundColor: '#1d78d3' }}>
                        {saving ? "Saving..." : editingEducation ? "Update" : "Add Education"}
                      </button>
                      {editingEducation && <button type="button" className="ud-btn btn-white ms-2" onClick={() => { setEditingEducation(null); setEducationForm({ institution_name: "", degree: "", field_of_study: "", start_date: "", end_date: "", is_current: false, grade: "", description: "", location: "" }); }}>Cancel</button>}
                    </div>
                  </div>
                </form>
                <h5 className="mb20">Your Education</h5>
                {education.length === 0 ? <p className="text-muted">No education records yet.</p> : (
                  <div className="row">
                    {education.map((ed) => (
                      <div key={ed.education_id} className="col-12 mb20">
                        <div className="position-relative bgc-white bdrs4 p30 mb30">
                          <div className="d-flex justify-content-between">
                            <div>
                              <h5>{ed.degree}</h5>
                              <h6>{ed.institution_name}</h6>
                              {ed.field_of_study && <p>{ed.field_of_study}</p>}
                              <span className="tag" style={{ backgroundColor: 'rgba(29, 120, 211, 0.18)', color: '#1d78d3' }}>
                                {ed.start_date && new Date(ed.start_date).getFullYear()} - {ed.is_current ? "Present" : ed.end_date && new Date(ed.end_date).getFullYear()}
                              </span>
                              {ed.grade && <p className="mt-2"><strong>Grade:</strong> {ed.grade}</p>}
                              {ed.description && <p className="text mt-2">{ed.description}</p>}
                            </div>
                            <div>
                              <button className="btn btn-sm btn-link" onClick={() => startEditEducation(ed)}>Edit</button>
                              <button className="btn btn-sm btn-link text-danger" onClick={() => handleDeleteEducation(ed.education_id)}>Delete</button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Work Experience Section */}
            {activeSection === 'experience' && (
              <div>
                <h4 className="title fz17 mb30">Work & Experience</h4>
                <form onSubmit={editingExperience ? handleUpdateExperience : handleAddExperience} className="mb40">
                  <div className="row">
                    <div className="col-md-6">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">Company *</label>
                        <input type="text" className="form-control" name="company_name" value={experienceForm.company_name} onChange={handleExperienceFormChange} required />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">Position *</label>
                        <input type="text" className="form-control" name="position" value={experienceForm.position} onChange={handleExperienceFormChange} required />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">Employment Type</label>
                        <select className="form-select" name="employment_type" value={experienceForm.employment_type} onChange={handleExperienceFormChange}>
                          <option value="full-time">Full-time</option>
                          <option value="part-time">Part-time</option>
                          <option value="contract">Contract</option>
                          <option value="freelance">Freelance</option>
                          <option value="internship">Internship</option>
                          <option value="self-employed">Self-employed</option>
                        </select>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">Location</label>
                        <input type="text" className="form-control" name="location" value={experienceForm.location} onChange={handleExperienceFormChange} />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">Start Date</label>
                        <input type="date" className="form-control" name="start_date" value={experienceForm.start_date} onChange={handleExperienceFormChange} />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">End Date</label>
                        <input type="date" className="form-control" name="end_date" value={experienceForm.end_date} onChange={handleExperienceFormChange} disabled={experienceForm.is_current} />
                      </div>
                    </div>
                    <div className="col-12">
                      <div className="mb20 form-check">
                        <input type="checkbox" className="form-check-input" id="expCurrent" name="is_current" checked={experienceForm.is_current} onChange={handleExperienceFormChange} />
                        <label className="form-check-label" htmlFor="expCurrent">I currently work here</label>
                      </div>
                    </div>
                    <div className="col-12">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">Description</label>
                        <textarea rows="4" className="form-control" name="description" value={experienceForm.description} onChange={handleExperienceFormChange} />
                      </div>
                    </div>
                    <div className="col-12">
                      <button type="submit" className="ud-btn btn-thm" disabled={saving} style={{ backgroundColor: '#1d78d3' }}>
                        {saving ? "Saving..." : editingExperience ? "Update" : "Add Experience"}
                      </button>
                      {editingExperience && <button type="button" className="ud-btn btn-white ms-2" onClick={() => { setEditingExperience(null); setExperienceForm({ company_name: "", position: "", employment_type: "full-time", location: "", start_date: "", end_date: "", is_current: false, description: "" }); }}>Cancel</button>}
                    </div>
                  </div>
                </form>
                <h5 className="mb20">Your Work Experience</h5>
                {workExperience.length === 0 ? <p className="text-muted">No work experience added yet.</p> : (
                  <div className="row">
                    {workExperience.map((exp) => (
                      <div key={exp.experience_id} className="col-12 mb20">
                        <div className="position-relative bgc-white bdrs4 p30 mb30">
                          <div className="d-flex justify-content-between">
                            <div>
                              <h5>{exp.position}</h5>
                              <h6>{exp.company_name}</h6>
                              <p className="text-muted mb-2">{exp.employment_type} {exp.location && `• ${exp.location}`}</p>
                              <span className="tag" style={{ backgroundColor: 'rgba(29, 120, 211, 0.18)', color: '#1d78d3' }}>
                                {exp.start_date && new Date(exp.start_date).getFullYear()} - {exp.is_current ? "Present" : exp.end_date && new Date(exp.end_date).getFullYear()}
                              </span>
                              {exp.description && <p className="text mt-2">{exp.description}</p>}
                            </div>
                            <div>
                              <button className="btn btn-sm btn-link" onClick={() => startEditExperience(exp)}>Edit</button>
                              <button className="btn btn-sm btn-link text-danger" onClick={() => handleDeleteExperience(exp.experience_id)}>Delete</button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Awards Section */}
            {activeSection === 'awards' && (
              <div>
                <h4 className="title fz17 mb30">Awards & Achievements</h4>
                <form onSubmit={editingAward ? handleUpdateAward : handleAddAward} className="mb40">
                  <div className="row">
                    <div className="col-md-6">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">Award Title *</label>
                        <input type="text" className="form-control" name="title" value={awardForm.title} onChange={handleAwardFormChange} required />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">Issuer *</label>
                        <input type="text" className="form-control" name="issuer" value={awardForm.issuer} onChange={handleAwardFormChange} required />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">Date Received</label>
                        <input type="date" className="form-control" name="date_received" value={awardForm.date_received} onChange={handleAwardFormChange} />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">Award URL</label>
                        <input type="url" className="form-control" name="award_url" value={awardForm.award_url} onChange={handleAwardFormChange} placeholder="https://" />
                      </div>
                    </div>
                    <div className="col-12">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">Description</label>
                        <textarea rows="3" className="form-control" name="description" value={awardForm.description} onChange={handleAwardFormChange} />
                      </div>
                    </div>
                    <div className="col-12">
                      <button type="submit" className="ud-btn btn-thm" disabled={saving} style={{ backgroundColor: '#1d78d3' }}>
                        {saving ? "Saving..." : editingAward ? "Update" : "Add Award"}
                      </button>
                      {editingAward && <button type="button" className="ud-btn btn-white ms-2" onClick={() => { setEditingAward(null); setAwardForm({ title: "", issuer: "", date_received: "", description: "", award_url: "" }); }}>Cancel</button>}
                    </div>
                  </div>
                </form>
                <h5 className="mb20">Your Awards</h5>
                {awards.length === 0 ? <p className="text-muted">No awards added yet.</p> : (
                  <div className="row">
                    {awards.map((award) => (
                      <div key={award.award_id} className="col-md-6 mb20">
                        <div className="card p-3">
                          <div className="d-flex justify-content-between">
                            <div>
                              <h6>{award.title}</h6>
                              <p className="mb-1">{award.issuer}</p>
                              <small className="text-muted">{award.date_received && new Date(award.date_received).toLocaleDateString()}</small>
                              {award.description && <p className="mt-2 small">{award.description}</p>}
                              {award.award_url && <a href={award.award_url} target="_blank" rel="noopener noreferrer" className="small" style={{ color: '#1d78d3' }}>View Award</a>}
                            </div>
                            <div>
                              <button className="btn btn-sm btn-link" onClick={() => startEditAward(award)}>Edit</button>
                              <button className="btn btn-sm btn-link text-danger" onClick={() => handleDeleteAward(award.award_id)}>Del</button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Password Change Section */}
            {activeSection === 'password' && (
              <div>
                <h4 className="title fz17 mb30">Change Password</h4>
                <form onSubmit={handleChangePassword}>
                  <div className="row">
                    <div className="col-md-12">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">Current Password *</label>
                        <input 
                          type="password" 
                          className="form-control" 
                          name="oldPassword"
                          value={passwordForm.oldPassword}
                          onChange={handlePasswordChange}
                          required
                        />
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">New Password *</label>
                        <input 
                          type="password" 
                          className="form-control" 
                          name="newPassword"
                          value={passwordForm.newPassword}
                          onChange={handlePasswordChange}
                          required
                          minLength="6"
                        />
                        <small className="text-muted">Minimum 6 characters</small>
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb20">
                        <label className="heading-color ff-heading fw600 mb10">Confirm New Password *</label>
                        <input 
                          type="password" 
                          className="form-control" 
                          name="confirmPassword"
                          value={passwordForm.confirmPassword}
                          onChange={handlePasswordChange}
                          required
                        />
                      </div>
                    </div>
                    <div className="col-md-12">
                      <button 
                        type="submit" 
                        className="ud-btn btn-thm" 
                        disabled={saving}
                        style={{ backgroundColor: '#1d78d3', borderColor: '#1d78d3' }}
                      >
                        {saving ? "Changing..." : "Change Password"}
                        <i className="fal fa-arrow-right-long" />
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
