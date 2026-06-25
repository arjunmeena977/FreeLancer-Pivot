import React, { useState, useEffect } from 'react';
import FreelancerDashboardLayout from '@/components/dashboard/FreelancerDashboardLayout';
import { createService, browseServices, deleteService, updateService } from '@/services/servicesApi';
import { useAuth } from '@/context/AuthContext';
import { Laptop, Plus, DollarSign, Calendar, Trash2, Edit2, AlertCircle, ShoppingBag } from 'lucide-react';

export default function ServicesPage() {
  const { user } = useAuth();
  const [services, setServices] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [deliveryTime, setDeliveryTime] = useState("");
  const [category, setCategory] = useState("Programming & Tech");
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const fetchMyServices = async () => {
    try {
      setLoading(true);
      setError(null);
      if (user) {
        const res = await browseServices({ seller_id: user.user_id, status: 'active' });
        if (res.success) {
          setServices(res.data || []);
        }
      }
    } catch (err) {
      console.error("Failed to load freelancer services:", err);
      setError("Failed to load services. Please check backend connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyServices();
  }, [user]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim() || !price || !deliveryTime) return;

    try {
      setSubmitting(true);
      setError(null);
      const res = await createService({
        title,
        description,
        price: parseFloat(price),
        delivery_time: parseInt(deliveryTime),
        category,
        skills: []
      });
      if (res.success) {
        setServices(prev => [res.data, ...prev]);
        setTitle("");
        setDescription("");
        setPrice("");
        setDeliveryTime("");
      }
    } catch (err) {
      console.error("Failed to create service:", err);
      setError("Failed to add gig/service. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this service gig?")) return;
    try {
      const res = await deleteService(id);
      if (res.success) {
        setServices(prev => prev.filter(s => s.service_id !== id));
      }
    } catch (err) {
      console.error("Failed to delete service:", err);
    }
  };

  const categoriesList = [
    "Programming & Tech",
    "Graphics & Design",
    "Writing & Translation",
    "Digital Marketing",
    "Video & Animation",
    "Music & Audio",
    "Business"
  ];

  return (
    <FreelancerDashboardLayout>
      <div className="container py-5" style={{ minHeight: "80vh" }}>
        
        {/* Page Header */}
        <div className="d-flex justify-content-between align-items-center mb-5 flex-wrap gap-3">
          <div>
            <h2 className="fw-bold mb-1 text-dark" style={{ letterSpacing: "-0.5px" }}>My Service Gigs</h2>
            <p className="text-muted mb-0">Offer fixed-price services directly to potential clients</p>
          </div>
          <span className="badge bg-primary px-3 py-2 rounded-pill fs-6 shadow-sm">
            {services.length} Active Gig{services.length !== 1 ? 's' : ''}
          </span>
        </div>

        {error && (
          <div className="alert alert-danger border-0 rounded-3 p-3 mb-4 shadow-sm" role="alert">
            {error}
          </div>
        )}

        <div className="row g-4">
          
          {/* Create Service Gig Form */}
          <div className="col-12 col-lg-4">
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white position-sticky" style={{ top: "100px", border: "1px solid rgba(0,0,0,0.02)" }}>
              <h5 className="fw-bold text-dark mb-4 d-flex align-items-center gap-2">
                <Plus size={18} className="text-primary" />
                <span>Create New Service</span>
              </h5>
              
              <form onSubmit={handleCreate}>
                <div className="mb-3">
                  <label className="form-label fw-semibold text-muted mb-2" style={{ fontSize: "13px" }}>Gig Title</label>
                  <input
                    type="text"
                    className="form-control rounded-3 border-light-subtle shadow-none"
                    placeholder="I will build a React frontend..."
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    style={{ fontSize: "14px", padding: "10px 14px" }}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold text-muted mb-2" style={{ fontSize: "13px" }}>Category</label>
                  <select
                    className="form-select rounded-3 border-light-subtle shadow-none"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    style={{ fontSize: "14px", padding: "10px 14px" }}
                  >
                    {categoriesList.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="row mb-3">
                  <div className="col-6">
                    <label className="form-label fw-semibold text-muted mb-2" style={{ fontSize: "13px" }}>Price ($)</label>
                    <input
                      type="number"
                      className="form-control rounded-3 border-light-subtle shadow-none"
                      placeholder="99"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      required
                      min={5}
                      style={{ fontSize: "14px", padding: "10px 14px" }}
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label fw-semibold text-muted mb-2" style={{ fontSize: "13px" }}>Delivery (Days)</label>
                    <input
                      type="number"
                      className="form-control rounded-3 border-light-subtle shadow-none"
                      placeholder="5"
                      value={deliveryTime}
                      onChange={(e) => setDeliveryTime(e.target.value)}
                      required
                      min={1}
                      style={{ fontSize: "14px", padding: "10px 14px" }}
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold text-muted mb-2" style={{ fontSize: "13px" }}>Service Description</label>
                  <textarea
                    className="form-control rounded-3 border-light-subtle shadow-none"
                    rows={4}
                    placeholder="Describe exactly what services are included in this gig..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                    style={{ fontSize: "14px", padding: "10px 14px", resize: "none" }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting || !title.trim() || !price || !deliveryTime}
                  className="btn btn-primary w-100 py-2.5 rounded-3 fw-bold shadow-sm d-flex align-items-center justify-content-center gap-2"
                >
                  {submitting ? (
                    <span className="spinner-border spinner-border-sm" role="status"></span>
                  ) : (
                    <>
                      <Plus size={18} />
                      <span>Publish Gig</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Gigs Grid */}
          <div className="col-12 col-lg-8">
            {loading ? (
              <div className="d-flex justify-content-center align-items-center py-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
              </div>
            ) : services.length === 0 ? (
              <div className="text-center py-5 px-4 bg-white rounded-4 shadow-sm border border-light">
                <div className="d-inline-flex p-4 bg-primary bg-opacity-10 text-primary rounded-circle mb-4">
                  <Laptop size={40} />
                </div>
                <h4 className="fw-bold text-dark mb-2">No Gigs Listed</h4>
                <p className="text-muted mx-auto mb-0" style={{ maxWidth: "360px" }}>
                  Create and list modular, packaged services that clients can instantly buy without bidding processes.
                </p>
              </div>
            ) : (
              <div className="row g-4">
                {services.map((service) => (
                  <div key={service.service_id} className="col-12 col-md-6">
                    <div className="card h-100 border-0 shadow-sm rounded-4 position-relative overflow-hidden transition-all hover-gig-card" style={{ border: "1px solid rgba(0,0,0,0.02)" }}>
                      <div className="card-body p-4 d-flex flex-column">
                        <div className="d-flex justify-content-between align-items-start mb-3">
                          <span className="badge bg-primary bg-opacity-10 text-primary fw-semibold px-2.5 py-1.5 rounded-3" style={{ fontSize: "12px" }}>
                            {service.category}
                          </span>
                          <button
                            onClick={() => handleDelete(service.service_id)}
                            className="btn btn-light btn-sm text-danger p-2 rounded-3 border-0 transition-all hover-bg-danger-soft"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>

                        <h5 className="fw-bold text-dark mb-2 line-clamp-2">{service.title}</h5>
                        <p className="text-muted line-clamp-3 mb-4" style={{ fontSize: "14px", lineHeight: "1.5" }}>
                          {service.description}
                        </p>

                        <div className="mt-auto pt-3 border-top border-light d-flex justify-content-between align-items-center">
                          <div>
                            <span className="text-muted d-block" style={{ fontSize: "11px" }}>Delivery Time</span>
                            <span className="fw-bold text-dark" style={{ fontSize: "14px" }}>{service.delivery_time} Days</span>
                          </div>
                          
                          <div className="text-end">
                            <span className="text-muted d-block" style={{ fontSize: "11px" }}>Price Starting At</span>
                            <span className="fw-bold text-success fs-5">${Number(service.price).toLocaleString()}</span>
                          </div>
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
        .hover-gig-card {
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .hover-gig-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 10px 20px rgba(0,0,0,0.06) !important;
        }
        .hover-bg-danger-soft:hover {
          background-color: rgba(220, 53, 69, 0.1) !important;
        }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .line-clamp-3 {
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </FreelancerDashboardLayout>
  );
}
