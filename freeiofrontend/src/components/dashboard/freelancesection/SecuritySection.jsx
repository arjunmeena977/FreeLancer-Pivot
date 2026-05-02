export default function SecuritySection() {
  return (
    <div className="dashboard__content hover-bgc-color">
      <div className="row pb40">
        <div className="col-lg-12">
          <div className="dashboard_title_area">
            <h2>Security</h2>
          </div>
        </div>
      </div>

      {/* Change Password */}
      <div className="card p-4 mb-4">
        <h4 className="mb-3">Change Password</h4>
        <form className="space-y-3">
          <div>
            <label className="block mb-1">Current Password</label>
            <input type="password" className="form-control" />
          </div>
          <div>
            <label className="block mb-1">New Password</label>
            <input type="password" className="form-control" />
          </div>
          <div>
            <label className="block mb-1">Confirm New Password</label>
            <input type="password" className="form-control" />
          </div>
          <button className="btn btn-primary mt-2">Update Password</button>
        </form>
      </div>

      {/* Two Factor Authentication */}
      <div className="card p-4 mb-4">
        <h4 className="mb-3">Two-Factor Authentication</h4>
        <p className="text-muted mb-3">
          Add an extra layer of security to your account by enabling 2FA.
        </p>
        <button className="btn btn-outline-primary">Enable 2FA</button>
      </div>

      {/* Login Activity */}
      <div className="card p-4 mb-4">
        <h4 className="mb-3">Recent Login Activity</h4>
        <ul className="list-unstyled">
          <li className="py-2 border-bottom">
            <strong>Device:</strong> Chrome on Windows  
            <br />
            <span className="text-muted text-sm">IP: 192.168.0.10 • Jan 20, 2025 - 14:32</span>
          </li>
          <li className="py-2 border-bottom">
            <strong>Device:</strong> Safari on iPhone  
            <br />
            <span className="text-muted text-sm">IP: 192.168.0.15 • Jan 19, 2025 - 09:12</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
