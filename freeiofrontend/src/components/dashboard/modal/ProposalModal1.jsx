import "./proposal-modal.css";

export default function ProposalModal1() {
  return (
    <>
      <div
        className="modal fade proposal-modal"
        id="proposalModal"
        tabIndex={-1}
        aria-labelledby="proposalModalLabel"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered modal-lg">
          <div className="modal-content">
            <div className="proposal-modal-header">
              <div>
                <span className="proposal-modal-badge">Edit</span>
                <h5 className="proposal-modal-title">Update Project Details</h5>
                <p className="proposal-modal-subtitle">
                  Make changes to your project and save when you are done.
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
                      <label className="form-label">Project Title</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g., Food Delivery Mobile App"
                      />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Category</label>
                      <select className="form-select">
                        <option>Web & App Design</option>
                        <option>Development & IT</option>
                        <option>Marketing</option>
                        <option>Writing</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="row">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Budget</label>
                      <input
                        type="number"
                        className="form-control"
                        placeholder="$500"
                      />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Project Type</label>
                      <select className="form-select">
                        <option>Fixed</option>
                        <option>Hourly</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="row">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Deadline</label>
                      <input type="date" className="form-control" />
                    </div>
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label">Project Summary</label>
                  <textarea
                    name="text"
                    rows={4}
                    className="form-control"
                    placeholder="Share scope, deliverables, and expectations."
                    defaultValue={"This is what i want"}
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
