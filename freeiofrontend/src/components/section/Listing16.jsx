import { useState, useEffect } from "react";
import { browseProjects } from "@/services/freelancerApi";
import ListingOption2 from "../element/ListingOption2";
import ListingSidebar3 from "../sidebar/ListingSidebar3";
import Pagination1 from "./Pagination1";
import listingStore from "@/store/listingStore";
import priceStore from "@/store/priceStore";
import ListingSidebarModal3 from "../modal/ListingSidebarModal3";
import JobCard4 from "../card/JobCard4";

export default function Listing16() {
  const getCategory = listingStore((state) => state.getCategory);
  const priceRange = priceStore((state) => state.priceRange);
  const getJobType = listingStore((state) => state.getJobType);
  const getLevel = listingStore((state) => state.getLevel);
  const getBestSeller = listingStore((state) => state.getBestSeller);

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);
        const response = await browseProjects({ limit: 100, offset: 0 });
        const projectsData = response?.data?.data || response?.data || response || [];
        const rawData = Array.isArray(projectsData) ? projectsData : [];

        const transformed = rawData.map(project => ({
          id: project.project_id || project.id,
          title: project.title || 'Untitled Project',
          server: project.client_name || 'Freeio Client',
          img: "https://ui-avatars.com/api/?name=Freeio&size=60&background=1d78d3&color=fff&bold=true",
          benefits: [
            `$${Number(project.budget_min).toLocaleString()} - $${Number(project.budget_max).toLocaleString()}`,
            project.category || 'General',
            project.location || 'Remote'
          ],
          category: project.category || 'General',
          salary: Number(project.budget_max || project.budget_min || 0),
          jobType: project.budget_type || 'fixed',
          level: project.experience_level || 'intermediate',
          sort: 'best-seller'
        }));
        setJobs(transformed);
      } catch (err) {
        console.error("Failed to fetch jobs in Listing16:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);

  // category filter
  const categoryFilter = (item) =>
    getCategory?.length !== 0 ? getCategory.includes(item.category) : item;

  // salary filter
  const salaryFilter = (item) =>
    priceRange.min <= item.salary && priceRange.max >= item.salary;

  // job type filter
  const jobTypeFilter = (item) =>
    getJobType?.length !== 0 ? getJobType.includes(item.jobType) : item;

  // level filter
  const levelFilter = (item) =>
    getLevel?.length !== 0 ? getLevel.includes(item.level) : item;

  // sort by filter
  const sortByFilter = (item) =>
    getBestSeller === "best-seller" ? item : item.sort === getBestSeller;

  const filteredJobs = jobs
    .filter(categoryFilter)
    .filter(salaryFilter)
    .filter(jobTypeFilter)
    .filter(levelFilter)
    .filter(sortByFilter);

  const content = filteredJobs.slice(0, 12).map((item, i) => (
    <div key={item.id || i} className="col-sm-6 col-xl-4 mb-4">
      <JobCard4 data={item} />
    </div>
  ));

  return (
    <>
      <section className="pt30 pb90">
        <div className="container">
          <div className="row">
            <div className="col-lg-3">
              <ListingSidebar3 />
            </div>
            <div className="col-lg-9">
              <ListingOption2 itemLength={filteredJobs.length} />
              
              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary" role="status"></div>
                  <p className="mt-2 text-muted">Loading jobs...</p>
                </div>
              ) : filteredJobs.length === 0 ? (
                <div className="text-center py-5">
                  <h4 className="fw-bold">No Jobs Found</h4>
                  <p className="text-muted">Adjust filters or search criteria.</p>
                </div>
              ) : (
                <div className="row">{content}</div>
              )}

              <div className="row mt30">
                <Pagination1 />
              </div>
            </div>
          </div>
        </div>
      </section>
      <ListingSidebarModal3 />
    </>
  );
}
