import React, { useState, useEffect } from 'react';
import FreelancerDashboardLayout from '@/components/dashboard/FreelancerDashboardLayout';
import { getLists, createList, deleteList } from '@/services/freelancerToolsApi';
import { FolderHeart, Plus, Trash2, Folder, Calendar, PlusCircle, ArrowRight } from 'lucide-react';

export default function ListsPage() {
  const [lists, setLists] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const fetchLists = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getLists();
      if (res.success) {
        setLists(res.data || []);
      }
    } catch (err) {
      console.error("Failed to load lists:", err);
      setError("Failed to load custom lists. Please refresh the page.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLists();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      setSubmitting(true);
      const res = await createList({ name, description, items: [] });
      if (res.success) {
        setLists(prev => [res.data, ...prev]);
        setName("");
        setDescription("");
      }
    } catch (err) {
      console.error("Failed to create list:", err);
      setError("Failed to create list. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this list?")) return;
    try {
      const res = await deleteList(id);
      if (res.success) {
        setLists(prev => prev.filter(l => l.list_id !== id));
      }
    } catch (err) {
      console.error("Failed to delete list:", err);
    }
  };

  return (
    <FreelancerDashboardLayout>
      <div className="container py-5" style={{ minHeight: "80vh" }}>
        
        {/* Page Header */}
        <div className="d-flex justify-content-between align-items-center mb-5 flex-wrap gap-3">
          <div>
            <h2 className="fw-bold mb-1 text-dark" style={{ letterSpacing: "-0.5px" }}>My Custom Lists</h2>
            <p className="text-muted mb-0">Organize and group projects, resources, or notes into custom folders</p>
          </div>
          <span className="badge bg-primary px-3 py-2 rounded-pill fs-6 shadow-sm">
            {lists.length} Folder{lists.length !== 1 ? 's' : ''}
          </span>
        </div>

        {error && (
          <div className="alert alert-danger border-0 rounded-3 p-3 mb-4 shadow-sm" role="alert">
            {error}
          </div>
        )}

        <div className="row g-4">
          
          {/* Create List Form */}
          <div className="col-12 col-lg-4">
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white position-sticky" style={{ top: "100px", border: "1px solid rgba(0,0,0,0.02)" }}>
              <h5 className="fw-bold text-dark mb-4 d-flex align-items-center gap-2">
                <FolderHeart size={18} className="text-primary" />
                <span>Create New List</span>
              </h5>
              
              <form onSubmit={handleCreate}>
                <div className="mb-3">
                  <label className="form-label fw-semibold text-muted mb-2" style={{ fontSize: "13px" }}>List Name</label>
                  <input
                    type="text"
                    className="form-control rounded-3 border-light-subtle shadow-none"
                    placeholder="e.g. Dream Clients, Mobile Ideas"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    style={{ fontSize: "14px", padding: "10px 14px" }}
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold text-muted mb-2" style={{ fontSize: "13px" }}>Description</label>
                  <textarea
                    className="form-control rounded-3 border-light-subtle shadow-none"
                    rows={3}
                    placeholder="Optional description of this folder..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    style={{ fontSize: "14px", padding: "10px 14px", resize: "none" }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting || !name.trim()}
                  className="btn btn-primary w-100 py-2.5 rounded-3 fw-bold shadow-sm d-flex align-items-center justify-content-center gap-2"
                >
                  {submitting ? (
                    <span className="spinner-border spinner-border-sm" role="status"></span>
                  ) : (
                    <>
                      <PlusCircle size={18} />
                      <span>Create List</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Lists Grid */}
          <div className="col-12 col-lg-8">
            {loading ? (
              <div className="d-flex justify-content-center align-items-center py-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
              </div>
            ) : lists.length === 0 ? (
              <div className="text-center py-5 px-4 bg-white rounded-4 shadow-sm border border-light">
                <div className="d-inline-flex p-4 bg-primary bg-opacity-10 text-primary rounded-circle mb-4">
                  <Folder size={40} />
                </div>
                <h4 className="fw-bold text-dark mb-2">No Custom Lists</h4>
                <p className="text-muted mx-auto mb-0" style={{ maxWidth: "360px" }}>
                  Keep your work neat. Categorize your workspace by making a folder in the panel to the left.
                </p>
              </div>
            ) : (
              <div className="row g-4">
                {lists.map((list) => (
                  <div key={list.list_id} className="col-12 col-md-6">
                    <div className="card h-100 border-0 shadow-sm rounded-4 position-relative overflow-hidden transition-all hover-list-card" style={{ border: "1px solid rgba(0,0,0,0.02)" }}>
                      <div className="card-body p-4 d-flex flex-column">
                        <div className="d-flex justify-content-between align-items-start mb-3">
                          <div className="p-2.5 bg-primary bg-opacity-10 text-primary rounded-3">
                            <Folder size={20} />
                          </div>
                          <button
                            onClick={() => handleDelete(list.list_id)}
                            className="btn btn-light btn-sm text-danger p-2 rounded-3 border-0 transition-all hover-bg-danger-soft"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>

                        <h5 className="fw-bold text-dark mb-2 line-clamp-1">{list.name}</h5>
                        <p className="text-muted line-clamp-2 mb-4" style={{ fontSize: "14px", lineHeight: "1.5" }}>
                          {list.description || "No description provided."}
                        </p>

                        <div className="mt-auto pt-3 border-top border-light d-flex justify-content-between align-items-center">
                          <div className="d-flex align-items-center gap-1.5 text-muted" style={{ fontSize: "12px" }}>
                            <Calendar size={13} />
                            <span>Created {new Date(list.created_at).toLocaleDateString()}</span>
                          </div>
                          
                          <span className="text-primary fw-semibold d-flex align-items-center gap-1 cursor-pointer" style={{ fontSize: "13px" }}>
                            <span>Open</span>
                            <ArrowRight size={13} />
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>

      <style>{`
        .hover-list-card {
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .hover-list-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 10px 20px rgba(0,0,0,0.06) !important;
        }
        .hover-bg-danger-soft:hover {
          background-color: rgba(220, 53, 69, 0.1) !important;
        }
        .line-clamp-1 {
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </FreelancerDashboardLayout>
  );
}
