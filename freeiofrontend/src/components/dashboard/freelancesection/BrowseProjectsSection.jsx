import ProjectCard1 from "@/components/card/ProjectCard1";
import listingStore from "@/store/listingStore";
import priceStore from "@/store/priceStore";
import { useEffect, useMemo, useState } from "react";
import Pagination1 from "@/components/section/Pagination1";
import ListingSidebar3 from "@/components/sidebar/ListingSidebar3";
import ListingSidebarModal3 from "@/components/modal/ListingSidebarModal3";
import { browseProjects } from "@/services/freelancerApi";
import { useNavigate, useSearchParams } from "react-router-dom";
import SortOption1 from "@/components/option/SortOption1";
import toggleStore from "@/store/toggleStore";
import "./BrowseProjectsSection.css";

const sortTabs = [
  { label: "Best Seller", value: "best-seller" },
  { label: "New Arrival", value: "new-arrivals" },
  { label: "Recommended", value: "recommended" },
];

const formatCompactNumber = (value) => {
  const count = Number(value || 0);
  if (count >= 1000000) return `${(count / 1000000).toFixed(1).replace(/\.0$/, "")}M`;
  if (count >= 1000) return `${(count / 1000).toFixed(1).replace(/\.0$/, "")}K`;
  return `${count}`;
};

