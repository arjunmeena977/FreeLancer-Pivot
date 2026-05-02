import { useState, useEffect } from "react";
import { getSkills, addSkill, updateSkill, deleteSkill } from "@/services/freelancerApi";

export default function SkillsSection() {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingSkill, setEditingSkill] = useState(null);
  const [formData, setFormData] = useState({
    skill_name: "",
    proficiency_level: "intermediate",
    years_experience: 0
  });
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchSkills();
  }, []);

  const fetchSkills = async () => {
    try {
      setLoading(true);
      const data = await getSkills();
      setSkills(data);
    } catch (err) {
      console.error("Error fetching skills:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    try {
      if (editingSkill) {
        await updateSkill(editingSkill.skill_id, formData);
      } else {
        await addSkill(formData);
      }
      
      await fetchSkills();
      handleCloseModal();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (skillId) => {
    if (!confirm("Are you sure you want to delete this skill?")) return;

    try {
      await deleteSkill(skillId);
      await fetchSkills();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (skill) => {
    setEditingSkill(skill);
    setFormData({
      skill_name: skill.skill_name,
      proficiency_level: skill.proficiency_level,
      years_experience: skill.years_experience
    });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingSkill(null);
    setFormData({
      skill_name: "",
      proficiency_level: "intermediate",
      years_experience: 0
    });
    setError(null);
  };

  return (
    <div className="dashboard__content hover-bgc-color">
      <div className="row pb40">
        <div className="col-lg-9">
          <div className="dashboard_title_area">
            <h2>Skills</h2>
            <p className="text">Manage your professional skills</p>
          </div>
        </div>
        <div className="col-lg-3">
          <div className="text-lg-end">
            <button 
              className="ud-btn btn-thm"
              onClick={() => setShowModal(true)}
            >
              Add Skill<i className="fal fa-arrow-right-long ms-2"></i>
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : skills.length === 0 ? (
        <div className="text-center py-5">
          <p className="text-muted">No skills added yet. Add your first skill!</p>
        </div>
      ) : (
        <div className="row">
          {skills.map((skill) => (
            <div key={skill.skill_id} className="col-md-6 col-lg-4 mb-4">
              <div className="card skill-card h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <h5 className="card-title mb-0">{skill.skill_name}</h5>
                    {skill.is_verified && (
                      <span className="badge bg-success">Verified</span>
                    )}
                  </div>
                  
                  <div className="mb-2">
                    <small className="text-muted">Proficiency:</small>
                    <div className="mt-1">
                      <span className={`badge ${
                        skill.proficiency_level === 'expert' ? 'bg-primary' :
                        skill.proficiency_level === 'advanced' ? 'bg-info' :
                        skill.proficiency_level === 'intermediate' ? 'bg-secondary' :
                        'bg-light text-dark'
                      }`}>
                        {skill.proficiency_level}
                      </span>
                    </div>
                  </div>

                  <div className="mb-3">
                    <small className="text-muted">Experience:</small>
                    <p className="mb-0">{skill.years_experience} year{skill.years_experience !== 1 ? 's' : ''}</p>
                  </div>

                  <div className="d-flex gap-2">
                    <button
                      className="btn btn-sm btn-outline-primary flex-fill"
                      onClick={() => handleEdit(skill)}
                    >
                      <i className="fas fa-edit me-1"></i> Edit
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger flex-fill"
                      onClick={() => handleDelete(skill.skill_id)}
                    >
                      <i className="fas fa-trash me-1"></i> Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Skill Modal */}
      {showModal && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  {editingSkill ? 'Edit Skill' : 'Add New Skill'}
                </h5>
                <button type="button" className="btn-close" onClick={handleCloseModal}></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Skill Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.skill_name}
                      onChange={(e) => setFormData({...formData, skill_name: e.target.value})}
                      required
                      placeholder="e.g., JavaScript, React, Node.js"
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Proficiency Level *</label>
                    <select
                      className="form-select"
                      value={formData.proficiency_level}
                      onChange={(e) => setFormData({...formData, proficiency_level: e.target.value})}
                      required
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                      <option value="expert">Expert</option>
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Years of Experience *</label>
                    <input
                      type="number"
                      className="form-control"
                      value={formData.years_experience}
                      onChange={(e) => setFormData({...formData, years_experience: parseInt(e.target.value)})}
                      min="0"
                      max="50"
                      required
                    />
                  </div>

                  {error && (
                    <div className="alert alert-danger">{error}</div>
                  )}
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingSkill ? 'Update' : 'Add'} Skill
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
