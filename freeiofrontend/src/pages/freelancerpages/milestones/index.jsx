import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import FreelancerDashboardLayout from "@/components/dashboard/FreelancerDashboardLayout";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";
import MilestoneManagement from "@/components/milestones/MilestoneManagement";
import MilestoneTracker from "@/components/milestones/MilestoneTracker";
import { getMilestones } from "@/services/milestoneService";

const metadata = {
  title: "Freeio - Project Milestones",
};

export default function FreelancerMilestones() {
  const [searchParams, setSearchParams] = useSearchParams();
  const projectId = useMemo(() => searchParams.get("projectId") || "", [searchParams]);
  const [projectIdInput, setProjectIdInput] = useState(projectId);
  const [milestones, setMilestones] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const refreshMilestones = useCallback(async () => {
    if (!projectId) return;
    setIsLoading(true);
    try {
      const data = await getMilestones(projectId);
      setMilestones(data || []);
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    refreshMilestones();
  }, [refreshMilestones]);

  const applyProjectId = (e) => {
    e.preventDefault();
    const next = projectIdInput.trim();
    if (!next) {
      setSearchParams({});
      return;
    }
    setSearchParams({ projectId: next });
  };

  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />

      <FreelancerDashboardLayout>
        <div className="container-fluid py-4">
          <h1 className="h3 mb-1">Milestones</h1>
          <p className="text-muted mb-4">Create milestones, submit work, and track approvals.</p>

          <div className="card shadow-sm mb-4">
            <div className="card-body">
              <form className="row g-2 align-items-end" onSubmit={applyProjectId}>
                <div className="col-12 col-md-8">
                  <label className="form-label">Project ID</label>
                  <input
                    className="form-control"
                    value={projectIdInput}
                    onChange={(e) => setProjectIdInput(e.target.value)}
                    placeholder="Paste project UUID here"
                  />
                  <div className="form-text">
                    Tip: open this page like <code>?projectId=...</code>
                  </div>
                </div>
                <div className="col-12 col-md-4 d-flex gap-2">
                  <button className="btn btn-dark w-100" type="submit">
                    Load
                  </button>
                  <button
                    className="btn btn-outline-secondary w-100"
                    type="button"
                    onClick={refreshMilestones}
                    disabled={!projectId || isLoading}
                  >
                    Refresh
                  </button>
                </div>
              </form>
            </div>
          </div>

          {!projectId ? (
            <div className="alert alert-light">Enter a Project ID to view milestones.</div>
          ) : (
            <>
              <MilestoneManagement
                projectId={projectId}
                isFreelancer
                isClient={false}
                onMilestonesUpdated={setMilestones}
              />

              <div className="mt-4">
                <MilestoneTracker
                  projectId={projectId}
                  milestones={milestones}
                  isFreelancer
                  isClient={false}
                  onRefresh={refreshMilestones}
                />
              </div>
            </>
          )}
        </div>
      </FreelancerDashboardLayout>
    </>
  );
}
