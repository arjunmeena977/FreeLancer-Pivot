import React, { useEffect, useMemo, useState } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";
import {
  browseContests,
  getMyContestEntries,
  submitContestEntry,
} from "@/services/freelancerApi";

const metadata = { title: "Freeio - Freelancer Contests" };

export default function FreelancerContestsPage() {
  const [contests, setContests] = useState([]);
  const [myEntries, setMyEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [entryForm, setEntryForm] = useState({
    contest_id: "",
    entry_title: "",
    description: "",
    design_url: "",
  });

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");
      const [contestData, entryData] = await Promise.all([
        browseContests(),
        getMyContestEntries(),
      ]);
      setContests(Array.isArray(contestData) ? contestData : []);
      setMyEntries(Array.isArray(entryData) ? entryData : []);
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || "Failed to load contests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const stats = useMemo(() => ({
    open: contests.length,
    submitted: myEntries.length,
  }), [contests, myEntries]);

  const handleSubmit = async () => {
    if (!entryForm.contest_id || !entryForm.entry_title.trim()) {
      alert("Please select a contest and provide an entry title.");
      return;
    }

    try {
      await submitContestEntry(entryForm.contest_id, {
        entry_title: entryForm.entry_title,
        description: entryForm.description,
        design_url: entryForm.design_url,
      });
      setEntryForm({ contest_id: "", entry_title: "", description: "", design_url: "" });
      await loadData();
    } catch (err) {
      alert(err?.response?.data?.error || err?.message || "Failed to submit entry");
    }
  };

  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />
      <DashboardLayout>
        <div className="dashboard__content bg-light-4">
          <div className="row pb30">
            <div className="col-12">
              <h2>Design Contests</h2>
              <p className="text-muted">Browse open contests and submit your best work.</p>
            </div>
          </div>

          <div className="row g-3 mb-4">
            <div className="col-md-6"><div className="card p-3"><strong>Open Contests</strong><div>{stats.open}</div></div></div>
            <div className="col-md-6"><div className="card p-3"><strong>My Submissions</strong><div>{stats.submitted}</div></div></div>
          </div>

          <div className="card p-4 mb-4">
            <h5 className="mb-3">Submit New Entry</h5>
            <div className="row g-3">
              <div className="col-md-4">
                <select className="form-select" value={entryForm.contest_id} onChange={(e) => setEntryForm((f) => ({ ...f, contest_id: e.target.value }))}>
                  <option value="">Select contest</option>
                  {contests.map((contest) => (
                    <option key={contest.contest_id} value={contest.contest_id}>{contest.title}</option>
                  ))}
                </select>
              </div>
              <div className="col-md-8">
                <input className="form-control" placeholder="Entry title" value={entryForm.entry_title} onChange={(e) => setEntryForm((f) => ({ ...f, entry_title: e.target.value }))} />
              </div>
              <div className="col-md-6">
                <input className="form-control" placeholder="Design URL (Dribbble/Behance/Drive/etc.)" value={entryForm.design_url} onChange={(e) => setEntryForm((f) => ({ ...f, design_url: e.target.value }))} />
              </div>
              <div className="col-md-6">
                <button className="btn btn-primary w-100" onClick={handleSubmit}>Submit Entry</button>
              </div>
              <div className="col-12">
                <textarea className="form-control" rows={3} placeholder="Describe your concept" value={entryForm.description} onChange={(e) => setEntryForm((f) => ({ ...f, description: e.target.value }))} />
              </div>
            </div>
          </div>

          <div className="card p-4">
            <h5 className="mb-3">Open Contests</h5>
            {loading ? <p className="text-muted">Loading contests...</p> : (
              <div className="table-responsive">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Category</th>
                      <th>Prize</th>
                      <th>Deadline</th>
                    </tr>
                  </thead>
                  <tbody>
                    {contests.length === 0 ? (
                      <tr><td colSpan={4} className="text-muted">No open contests found.</td></tr>
                    ) : contests.map((contest) => (
                      <tr key={contest.contest_id}>
                        <td>{contest.title}</td>
                        <td>{contest.category}</td>
                        <td>${Number(contest.prize_amount || 0).toFixed(2)}</td>
                        <td>{new Date(contest.deadline).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <h5 className="mt-4 mb-3">My Entries</h5>
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Contest</th>
                    <th>Entry</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {myEntries.length === 0 ? (
                    <tr><td colSpan={3} className="text-muted">You have not submitted any entries yet.</td></tr>
                  ) : myEntries.map((entry) => (
                    <tr key={entry.entry_id}>
                      <td>{entry.contest_title || `#${entry.contest_id}`}</td>
                      <td>
                        <div>{entry.entry_title}</div>
                        {entry.design_url && <a href={entry.design_url} target="_blank" rel="noreferrer">View link</a>}
                      </td>
                      <td>{entry.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {error && <div className="alert alert-danger mt-3">{error}</div>}
          </div>
        </div>
      </DashboardLayout>
    </>
  );
}
