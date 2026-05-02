import "./proposal-modal.css";

export default function JobEditModal() {
  return (
    <>
      <div
        className="modal fade proposal-modal"
        id="jobEditModal"
        tabIndex={-1}
        aria-labelledby="jobEditModalLabel"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered modal-lg">
          <div className="modal-content">
            <div className="proposal-modal-header">
              <div>
                <span className="proposal-modal-badge">Edit</span>
                <h5 className="proposal-modal-title">Update Job Details</h5>
                <p className="proposal-modal-subtitle">
                  Adjust job info and save to update the listing.
                </p>
              </div>
              <button
                type="button"
                className="proposal-modal-close"
                data-bs-dismiss="modal"
                aria-label="Close"
              >
                x
              </button>
            </div>

            <div className="modal-body proposal-modal-body">
              <form>
                <div className="row">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Job Title</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g., Marketing Manager"
                      />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Company</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Company name"
                      />
                    </div>
                  </div>
                </div>

                <div className="row">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Status</label>
                      <select className="form-select">
                        <option>Active</option>
                        <option>Paused</option>
                        <option>Closed</option>
                      </select>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Expiry Date</label>
                      <input type="date" className="form-control" />
                    </div>
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label">Notes</label>
                  <textarea
                    name="text"
                    rows={4}
                    className="form-control"
                    placeholder="Add internal notes for this job listing."
                  />
                </div>
              </form>
            </div>

            <div className="proposal-modal-footer">
              <button
                type="button"
                className="ud-btn btn-light"
                data-bs-dismiss="modal"
                aria-label="Close"
              >
                Cancel
              </button>
              <button
                type="button"
                className="ud-btn btn-dark"
                data-bs-dismiss="modal"
                aria-label="Close"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
