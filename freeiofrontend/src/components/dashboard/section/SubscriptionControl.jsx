import React, { useState, useEffect, useMemo } from "react";
import {
  getSubscriptionPlans,
  createSubscriptionPlan,
  updateSubscriptionPlan,
  deleteSubscriptionPlan,
  togglePlanStatus,
  getSalesOffers,
  createSalesOffer,
  updateSalesOffer,
  deleteSalesOffer,
  toggleSalesOfferStatus,
} from "@/services/adminSubscriptionApi";

const PLAN_COLORS = {
  free:      '#6b7cff',
  starter:   '#28a745',
  pro:       '#f5a623',
  elite:     '#9b51e0',
  unlimited: '#e53935',
};

export default function SubscriptionControl() {
  // sales offer state
  const [sales, setSales] = useState([]);
  const [loadingSales, setLoadingSales] = useState(true);
  const [showSalesForm, setShowSalesForm] = useState(false);
  const [editingSale, setEditingSale] = useState(null);
  const [saleName, setSaleName] = useState("");
  const [saleDiscount, setSaleDiscount] = useState("");
  const [saleCondition, setSaleCondition] = useState("subscriber_count");
  const [saleStartDate, setSaleStartDate] = useState("");
  const [saleEndDate, setSaleEndDate] = useState("");
  const [saleSubLimit, setSaleSubLimit] = useState("");
  const [saleActive, setSaleActive] = useState(true);
  const [savingSale, setSavingSale] = useState(false);
  const [showDeleteSale, setShowDeleteSale] = useState(false);
  const [toDeleteSale, setToDeleteSale] = useState(null);

  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 6;

  // modal / form state
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formName, setFormName] = useState("");
  const [formType, setFormType] = useState("");
  const [formPrice, setFormPrice] = useState("");
  const [formBids, setFormBids] = useState("");
  const [formBenefits, setFormBenefits] = useState("");
  const [formActive, setFormActive] = useState(true);
  const [saving, setSaving] = useState(false);

  // delete confirm
  const [showDelete, setShowDelete] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  // toast
  const [toast, setToast] = useState(null);

  useEffect(() => { 
    loadPlans(); 
    loadSales();
  }, []);

  const loadSales = async () => {
    setLoadingSales(true);
    try {
      const res = await getSalesOffers();
      setSales(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      showToast('error', err.message || 'Failed to load sales campaigns');
    } finally {
      setLoadingSales(false);
    }
  };

  const loadPlans = async () => {
    setLoading(true);
    try {
      const res = await getSubscriptionPlans();
      setPlans(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      showToast('error', err.message || 'Failed to load plans');
    } finally {
      setLoading(false);
    }
  };



  function openCreateSale() {
    setEditingSale(null);
    setSaleName("");
    setSaleDiscount("");
    setSaleCondition("subscriber_count");
    setSaleStartDate("");
    setSaleEndDate("");
    setSaleSubLimit("");
    setSaleActive(true);
    setShowSalesForm(true);
  }

  function openEditSale(sale) {
    setEditingSale(sale);
    setSaleName(sale.sale_name);
    setSaleDiscount(String(sale.discount_percent));
    setSaleCondition(sale.condition_type);
    setSaleStartDate(sale.start_date ? new Date(sale.start_date).toISOString().slice(0, 16) : "");
    setSaleEndDate(sale.end_date ? new Date(sale.end_date).toISOString().slice(0, 16) : "");
    setSaleSubLimit(sale.subscriber_limit ? String(sale.subscriber_limit) : "");
    setSaleActive(sale.is_active);
    setShowSalesForm(true);
  }

  async function saveSalesForm() {
    const name = saleName.trim();
    const discount = Number(saleDiscount || 0);
    const cond = saleCondition;
    const limit = saleSubLimit ? Number(saleSubLimit) : null;
    const start = saleStartDate || null;
    const end = saleEndDate || null;

    if (!name || discount <= 0 || !cond) return showToast('error', 'Sale name, discount percent, and condition are required');
    if (discount > 100) return showToast('error', 'Discount percent cannot be greater than 100%');

    setSavingSale(true);
    try {
      if (editingSale) {
        await updateSalesOffer(editingSale.offer_id, {
          sale_name: name,
          discount_percent: discount,
          condition_type: cond,
          start_date: start,
          end_date: end,
          subscriber_limit: limit,
          is_active: saleActive,
        });
        showToast('success', `Campaign "${name}" updated successfully`);
      } else {
        await createSalesOffer({
          sale_name: name,
          discount_percent: discount,
          condition_type: cond,
          start_date: start,
          end_date: end,
          subscriber_limit: limit,
          is_active: saleActive,
        });
        showToast('success', `Campaign "${name}" created successfully`);
      }
      setShowSalesForm(false);
      await loadSales();
    } catch (err) {
      showToast('error', err.message || 'Save failed');
    } finally {
      setSavingSale(false);
    }
  }

  async function handleToggleSale(sale) {
    try {
      await toggleSalesOfferStatus(sale.offer_id);
      showToast('success', `Campaign "${sale.sale_name}" ${sale.is_active ? 'deactivated' : 'activated'}`);
      await loadSales();
    } catch (err) {
      showToast('error', err.message || 'Failed to toggle status');
    }
  }

  function confirmDeleteSale(sale) {
    setToDeleteSale(sale);
    setShowDeleteSale(true);
  }

  async function performDeleteSale() {
    if (!toDeleteSale) return;
    try {
      await deleteSalesOffer(toDeleteSale.offer_id);
      showToast('success', 'Campaign deleted successfully');
      setShowDeleteSale(false);
      setToDeleteSale(null);
      await loadSales();
    } catch (err) {
      showToast('error', err.message || 'Delete failed');
    }
  }

  const showToast = (type, msg) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return plans.filter(
      (p) =>
        q === "" ||
        p.plan_name.toLowerCase().includes(q) ||
        p.plan_type.toLowerCase().includes(q) ||
        p.benefits.toLowerCase().includes(q)
    );
  }, [plans, query]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pagePlans = filtered.slice((page - 1) * pageSize, page * pageSize);

  function openCreate() {
    setEditing(null);
    setFormName("");
    setFormType("");
    setFormPrice("");
    setFormBids("");
    setFormBenefits("");
    setFormActive(true);
    setShowForm(true);
  }

  function openEdit(plan) {
    setEditing(plan);
    setFormName(plan.plan_name);
    setFormType(plan.plan_type);
    setFormPrice(String(plan.price_usd));
    setFormBids(String(plan.monthly_bids));
    setFormBenefits(plan.benefits);
    setFormActive(plan.is_active);
    setShowForm(true);
  }

  async function saveForm() {
    const name = formName.trim();
    const type = formType.trim().toLowerCase();
    const price = Number(formPrice || 0);
    const bids = Number(formBids || 0);
    const benefits = formBenefits.trim();

    if (!name || !type || !benefits) return showToast('error', 'Plan name, type, and benefits are required');
    if (bids <= 0) return showToast('error', 'Monthly bids must be greater than 0');

    setSaving(true);
    try {
      if (editing) {
        await updateSubscriptionPlan(editing.plan_id, {
          plan_name: name,
          monthly_bids: bids,
          price_usd: price,
          benefits,
          is_active: formActive,
        });
        showToast('success', `Plan "${name}" updated successfully`);
      } else {
        await createSubscriptionPlan({
          plan_type: type,
          plan_name: name,
          monthly_bids: bids,
          price_usd: price,
          benefits,
        });
        showToast('success', `Plan "${name}" created successfully`);
      }
      setShowForm(false);
      await loadPlans();
    } catch (err) {
      showToast('error', err.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(plan) {
    try {
      await togglePlanStatus(plan.plan_id);
      showToast('success', `Plan "${plan.plan_name}" ${plan.is_active ? 'deactivated' : 'activated'}`);
      await loadPlans();
    } catch (err) {
      showToast('error', err.message || 'Failed to toggle status');
    }
  }

  function confirmDelete(plan) {
    setToDelete(plan);
    setShowDelete(true);
  }

  async function performDelete() {
    if (!toDelete) return;
    try {
      await deleteSubscriptionPlan(toDelete.plan_id);
      showToast('success', `Plan "${toDelete.plan_name}" deleted`);
      setShowDelete(false);
      setToDelete(null);
      await loadPlans();
    } catch (err) {
      showToast('error', err.message || 'Delete failed');
      setShowDelete(false);
    }
  }

  if (loading) {
    return (
      <div className="container py-4 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="container py-4">
        {/* Toast */}
        {toast && (
          <div
            className={`alert alert-${toast.type === 'success' ? 'success' : 'danger'} alert-dismissible`}
            style={{ position: 'sticky', top: 80, zIndex: 1050 }}
          >
            {toast.msg}
            <button type="button" className="btn-close" onClick={() => setToast(null)} />
          </div>
        )}

        <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between mb-4 gap-3">
          <div>
            <h2 className="h4 mb-1">Subscription Plans</h2>
            <p className="text-muted mb-0">Manage membership plans from the database.</p>
          </div>
          <div className="d-flex gap-2 w-100 w-md-auto">
            <input
              value={query}
              onChange={(e) => { setQuery(e.target.value); setPage(1); }}
              placeholder="Search plans..."
              className="form-control"
              style={{ minWidth: 220 }}
            />
            <button className="btn btn-primary text-white" onClick={openCreate}>
              Create Plan
            </button>
          </div>
        </div>

        <div className="card shadow-sm">
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover mb-0 align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Plan</th>
                    <th>Type</th>
                    <th>Monthly Bids</th>
                    <th>Price (USD)</th>
                    <th>Benefits</th>
                    <th>Status</th>
                    <th style={{ minWidth: 180 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pagePlans.map((p) => (
                    <tr key={p.plan_id}>
                      <td>
                        <span
                          className="badge text-white me-2"
                          style={{ backgroundColor: PLAN_COLORS[p.plan_type] || '#6c757d' }}
                        >
                          {p.plan_name}
                        </span>
                      </td>
                      <td className="text-capitalize">{p.plan_type}</td>
                      <td><strong>{Number(p.monthly_bids).toLocaleString()}</strong></td>
                      <td>{Number(p.price_usd) === 0 ? 'Free' : `$${Number(p.price_usd).toFixed(2)}`}</td>
                      <td><small>{p.benefits}</small></td>
                      <td>
                        {p.is_active ? (
                          <span className="badge bg-success">Active</span>
                        ) : (
                          <span className="badge bg-secondary">Inactive</span>
                        )}
                      </td>
                      <td>
                        <div className="d-flex flex-wrap gap-2">
                          <button className="btn btn-sm btn-outline-secondary" onClick={() => openEdit(p)}>Edit</button>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => confirmDelete(p)} disabled={p.plan_type === 'free'}>Delete</button>
                          <button
                            className={`btn btn-sm ${p.is_active ? 'btn-outline-warning' : 'btn-outline-success'}`}
                            onClick={() => handleToggle(p)}
                          >
                            {p.is_active ? 'Deactivate' : 'Activate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {pagePlans.length === 0 && (
                    <tr>
                      <td colSpan={7} className="text-center py-4 text-muted">No plans found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
          <div className="card-footer bg-white d-flex flex-column flex-md-row align-items-center justify-content-between gap-3">
            <div className="text-muted small">
              {filtered.length === 0
                ? "Showing 0 of 0"
                : `Showing ${(page - 1) * pageSize + 1} - ${Math.min(page * pageSize, filtered.length)} of ${filtered.length}`}
            </div>
            <div className="d-flex align-items-center gap-2">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="btn btn-sm btn-outline-secondary">Prev</button>
              <div className="small">Page {page} / {pages}</div>
              <button onClick={() => setPage((p) => Math.min(pages, p + 1))} disabled={page === pages} className="btn btn-sm btn-outline-secondary">Next</button>
            </div>
          </div>
        </div>

        {/* Sales Campaigns Section */}
        <div className="row pb40 mt-5">
          <div className="col-lg-12">
            <div className="dashboard_title_area d-flex align-items-center justify-content-between flex-wrap gap-2">
              <div>
                <h2>Subscription Sales Campaigns</h2>
                <p className="text-muted">Manage promotional discounts, seasonal sales (Xmas, launch offers), and thresholds.</p>
              </div>
              <button className="btn btn-primary text-white" onClick={openCreateSale}>
                Create Campaign
              </button>
            </div>
          </div>
        </div>

        <div className="row mb-5">
          <div className="col-lg-12">
            <div className="card shadow-sm border-0 rounded-4 overflow-hidden mb-4">
              <div className="card-body p-0">
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0" style={{ fontSize: "0.9rem" }}>
                    <thead className="table-light">
                      <tr>
                        <th className="ps-4">Sale Name</th>
                        <th>Discount</th>
                        <th>Condition Type</th>
                        <th>Target Details</th>
                        <th>Status</th>
                        <th className="pe-4 text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sales.map((sale) => (
                        <tr key={sale.offer_id}>
                          <td className="ps-4 fw-bold">{sale.sale_name}</td>
                          <td>
                            <span className="badge bg-warning text-dark fw-bold px-2.5 py-1.5 rounded-3">
                              {parseFloat(sale.discount_percent)}% Off
                            </span>
                          </td>
                          <td className="text-capitalize">{sale.condition_type.replace('_', ' ')}</td>
                          <td>
                            {sale.condition_type === 'subscriber_count' ? (
                              <span>First <strong>{sale.subscriber_limit?.toLocaleString()}</strong> Subscribers</span>
                            ) : (
                              <span>
                                {sale.start_date ? new Date(sale.start_date).toLocaleDateString() : 'Immediate'} - {sale.end_date ? new Date(sale.end_date).toLocaleDateString() : 'No Limit'}
                              </span>
                            )}
                          </td>
                          <td>
                            <span className={`badge ${sale.is_active ? 'bg-success bg-opacity-10 text-success' : 'bg-secondary bg-opacity-10 text-secondary'} px-2 py-1`}>
                              {sale.is_active ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="pe-4 text-end">
                            <div className="d-flex justify-content-end gap-2">
                              <button className="btn btn-sm btn-outline-secondary" onClick={() => openEditSale(sale)}>Edit</button>
                              <button className="btn btn-sm btn-outline-danger" onClick={() => confirmDeleteSale(sale)}>Delete</button>
                              <button
                                className={`btn btn-sm ${sale.is_active ? 'btn-outline-warning' : 'btn-outline-success'}`}
                                onClick={() => handleToggleSale(sale)}
                              >
                                {sale.is_active ? 'Deactivate' : 'Activate'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {sales.length === 0 && (
                        <tr>
                          <td colSpan={6} className="text-center py-4 text-muted">No promotional campaigns configured.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {showForm && (
        <div className="modal fade show" style={{ display: "block", background: "rgba(0,0,0,0.45)", zIndex: 2000 }} role="dialog" aria-modal="true">
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{editing ? "Edit Plan" : "Create Plan"}</h5>
                <button type="button" className="btn-close" onClick={() => setShowForm(false)} aria-label="Close" />
              </div>
              <div className="modal-body">
                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label className="form-label">Plan Name</label>
                    <input className="form-control" value={formName} onChange={(e) => setFormName(e.target.value)} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Plan Type (slug)</label>
                    <input
                      className="form-control"
                      value={formType}
                      onChange={(e) => setFormType(e.target.value)}
                      disabled={!!editing}
                      placeholder="e.g. starter, pro, elite"
                    />
                    {editing && <small className="text-muted">Type cannot be changed after creation</small>}
                  </div>
                </div>
                <div className="row g-3 mb-3">
                  <div className="col-md-4">
                    <label className="form-label">Price (USD / month)</label>
                    <input type="number" className="form-control" value={formPrice} onChange={(e) => setFormPrice(e.target.value)} min={0} step="0.01" />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Monthly Bids</label>
                    <input type="number" className="form-control" value={formBids} onChange={(e) => setFormBids(e.target.value)} min={1} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Status</label>
                    <div className="form-check form-switch mt-2">
                      <input className="form-check-input" type="checkbox" id="planActiveSwitch" checked={formActive} onChange={(e) => setFormActive(e.target.checked)} />
                      <label className="form-check-label" htmlFor="planActiveSwitch">{formActive ? 'Active' : 'Inactive'}</label>
                    </div>
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label">Benefits</label>
                  <textarea className="form-control" rows={2} value={formBenefits} onChange={(e) => setFormBenefits(e.target.value)} placeholder="e.g. Priority listing + quick support" />
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary text-white" onClick={() => setShowForm(false)}>Cancel</button>
                <button className="btn btn-primary text-white" onClick={saveForm} disabled={saving}>
                  {saving ? <span className="spinner-border spinner-border-sm me-1" /> : null}
                  Save Plan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDelete && toDelete && (
        <div className="modal fade show" style={{ display: "block", background: "rgba(0,0,0,0.45)", zIndex: 2000 }} role="dialog" aria-modal="true">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Delete Plan</h5>
                <button type="button" className="btn-close" onClick={() => setShowDelete(false)} aria-label="Close" />
              </div>
              <div className="modal-body">
                <p className="mb-0">
                  Are you sure you want to delete the plan <strong>{toDelete.plan_name}</strong>? This action cannot be undone.
                </p>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary text-white" onClick={() => setShowDelete(false)}>Cancel</button>
                <button className="btn btn-danger text-white" onClick={performDelete}>Delete</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sales Campaign Modal */}
      {showSalesForm && (
        <div className="modal fade show" style={{ display: "block", background: "rgba(0,0,0,0.45)", zIndex: 2000 }} role="dialog" aria-modal="true">
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{editingSale ? "Edit Sales Campaign" : "Create Sales Campaign"}</h5>
                <button type="button" className="btn-close" onClick={() => setShowSalesForm(false)} aria-label="Close" />
              </div>
              <div className="modal-body">
                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label className="form-label">Sale Name</label>
                    <input className="form-control" value={saleName} onChange={(e) => setSaleName(e.target.value)} placeholder="e.g. Xmas Sale, Launch Offer" />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Discount Percentage (%)</label>
                    <input type="number" className="form-control" value={saleDiscount} onChange={(e) => setSaleDiscount(e.target.value)} min={1} max={100} placeholder="e.g. 30" />
                  </div>
                </div>
                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label className="form-label">Campaign Trigger Condition</label>
                    <select className="form-select" value={saleCondition} onChange={(e) => setSaleCondition(e.target.value)}>
                      <option value="subscriber_count">Subscriber Target Count</option>
                      <option value="date">Date Interval Duration</option>
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Status</label>
                    <div className="form-check form-switch mt-2">
                      <input className="form-check-input" type="checkbox" id="saleActiveSwitch" checked={saleActive} onChange={(e) => setSaleActive(e.target.checked)} />
                      <label className="form-check-label" htmlFor="saleActiveSwitch">{saleActive ? 'Active' : 'Inactive'}</label>
                    </div>
                  </div>
                </div>
                {saleCondition === 'subscriber_count' ? (
                  <div className="mb-3">
                    <label className="form-label">Target Subscriber Limit</label>
                    <input type="number" className="form-control" value={saleSubLimit} onChange={(e) => setSaleSubLimit(e.target.value)} min={1} placeholder="e.g. 10000" />
                    <small className="text-muted">Campaign automatically ends when total paid active subscribers count reaches this limit</small>
                  </div>
                ) : (
                  <div className="row g-3 mb-3">
                    <div className="col-md-6">
                      <label className="form-label">Start Date &amp; Time</label>
                      <input type="datetime-local" className="form-control" value={saleStartDate} onChange={(e) => setSaleStartDate(e.target.value)} />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label">End Date &amp; Time</label>
                      <input type="datetime-local" className="form-control" value={saleEndDate} onChange={(e) => setSaleEndDate(e.target.value)} />
                    </div>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary text-white" onClick={() => setShowSalesForm(false)}>Cancel</button>
                <button className="btn btn-primary text-white" onClick={saveSalesForm} disabled={savingSale}>
                  {savingSale ? <span className="spinner-border spinner-border-sm me-1" /> : null}
                  Save Campaign
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Sales Campaign Confirmation Modal */}
      {showDeleteSale && toDeleteSale && (
        <div className="modal fade show" style={{ display: "block", background: "rgba(0,0,0,0.45)", zIndex: 2000 }} role="dialog" aria-modal="true">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Delete Campaign</h5>
                <button type="button" className="btn-close" onClick={() => setShowDeleteSale(false)} aria-label="Close" />
              </div>
              <div className="modal-body">
                <p className="mb-0">
                  Are you sure you want to delete the promotional campaign <strong>{toDeleteSale.sale_name}</strong>? This action cannot be undone.
                </p>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary text-white" onClick={() => setShowDeleteSale(false)}>Cancel</button>
                <button className="btn btn-danger text-white" onClick={performDeleteSale}>Delete</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
