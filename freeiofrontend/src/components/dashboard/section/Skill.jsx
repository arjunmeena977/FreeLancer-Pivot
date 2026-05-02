import { useState, useEffect } from "react";
import { Tooltip } from "react-tooltip";
import { 
  getCompleteProfile, 
  addSkill, 
  updateSkill, 
  deleteSkill 
} from "@/services/profileApi";

export default function Skill() {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingSkill, setEditingSkill] = useState(null);
  const [message, setMessage] = useState("");
  
  const [formData, setFormData] = useState({
    skill_name: "",
    proficiency_level: "intermediate",
    years_experience: ""
  });

  useEffect(() => {
    fetchSkills();
  }, []);

  const fetchSkills = async () => {
    try {
      setLoading(true);
      const data = await getCompleteProfile();
      setSkills(data.skills || []);
    } catch (error) {
      console.error("Error fetching skills:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.skill_name.trim()) {
      setMessage("Skill name is required");
      setTimeout(() => setMessage(""), 3000);
      return;
    }

    try {
      setSaving(true);
      if (editingSkill) {
        await updateSkill(editingSkill.skill_id, formData);
        setMessage("Skill updated successfully!");
      } else {
        await addSkill(formData);
        setMessage("Skill added successfully!");
      }
      
      await fetchSkills();
      resetForm();
      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      setMessage(error.message || "Failed to save skill");
      setTimeout(() => setMessage(""), 3000);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (skill) => {
    setEditingSkill(skill);
    setFormData({
      skill_name: skill.skill_name,
      proficiency_level: skill.proficiency_level || "intermediate",
      years_experience: skill.years_experience || ""
    });
    setShowForm(true);
  };

  const handleDelete = async (skillId) => {
    if (!window.confirm("Are you sure you want to delete this skill?")) {
      return;
    }

    try {
      setSaving(true);
      await deleteSkill(skillId);
      setMessage("Skill deleted successfully!");
      await fetchSkills();
      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      setMessage(error.message || "Failed to delete skill");
      setTimeout(() => setMessage(""), 3000);
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setFormData({
      skill_name: "",
      proficiency_level: "intermediate",
      years_experience: ""
    });
    setEditingSkill(null);
    setShowForm(false);
  };

  return (
    <>
      <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative">
        <div className="bdrb1 pb15 mb25 d-sm-flex justify-content-between">
          <h5 className="list-title">Skills</h5>
          <button 
            className="add-more-btn text-thm"
            onClick={() => setShowForm(!showForm)}
            style={{ background: "none", border: "none", cursor: "pointer" }}
          >
            <i className={`icon far fa-${showForm ? 'minus' : 'plus'} mr10`} />
            {showForm ? 'Cancel' : 'Add Skill'}
          </button>
        </div>

        {message && (
          <div className={`alert alert-${message.includes('success') ? 'success' : 'danger'} mb20`}>
            {message}
          </div>
        )}

        {showForm && (
          <div className="col-lg-12 mb30">
            <form onSubmit={handleSubmit} className="form-style1">
              <div className="row">
                <div className="col-md-4">
                  <div className="mb20">
                    <label className="heading-color ff-heading fw500 mb10">
                      Skill Name *
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      name="skill_name"
                      value={formData.skill_name}
                      onChange={handleInputChange}
                      placeholder="e.g. JavaScript, Design, Marketing"
                      required
                    />
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="mb20">
                    <label className="heading-color ff-heading fw500 mb10">
                      Proficiency Level *
                    </label>
                    <select
                      className="form-control"
                      name="proficiency_level"
                      value={formData.proficiency_level}
                      onChange={handleInputChange}
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                      <option value="expert">Expert</option>
                    </select>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="mb20">
                    <label className="heading-color ff-heading fw500 mb10">
                      Years of Experience
                    </label>
                    <input
                      type="number"
                      className="form-control"
                      name="years_experience"
                      value={formData.years_experience}
                      onChange={handleInputChange}
                      placeholder="0"
                      min="0"
                    />
                  </div>
                </div>
                <div className="col-md-12">
                  <div className="text-start">
                    <button 
                      className="ud-btn btn-thm me-2" 
                      type="submit"
                      disabled={saving}
                      style={{ backgroundColor: '#1d78d3' }}
                    >
                      {saving ? "Saving..." : editingSkill ? "Update Skill" : "Add Skill"}
                      <i className="fal fa-arrow-right-long" />
                    </button>
                    {editingSkill && (
                      <button 
                        className="ud-btn btn-white" 
                        type="button"
                        onClick={resetForm}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </form>
          </div>
        )}

        <div className="position-relative">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : skills.length === 0 ? (
            <div className="text-center py-5">
              <p className="text-muted">No skills added yet. Click "Add Skill" to get started.</p>
            </div>
          ) : (
            <div className="row">
              {skills.map((skill) => (
                <div key={skill.skill_id} className="col-md-4 mb20">
                  <div className="skill-card p20 bdrs4" style={{ border: '1px solid #e5e7eb' }}>
                    <div className="d-flex justify-content-between align-items-start mb10">
                      <h6 className="mb0">{skill.skill_name}</h6>
                      <div className="d-flex">
                        <button
                          className="icon me-2"
                          onClick={() => handleEdit(skill)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                          data-tooltip-id={`edit-${skill.skill_id}`}
                        >
                          <Tooltip id={`edit-${skill.skill_id}`} content="Edit" />
                          <span className="flaticon-pencil" />
                        </button>
                        <button
                          className="icon"
                          onClick={() => handleDelete(skill.skill_id)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                          data-tooltip-id={`delete-${skill.skill_id}`}
                          disabled={saving}
                        >
                          <Tooltip id={`delete-${skill.skill_id}`} content="Delete" />
                          <span className="flaticon-delete" />
                        </button>
                      </div>
                    </div>
                    <span 
                      className="badge mb10" 
                      style={{ backgroundColor: '#1d78d3', color: 'white' }}
                    >
                      {skill.proficiency_level}
                    </span>
                    {skill.years_experience && (
                      <p className="mb0 text-muted fz14">
                        {skill.years_experience} {skill.years_experience === 1 ? 'year' : 'years'} experience
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