export default function BrowseProjectsSection() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isFeatured = searchParams.get("featured") === "true";
  const listingToggle = toggleStore((state) => state.listingToggleHandler);

  const getCategory = listingStore((state) => state.getCategory);
  const priceRange = priceStore((state) => state.priceRange);
  const getJobType = listingStore((state) => state.getJobType);
  const getLevel = listingStore((state) => state.getLevel);
  const getBestSeller = listingStore((state) => state.getBestSeller);
  const setBestSeller = listingStore((state) => state.setBestSeller);
  
  const [searchTerm, setSearchTerm] = useState(searchParams.get("q") || "");
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [alertsEnabled, setAlertsEnabled] = useState(false);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const itemsPerPage = 10; // User requested 10 items per page

  // Fetch projects from API with pagination
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const offset = (currentPage - 1) * itemsPerPage;
        const q = searchParams.get("q");
        const response = await browseProjects({ 
          limit: itemsPerPage, 
          offset: offset,
          ...(q ? { q } : {})
        });

        // Handle the new pagination response format
        let projectsData = [];
        let pagination = {};
        
        if (response?.data) {
          projectsData = Array.isArray(response.data) ? response.data : (response.data.data || []);
          pagination = {
            total: response.total || response.data.total || 0,
            totalPages: response.totalPages || response.data.totalPages || 1,
            currentPage: response.currentPage || response.data.currentPage || currentPage
          };
        } else if (Array.isArray(response)) {
          projectsData = response;
          pagination = { total: response.length, totalPages: 1, currentPage: 1 };
        }

        // Transform API data to match the component's expected format
        const transformedProjects = projectsData.map(project => ({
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
          reaction_counts: project.reaction_counts || { likes: 0, dislikes: 0 },
          user_reaction: project.user_reaction || null,
          clientName: project.client_name,
          clientUsername: project.client_name,
          clientEmail: project.client_email
        }));

        setProjects(transformedProjects);
        setTotalCount(pagination.total);
        setTotalPages(pagination.totalPages);
        setError(null);
      } catch (err) {
        if (err?.response?.status === 401) {
          setError('Session expired. Please login again');
          setProjects([]);
          navigate('/login', { replace: true });
          return;
        }

        console.error('Error fetching projects:', err?.message || err);
        setError('Failed to load projects');
        setProjects([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, [currentPage, searchParams]); // Refetch when page or query changes

  // Handle page change
  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const filteredAndSortedProjects = useMemo(() => {
    const categoryFiltered = projects.filter((item) => {
      if (!getCategory?.length) return true;
      return getCategory.includes(item.category);
    });

    const priceFiltered = categoryFiltered.filter((item) => {
      if (!item.price || typeof item.price !== "object") return true;
      const min = Number(item.price.min || 0);
      const max = Number(item.price.max || min);
      return priceRange.min <= min && priceRange.max >= max;
    });

    const jobTypeFiltered = priceFiltered.filter((item) => {
      if (!getJobType?.length) return true;
      return getJobType.includes(item.jobType || item.type);
    });

    const levelFiltered = jobTypeFiltered.filter((item) => {
      if (!getLevel?.length) return true;
      return getLevel.includes(item.level);
    });

    const searchFiltered = levelFiltered.filter((item) => {
      if (!searchTerm) return true;
      const search = searchTerm.toLowerCase();
      return (
        item.title?.toLowerCase().includes(search) ||
        item.brief?.toLowerCase().includes(search) ||
        item.location?.toLowerCase().includes(search)
      );
    });

    const featuredFiltered = searchFiltered.filter((item) => {
      if (!isFeatured) return true;
      // To simulate featured, we only return items with some baseline engagement
      return Number(item.totalBids || 0) >= 3 || Number(item.reaction_counts?.likes || 0) >= 1;
    });

    const sorted = [...featuredFiltered].sort((a, b) => {
      if (getBestSeller === "new-arrivals") {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }

      if (getBestSeller === "recommended") {
        const likesA = Number(a.reaction_counts?.likes || 0);
        const dislikesA = Number(a.reaction_counts?.dislikes || 0);
        const likesB = Number(b.reaction_counts?.likes || 0);
        const dislikesB = Number(b.reaction_counts?.dislikes || 0);
        const scoreA = likesA - dislikesA;
        const scoreB = likesB - dislikesB;

        if (scoreB !== scoreA) return scoreB - scoreA;
        return Number(b.totalBids || 0) - Number(a.totalBids || 0);
      }

      return Number(b.totalBids || 0) - Number(a.totalBids || 0);
    });

    return sorted;
  }, [projects, getCategory, priceRange.max, priceRange.min, getJobType, getLevel, searchTerm, getBestSeller, isFeatured]);

  const content = filteredAndSortedProjects.map((item) => (
    <div key={item.id} className="col-12">
      <ProjectCard1 data={item} detailsBasePath="/freelancerpages/project-single" />
    </div>
  ));

  const startItem = totalCount === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  const endItem = totalCount === 0 ? 0 : Math.min(currentPage * itemsPerPage, totalCount);
  const resultsText = `Top results ${startItem}-${endItem} of ${formatCompactNumber(totalCount)} results`;

  return (
    <div className="browse-projects-no-hover">
      <section className="pt30 pb90">
        <div className="container browse-projects-container">
          <div className="row g-4">
            <div className="col-lg-3">
              <div className="browse-sidebar-wrap">
                <ListingSidebar3 />
              </div>
            </div>
            <div className="col-lg-9">
              <div className="browse-results-header">
                <div className="browse-results-left">
                  <p className="browse-results-count mb-0">{resultsText}</p>
                  <label className="browse-alerts-toggle" htmlFor="browse-alert-toggle">
                    <span className="browse-alert-label">Project Alerts</span>
                    <input
                      id="browse-alert-toggle"
                      type="checkbox"
                      checked={alertsEnabled}
                      onChange={() => setAlertsEnabled((prev) => !prev)}
                    />
                    <span className="browse-alert-track" />
                  </label>
                </div>

                <div className="browse-results-right">
                  <div className="dropdown-lists d-block d-lg-none me-2 mb10-sm">
                    <ul className="p-0 mb-0 text-center text-md-start">
                      <li>
                        <button
                          onClick={listingToggle}
                          type="button"
                          className="open-btn filter-btn-left"
                        >
                          <img className="me-2" src="/images/icon/all-filter-icon.svg" alt="icon" />
                          All Filter
                        </button>
                      </li>
                    </ul>
                  </div>
                  <SortOption1 />
                </div>
              </div>

              <div className="browse-sort-tabs" role="tablist" aria-label="Project listing sort tabs">
                {sortTabs.map((tab) => (
                  <button
                    key={tab.value}
                    type="button"
                    role="tab"
                    aria-selected={getBestSeller === tab.value}
                    className={`browse-sort-tab ${getBestSeller === tab.value ? "active" : ""}`}
                    onClick={() => setBestSeller(tab.value)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {loading && (
                <div className="row">
                  <div className="col-12 text-center py-5">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-3">Loading projects...</p>
                  </div>
                </div>
              )}

              {error && !loading && (
                <div className="row">
                  <div className="col-12">
                    <div className="alert alert-warning" role="alert">
                      <i className="fas fa-exclamation-triangle me-2"></i>
                      {error}. Showing sample projects.
                    </div>
                  </div>
                </div>
              )}

              {!loading && (
                <>
                  <div className="row browse-project-list">{content}</div>
                  {content?.length === 0 && (
                    <div className="row">
                      <div className="col-12 text-center py-5">
                        <img 
                          src="/images/icon/empty-project.svg" 
                          alt="No projects" 
                          style={{ maxWidth: '200px', opacity: 0.5 }}
                          onError={(e) => e.target.style.display = 'none'}
                        />
                        <h4 className="mt-4">
                          {getCategory.length > 0 
                            ? `No Projects Found in "${getCategory[0]}"` 
                            : "No Projects Found"}
                        </h4>
                        <p className="text-muted">
                          {getCategory.length > 0 
                            ? `There are currently no projects in the "${getCategory[0]}" category. Try selecting a different category or check back later.`
                            : "Try adjusting your filters or check back later for new projects."}
                        </p>
                      </div>
                    </div>
                  )}
                  <div className="row mt30">
                    <Pagination1 
                      currentPage={currentPage}
                      totalPages={totalPages}
                      totalCount={totalCount}
                      itemsPerPage={itemsPerPage}
                      onPageChange={handlePageChange}
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <ListingSidebarModal3 />
    </div>
  );
}
