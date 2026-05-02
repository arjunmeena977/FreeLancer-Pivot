import React, { useEffect, useMemo, useState } from "react";
import ClientDashboardLayout from "@/components/dashboard/ClientDashboardLayout";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";
import {
  awardContestEntry,
  createContest,
  getClientContests,
  getContestEntries,
} from "@/services/clientApi";

const metadata = { title: "Freeio - Client Contests" };

export default function ClientContestsPage() {
  const [contests, setContests] = useState([]);
  const [entriesMap, setEntriesMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    title: "",
    brief: "",
    category: "Design",
    prize_amount: "",
    guaranteed: false,
    deadline: "",
  });

  const loadContests = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getClientContests();
      const list = Array.isArray(data) ? data : [];
      setContests(list);

      const entriesPairs = await Promise.all(
        list.map(async (contest) => {
          const entries = await getContestEntries(contest.contest_id);
          return [contest.contest_id, Array.isArray(entries) ? entries : []];
        })
      );

      setEntriesMap(Object.fromEntries(entriesPairs));
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || "Failed to load contests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContests();
  }, []);

  const stats = useMemo(() => {
    const open = contests.filter((c) => c.status === "open" || c.status === "in_review").length;
    const awarded = contests.filter((c) => c.status === "awarded").length;
    return { total: contests.length, open, awarded };
  }, [contests]);

  const handleCreateContest = async () => {
    if (!form.title.trim() || !form.brief.trim() || !form.prize_amount || !form.deadline) {
      alert("Please fill title, brief, prize amount, and deadline.");
      return;
    }

    try {
      setSaving(true);
      await createContest({
        ...form,
        prize_amount: Number(form.prize_amount),
      });
      setForm({
        title: "",
        brief: "",
        category: "Design",
        prize_amount: "",
        guaranteed: false,
        deadline: "",
      });
      await loadContests();
    } catch (err) {
      alert(err?.response?.data?.error || err?.message || "Failed to create contest");
    } finally {
      setSaving(false);
    }
  };

  const handleAward = async (contestId, entryId) => {
    try {
      await awardContestEntry(contestId, entryId);
      await loadContests();
    } catch (err) {
      alert(err?.response?.data?.error || err?.message || "Failed to award entry");
    }
  };

  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />
      <ClientDashboardLayout>
        <div className="dashboard__content bg-light-4">
          <div className="row pb30">
            <div className="col-12">
              <h2>Contests</h2>
              <p className="text-muted">Create design contests, review submissions, and pick winners.</p>
            </div>
          </div>

          <div className="row g-3 mb-4">
            <div className="col-md-4"><div className="card p-3"><strong>Total</strong><div>{stats.total}</div></div></div>
            <div className="col-md-4"><div className="card p-3"><strong>Open</strong><div>{stats.open}</div></div></div>
            <div className="col-md-4"><div className="card p-3"><strong>Awarded</strong><div>{stats.awarded}</div></div></div>
          </div>

          <div className="card p-4 mb-4">
            <h5 className="mb-3">Post New Contest</h5>
            <div className="row g-3">
              <div className="col-md-6">
                <input className="form-control" placeholder="Contest title" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
              </div>
              <div className="col-md-3">
                <input className="form-control" type="number" min="1" placeholder="Prize ($)" value={form.prize_amount} onChange={(e) => setForm((f) => ({ ...f, prize_amount: e.target.value }))} />
              </div>
              <div className="col-md-3">
                <input className="form-control" type="datetime-local" value={form.deadline} onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))} />
              </div>
              <div className="col-md-3">
                <select className="form-select" value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}>
                  <option>Design</option>
                  <option>Logo</option>
                  <option>UI/UX</option>
                  <option>Illustration</option>
                  <option>Branding</option>
                </select>
              </div>
              <div className="col-md-9">
                <textarea className="form-control" rows={3} placeholder="Brief" value={form.brief} onChange={(e) => setForm((f) => ({ ...f, brief: e.target.value }))} />
              </div>
              <div className="col-12 d-flex align-items-center justify-content-between">
                <label className="d-flex align-items-center gap-2">
                  <input type="checkbox" checked={form.guaranteed} onChange={(e) => setForm((f) => ({ ...f, guaranteed: e.target.checked }))} /> Guaranteed prize
                </label>
                <button className="btn btn-primary" onClick={handleCreateContest} disabled={saving}>{saving ? "Creating..." : "Create Contest"}</button>
              </div>
            </div>
          </div>

          <div className="card p-4">
            <h5 className="mb-3">My Contests</h5>
            {loading ? <p className="text-muted">Loading contests...</p> : (
              <div className="accordion" id="contestAccordion">
                {contests.map((contest) => {
                  const entries = entriesMap[contest.contest_id] || [];
                  return (
                    <div className="accordion-item" key={contest.contest_id}>
                      <h2 className="accordion-header" id={`heading-${contest.contest_id}`}>
                        <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target={`#collapse-${contest.contest_id}`}>
                          {contest.title} • ${Number(contest.prize_amount || 0).toFixed(2)} • {contest.status}
                        </button>
                      </h2>
                      <div id={`collapse-${contest.contest_id}`} className="accordion-collapse collapse" data-bs-parent="#contestAccordion">
                        <div className="accordion-body">
                          <p>{contest.brief}</p>
                          <div className="table-responsive">
                            <table className="table">
                              <thead>
                                <tr>
                                  <th>Freelancer</th>
                                  <th>Entry</th>
                                  <th>Status</th>
                                  <th>Action</th>
                                </tr>
                              </thead>
                              <tbody>
                                {entries.length === 0 ? (
                                  <tr><td colSpan={4} className="text-muted">No entries yet.</td></tr>
                                ) : entries.map((entry) => (
                                  <tr key={entry.entry_id}>
                                    <td>{entry.freelancer_name || "N/A"}</td>
                                    <td>
                                      <div>{entry.entry_title}</div>
                                      {entry.design_url && <a href={entry.design_url} target="_blank" rel="noreferrer">View design</a>}
                                    </td>
                                    <td>{entry.status}</td>
                                    <td>
                                      <button className="btn btn-sm btn-success" disabled={contest.status === "awarded"} onClick={() => handleAward(contest.contest_id, entry.entry_id)}>
                                        Award Winner
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            {error && <div className="alert alert-danger mt-3">{error}</div>}
          </div>
        </div>
      </ClientDashboardLayout>
    </>
  );
}
