import { useState, useEffect } from "react";
import { Tooltip } from "react-tooltip";
import { 
  getCompleteProfile, 
  addWorkExperience, 
  updateWorkExperience, 
  deleteWorkExperience 
} from "@/services/profileApi";

export default function WorkExperience() {
  const [workExperience, setWorkExperience] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingExperience, setEditingExperience] = useState(null);
  const [message, setMessage] = useState("");
  
  const [formData, setFormData] = useState({
    company_name: "",
    position: "",
    employment_type: "full-time",
    location: "",
    start_date: "",
    end_date: "",
    is_current: false,
    description: ""
  });

  useEffect(() => {
    fetchWorkExperience();
  }, []);

  const fetchWorkExperience = async () => {
    try {
      setLoading(true);
      const data = await getCompleteProfile();
      setWorkExperience(data.workExperience || []);
    } catch (error) {
      console.error("Error fetching work experience:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.company_name.trim() || !formData.position.trim()) {
      setMessage("Company and Position are required");
      setTimeout(() => setMessage(""), 3000);
      return;
    }

    try {
      setSaving(true);
      if (editingExperience) {
        await updateWorkExperience(editingExperience.experience_id, formData);
        setMessage("Work experience updated successfully!");
      } else {
        await addWorkExperience(formData);
        setMessage("Work experience added successfully!");
      }
      
      await fetchWorkExperience();
      resetForm();
      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      setMessage(error.message || "Failed to save work experience");
      setTimeout(() => setMessage(""), 3000);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (exp) => {
    setEditingExperience(exp);
    setFormData({
      company_name: exp.company_name || "",
      position: exp.position || "",
      employment_type: exp.employment_type || "full-time",
      location: exp.location || "",
      start_date: exp.start_date ? exp.start_date.split('T')[0] : "",
      end_date: exp.end_date ? exp.end_date.split('T')[0] : "",
      is_current: exp.is_current || false,
      description: exp.description || ""
    });
    setShowForm(true);
  };

  const handleDelete = async (experienceId) => {
    if (!window.confirm("Are you sure you want to delete this work experience?")) {
      return;
    }

    try {
      setSaving(true);
      await deleteWorkExperience(experienceId);
      setMessage("Work experience deleted successfully!");
      await fetchWorkExperience();
      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      setMessage(error.message || "Failed to delete work experience");
      setTimeout(() => setMessage(""), 3000);
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setFormData({
      company_name: "",
      position: "",
      employment_type: "full-time",
      location: "",
      start_date: "",
      end_date: "",
      is_current: false,
      description: ""
    });
    setEditingExperience(null);
    setShowForm(false);
  };

  return (
    <>
      <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative">
        <div className="bdrb1 pb15 mb30 d-sm-flex justify-content-between">
          <h5 className="list-title">Work &amp; Experience</h5>
          <button 
            className="add-more-btn text-thm"
            onClick={() => setShowForm(!showForm)}
            style={{ background: "none", border: "none", cursor: "pointer" }}
          >
            <i className={`icon far fa-${showForm ? 'minus' : 'plus'} mr10`} />
            {showForm ? 'Cancel' : 'Add Experience'}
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
                <div className="col-md-6">
                  <div className="mb20">
                    <label className="heading-color ff-heading fw500 mb10">Company Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      name="company_name"
                      value={formData.company_name}
                      onChange={handleInputChange}
                      placeholder="e.g. Google, Microsoft"
                      required
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb20">
                    <label className="heading-color ff-heading fw500 mb10">Position *</label>
                    <input
                      type="text"
                      className="form-control"
                      name="position"
                      value={formData.position}
                      onChange={handleInputChange}
                      placeholder="e.g. Senior Developer"
                      required
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb20">
                    <label className="heading-color ff-heading fw500 mb10">Employment Type</label>
                    <select
                      className="form-control"
                      name="employment_type"
                      value={formData.employment_type}
                      onChange={handleInputChange}
                    >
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
                    <label className="heading-color ff-heading fw500 mb10">Location</label>
                    <input
                      type="text"
                      className="form-control"
                      name="location"
                      value={formData.location}
                      onChange={handleInputChange}
                      placeholder="e.g. New York, USA"
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb20">
                    <label className="heading-color ff-heading fw500 mb10">Start Date</label>
                    <input
                      type="date"
                      className="form-control"
                      name="start_date"
                      value={formData.start_date}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb20">
                    <label className="heading-color ff-heading fw500 mb10">End Date</label>
                    <input
                      type="date"
                      className="form-control"
                      name="end_date"
                      value={formData.end_date}
                      onChange={handleInputChange}
                      disabled={formData.is_current}
                    />
                  </div>
                </div>
                <div className="col-md-12">
                  <div className="mb20">
                    <div className="form-check">
                      <input
                        type="checkbox"
                        className="form-check-input"
                        id="is_current_work"
                        name="is_current"
                        checked={formData.is_current}
                        onChange={handleInputChange}
                      />
                      <label className="form-check-label" htmlFor="is_current_work">
                        I currently work here
                      </label>
                    </div>
                  </div>
                </div>
                <div className="col-md-12">
                  <div className="mb20">
                    <label className="heading-color ff-heading fw500 mb10">Description</label>
                    <textarea
                      rows="3"
                      className="form-control"
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      placeholder="Describe your role, responsibilities, achievements..."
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
                      {saving ? "Saving..." : editingExperience ? "Update Experience" : "Add Experience"}
                      <i className="fal fa-arrow-right-long" />
                    </button>
                    {editingExperience && (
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
          ) : workExperience.length === 0 ? (
            <div className="text-center py-5">
              <p className="text-muted">No work experience yet. Click "Add Experience" to get started.</p>
            </div>
          ) : (
            <div className="educational-quality">
              {workExperience.map((exp, index) => (
                <div key={exp.experience_id}>
                  <div className={`m-circle ${index > 0 ? 'before-none' : ''} text-thm`}>M</div>
                  <div className="wrapper mb40 position-relative">
                    <div className="del-edit">
                      <div className="d-flex">
                        <button
                          className="icon me-2"
                          onClick={() => handleEdit(exp)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                          data-tooltip-id={`edit-exp-${exp.experience_id}`}
                        >
                          <Tooltip id={`edit-exp-${exp.experience_id}`} content="Edit" />
                          <span className="flaticon-pencil" />
                        </button>
                        <button
                          className="icon"
                          onClick={() => handleDelete(exp.experience_id)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                          data-tooltip-id={`delete-exp-${exp.experience_id}`}
                          disabled={saving}
                        >
                          <Tooltip id={`delete-exp-${exp.experience_id}`} content="Delete" />
                          <span className="flaticon-delete" />
                        </button>
                      </div>
                    </div>
                    <span className="tag">
                      {exp.start_date && new Date(exp.start_date).getFullYear()} - {exp.is_current ? 'Present' : exp.end_date ? new Date(exp.end_date).getFullYear() : 'N/A'}
                    </span>
                    <h5 className="mt15">{exp.position}</h5>
                    <h6 className="text-thm">{exp.company_name}</h6>
                    <p className="mb0 text-muted">
                      {exp.employment_type && <span style={{ textTransform: 'capitalize' }}>{exp.employment_type.replace('-', ' ')}</span>}
                      {exp.location && <span> • {exp.location}</span>}
                    </p>
                    {exp.description && <p className="mt10">{exp.description}</p>}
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
