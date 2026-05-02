import React, { useState, useEffect, useMemo } from "react";
import {
  getSubscriptionPlans,
  createSubscriptionPlan,
  updateSubscriptionPlan,
  deleteSubscriptionPlan,
  togglePlanStatus,
} from "@/services/adminSubscriptionApi";

const PLAN_COLORS = {
  free:      '#6b7cff',
  starter:   '#28a745',
  pro:       '#f5a623',
  elite:     '#9b51e0',
  unlimited: '#e53935',
};

export default function SubscriptionControl() {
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

  useEffect(() => { loadPlans(); }, []);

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
    </>
  );
}
