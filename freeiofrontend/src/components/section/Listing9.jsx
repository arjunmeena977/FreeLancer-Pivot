import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { browseProjects } from "@/services/freelancerApi";
import ListingOption4 from "../element/ListingOption4";
import Pagination1 from "./Pagination1";
import ProjectCard1 from "../card/ProjectCard1";
import listingStore from "@/store/listingStore";
import priceStore from "@/store/priceStore";
import ListingSidebarModal3 from "../modal/ListingSidebarModal3";

export default function Listing9() {
  const getCategory = listingStore((state) => state.getCategory);
  const priceRange = priceStore((state) => state.priceRange);
  const getJobType = listingStore((state) => state.getJobType);
  const getLevel = listingStore((state) => state.getLevel);
  const getBestSeller = listingStore((state) => state.getBestSeller);

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get("q") || "";

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoading(true);
        const params = { limit: 100, offset: 0 };
        if (searchQuery) params.q = searchQuery;
        const response = await browseProjects(params);
        const projectsData = response?.data?.data || response?.data || response || [];
        const rawData = Array.isArray(projectsData) ? projectsData : [];
        
        // Map backend format to frontend card format
        const transformedProjects = rawData.map(project => ({
          id: project.project_id || project.id,
          title: project.title || 'Untitled Project',
          brief: project.description || project.brief || '',
          location: project.location || 'Remote',
          tags: project.skills_required || project.skills || project.tags || [],
          price: {
            min: project.budget_min || project.fixed_budget || 0,
            max: project.budget_max || project.fixed_budget || 0
          },
          totalBids: project.total_bids || 0,
          category: project.category || 'General',
          type: project.budget_type || project.type || 'fixed',
          jobType: project.budget_type || project.type || 'fixed',
          level: project.experience_level || project.expertise_level || project.level || 'intermediate',
          createdAt: project.created_at || new Date().toISOString(),
          img: "https://ui-avatars.com/api/?name=Freeio&size=60&background=1d78d3&color=fff&bold=true",
          clientName: project.client_name,
        }));
        
        setProjects(transformedProjects);
      } catch (error) {
        console.error("Error fetching projects:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, [searchQuery]);

  // category filter
  const categoryFilter = (item) =>
    getCategory?.length !== 0 ? getCategory.includes(item.category) : item;

  // price filter - handle both project price structure and job salary
  const priceFilter = (item) => {
    if (item.price && typeof item.price === 'object') {
      // Project structure with min/max
      return priceRange.min <= item.price.min && priceRange.max >= item.price.max;
    } else if (item.salary) {
      // Job structure with salary
      return priceRange.min <= item.salary && priceRange.max >= item.salary;
    }
    return true;
  };

  // job type filter
  const jobTypeFilter = (item) =>
    getJobType?.length !== 0 ? getJobType.includes(item.jobType || item.type) : item;

  // level filter
  const levelFilter = (item) =>
    getLevel?.length !== 0 ? getLevel.includes(item.level) : item;

  // sort by filter
  const sortByFilter = (item) =>
    getBestSeller === "best-seller" ? item : item.sort === getBestSeller;

  return (
    <>
      <section className="pt40 pb90">
        <div className="container">
          <ListingOption4 />
          <div className="row">
            {loading ? (
              <div className="col-12 text-center py-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-3">Loading projects...</p>
              </div>
            ) : projects.length === 0 ? (
              <div className="col-12 text-center py-5">
                <h4>No projects found</h4>
                <p className="text-muted">Try adjusting your filters or check back later.</p>
              </div>
            ) : (
              projects
                .slice(0, 16)
                .filter(categoryFilter)
                .filter(priceFilter)
                .filter(jobTypeFilter)
                .filter(levelFilter)
                .filter(sortByFilter)
                .map((item, i) => (
                  <div key={i} className="col-md-6 col-xl-12">
                    <ProjectCard1 data={item} />
                  </div>
                ))
            )}
          </div>
          <div className="mt30">
            <Pagination1 />
          </div>
        </div>
      </section>
      <ListingSidebarModal3 />
    </>
  );
}
