import { useState, useEffect } from "react";
import { Tooltip } from "react-tooltip";
import { 
  getCompleteProfile, 
  addAward, 
  updateAward, 
  deleteAward 
} from "@/services/profileApi";

export default function Award() {
  const [awards, setAwards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingAward, setEditingAward] = useState(null);
  const [message, setMessage] = useState("");
  
  const [formData, setFormData] = useState({
    title: "",
    issuer: "",
    date_received: "",
    description: "",
    award_url: ""
  });

  useEffect(() => {
    fetchAwards();
  }, []);

  const fetchAwards = async () => {
    try {
      setLoading(true);
      const data = await getCompleteProfile();
      setAwards(data.awards || []);
    } catch (error) {
      console.error("Error fetching awards:", error);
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
    if (!formData.title.trim() || !formData.issuer.trim()) {
      setMessage("Title and Issuer are required");
      setTimeout(() => setMessage(""), 3000);
      return;
    }

    try {
      setSaving(true);
      if (editingAward) {
        await updateAward(editingAward.award_id, formData);
        setMessage("Award updated successfully!");
      } else {
        await addAward(formData);
        setMessage("Award added successfully!");
      }
      
      await fetchAwards();
      resetForm();
      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      setMessage(error.message || "Failed to save award");
      setTimeout(() => setMessage(""), 3000);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (award) => {
    setEditingAward(award);
    setFormData({
      title: award.title || "",
      issuer: award.issuer || "",
      date_received: award.date_received ? award.date_received.split('T')[0] : "",
      description: award.description || "",
      award_url: award.award_url || ""
    });
    setShowForm(true);
  };

  const handleDelete = async (awardId) => {
    if (!window.confirm("Are you sure you want to delete this award?")) {
      return;
    }

    try {
      setSaving(true);
      await deleteAward(awardId);
      setMessage("Award deleted successfully!");
      await fetchAwards();
      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      setMessage(error.message || "Failed to delete award");
      setTimeout(() => setMessage(""), 3000);
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setFormData({
      title: "",
      issuer: "",
      date_received: "",
      description: "",
      award_url: ""
    });
    setEditingAward(null);
    setShowForm(false);
  };

  return (
    <>
      <div className="ps-widget bgc-white bdrs4 p30 mb30 overflow-hidden position-relative">
        <div className="bdrb1 pb15 mb30 d-sm-flex justify-content-between">
          <h5 className="list-title">Awards</h5>
          <button 
            className="add-more-btn text-thm"
            onClick={() => setShowForm(!showForm)}
            style={{ background: "none", border: "none", cursor: "pointer" }}
          >
            <i className={`icon far fa-${showForm ? 'minus' : 'plus'} mr10`} />
            {showForm ? 'Cancel' : 'Add Award'}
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
                    <label className="heading-color ff-heading fw500 mb10">Award Title *</label>
                    <input
                      type="text"
                      className="form-control"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      placeholder="e.g. Best Developer Award"
                      required
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb20">
                    <label className="heading-color ff-heading fw500 mb10">Issuer *</label>
                    <input
                      type="text"
                      className="form-control"
                      name="issuer"
                      value={formData.issuer}
                      onChange={handleInputChange}
                      placeholder="e.g. Google, Microsoft"
                      required
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb20">
                    <label className="heading-color ff-heading fw500 mb10">Date Received</label>
                    <input
                      type="date"
                      className="form-control"
                      name="date_received"
                      value={formData.date_received}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="mb20">
                    <label className="heading-color ff-heading fw500 mb10">Award URL (Optional)</label>
                    <input
                      type="url"
                      className="form-control"
                      name="award_url"
                      value={formData.award_url}
                      onChange={handleInputChange}
                      placeholder="https://example.com/award"
                    />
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
                      placeholder="Describe what this award was for and why you received it..."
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
                      {saving ? "Saving..." : editingAward ? "Update Award" : "Add Award"}
                      <i className="fal fa-arrow-right-long" />
                    </button>
                    {editingAward && (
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
          ) : awards.length === 0 ? (
            <div className="text-center py-5">
              <p className="text-muted">No awards yet. Click "Add Award" to get started.</p>
            </div>
          ) : (
            <div className="educational-quality ps-0">
              {awards.map((award) => (
                <div key={award.award_id} className="wrapper mb40 position-relative">
                  <div className="del-edit">
                    <div className="d-flex">
                      <button
                        className="icon me-2"
                        onClick={() => handleEdit(award)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                        data-tooltip-id={`edit-award-${award.award_id}`}
                      >
                        <Tooltip id={`edit-award-${award.award_id}`} content="Edit" />
                        <span className="flaticon-pencil" />
                      </button>
                      <button
                        className="icon"
                        onClick={() => handleDelete(award.award_id)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                        data-tooltip-id={`delete-award-${award.award_id}`}
                        disabled={saving}
                      >
                        <Tooltip id={`delete-award-${award.award_id}`} content="Delete" />
                        <span className="flaticon-delete" />
                      </button>
                    </div>
                  </div>
                  <span className="tag">
                    {award.date_received ? new Date(award.date_received).getFullYear() : 'N/A'}
                  </span>
                  <h5 className="mt15">{award.title}</h5>
                  <h6 className="text-thm">{award.issuer}</h6>
                  {award.description && <p className="mb10">{award.description}</p>}
                  {award.award_url && (
                    <a 
                      href={award.award_url} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      style={{ color: '#1d78d3', textDecoration: 'none' }}
                    >
                      View Award →
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
