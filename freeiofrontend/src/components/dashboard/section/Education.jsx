import { useState, useEffect } from "react";
import { Tooltip } from "react-tooltip";
import { 
  getCompleteProfile, 
  addEducation, 
  updateEducation, 
  deleteEducation 
} from "@/services/profileApi";

export default function Education() {
  const [education, setEducation] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingEducation, setEditingEducation] = useState(null);
  const [message, setMessage] = useState("");
  
  const [formData, setFormData] = useState({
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

  useEffect(() => {
    fetchEducation();
  }, []);

  const fetchEducation = async () => {
    try {
      setLoading(true);
      const data = await getCompleteProfile();
      setEducation(data.education || []);
    } catch (error) {
      console.error("Error fetching education:", error);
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
    if (!formData.institution_name.trim() || !formData.degree.trim()) {
      setMessage("Institution and Degree are required");
      setTimeout(() => setMessage(""), 3000);
      return;
    }

    try {
      setSaving(true);
      if (editingEducation) {
        await updateEducation(editingEducation.education_id, formData);
        setMessage("Education updated successfully!");
      } else {
        await addEducation(formData);
        setMessage("Education added successfully!");
      }
      
      await fetchEducation();
      resetForm();
      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      setMessage(error.message || "Failed to save education");
      setTimeout(() => setMessage(""), 3000);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (edu) => {
    setEditingEducation(edu);
    setFormData({
      institution_name: edu.institution_name || "",
      degree: edu.degree || "",
      field_of_study: edu.field_of_study || "",
      start_date: edu.start_date ? edu.start_date.split('T')[0] : "",
      end_date: edu.end_date ? edu.end_date.split('T')[0] : "",
      is_current: edu.is_current || false,
      grade: edu.grade || "",
      description: edu.description || "",
      location: edu.location || ""
    });
    setShowForm(true);
  };

  const handleDelete = async (educationId) => {
    if (!window.confirm("Are you sure you want to delete this education?")) {
      return;
    }

    try {
      setSaving(true);
      await deleteEducation(educationId);
      setMessage("Education deleted successfully!");
      await fetchEducation();
      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      setMessage(error.message || "Failed to delete education");
      setTimeout(() => setMessage(""), 3000);
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setFormData({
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
    setEditingEducation(null);
    setShowForm(false);
  };

  return (
    <>
      <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative">
        <div className="bdrb1 pb15 mb30 d-sm-flex justify-content-between">
          <h5 className="list-title">Education</h5>
          <button 
            className="add-more-btn text-thm"
            onClick={() => setShowForm(!showForm)}
            style={{ background: "none", border: "none", cursor: "pointer" }}
          >
            <i className={`icon far fa-${showForm ? 'minus' : 'plus'} mr10`} />
            {showForm ? 'Cancel' : 'Add Education'}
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
                    <label className="heading-color ff-heading fw500 mb10">Institution Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      name="institution_name"
                      value={formData.institution_name}
                      onChange={handleInputChange}
                      placeholder="e.g. Harvard University"
                      required
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb20">
                    <label className="heading-color ff-heading fw500 mb10">Degree *</label>
                    <input
                      type="text"
                      className="form-control"
                      name="degree"
                      value={formData.degree}
                      onChange={handleInputChange}
                      placeholder="e.g. Bachelor's, Master's"
                      required
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb20">
                    <label className="heading-color ff-heading fw500 mb10">Field of Study</label>
                    <input
                      type="text"
                      className="form-control"
                      name="field_of_study"
                      value={formData.field_of_study}
                      onChange={handleInputChange}
                      placeholder="e.g. Computer Science"
                    />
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
                <div className="col-md-4">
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
                <div className="col-md-4">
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
                <div className="col-md-4">
                  <div className="mb20">
                    <label className="heading-color ff-heading fw500 mb10">Grade/GPA</label>
                    <input
                      type="text"
                      className="form-control"
                      name="grade"
                      value={formData.grade}
                      onChange={handleInputChange}
                      placeholder="e.g. 3.8/4.0"
                    />
                  </div>
                </div>
                <div className="col-md-12">
                  <div className="mb20">
                    <div className="form-check">
                      <input
                        type="checkbox"
                        className="form-check-input"
                        id="is_current"
                        name="is_current"
                        checked={formData.is_current}
                        onChange={handleInputChange}
                      />
                      <label className="form-check-label" htmlFor="is_current">
                        Currently studying here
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
                      placeholder="Describe your education, achievements, etc."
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
                      {saving ? "Saving..." : editingEducation ? "Update Education" : "Add Education"}
                      <i className="fal fa-arrow-right-long" />
                    </button>
                    {editingEducation && (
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
          ) : education.length === 0 ? (
            <div className="text-center py-5">
              <p className="text-muted">No education records yet. Click "Add Education" to get started.</p>
            </div>
          ) : (
            <div className="educational-quality">
              {education.map((edu, index) => (
                <div key={edu.education_id}>
                  <div className={`m-circle ${index > 0 ? 'before-none' : ''} text-thm`}>M</div>
                  <div className="wrapper mb40 position-relative">
                    <div className="del-edit">
                      <div className="d-flex">
                        <button
                          className="icon me-2"
                          onClick={() => handleEdit(edu)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                          data-tooltip-id={`edit-edu-${edu.education_id}`}
                        >
                          <Tooltip id={`edit-edu-${edu.education_id}`} content="Edit" />
                          <span className="flaticon-pencil" />
                        </button>
                        <button
                          className="icon"
                          onClick={() => handleDelete(edu.education_id)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                          data-tooltip-id={`delete-edu-${edu.education_id}`}
                          disabled={saving}
                        >
                          <Tooltip id={`delete-edu-${edu.education_id}`} content="Delete" />
                          <span className="flaticon-delete" />
                        </button>
                      </div>
                    </div>
                    <span className="tag">
                      {edu.start_date && new Date(edu.start_date).getFullYear()} - {edu.is_current ? 'Present' : edu.end_date ? new Date(edu.end_date).getFullYear() : 'N/A'}
                    </span>
                    <h5 className="mt15">{edu.degree}</h5>
                    <h6 className="text-thm">{edu.institution_name}</h6>
                    {edu.field_of_study && <p className="mb0"><strong>Field:</strong> {edu.field_of_study}</p>}
                    {edu.location && <p className="mb0"><strong>Location:</strong> {edu.location}</p>}
                    {edu.grade && <p className="mb0"><strong>Grade:</strong> {edu.grade}</p>}
                    {edu.description && <p className="mt10">{edu.description}</p>}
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
