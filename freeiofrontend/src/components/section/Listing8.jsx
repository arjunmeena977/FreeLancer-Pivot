import { browseProjects } from "@/services/freelancerApi";
import ProjectCard1 from "../card/ProjectCard1";
import ListingSidebar2 from "../sidebar/ListingSidebar2";
import Pagination1 from "./Pagination1";
import listingStore from "@/store/listingStore";
import priceStore from "@/store/priceStore";
import ListingSidebarModal2 from "../modal/ListingSidebarModal2";
import toggleStore from "@/store/toggleStore";
import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";

const SORT_OPTIONS = [
  { label: "Latest projects", value: "best-seller" },
  { label: "Lowest budget (Fixed)", value: "lowest-price" },
  { label: "Highest budget (Fixed)", value: "highest-price" },
  { label: "Fewest bids", value: "fewest-bids" },
  { label: "Most bids", value: "most-bids" },
];

export default function Listing8() {
  const getCategory = listingStore((state) => state.getCategory);
  const getProjectType = listingStore((state) => state.getProjectType);
  const getPrice = priceStore((state) => state.priceRange);
  const getDesginTool = listingStore((state) => state.getDesginTool);
  const getLocation = listingStore((state) => state.getLocation);
  const getSpeak = listingStore((state) => state.getSpeak);
  const getEnglishLevel = listingStore((state) => state.getEnglishLevel);
  const listingToggle = toggleStore((state) => state.listingToggleHandler);

  const [searchParams] = useSearchParams();
  const initialQ = searchParams.get("q") || "";
  const initialSort = searchParams.get("sort") || "best-seller";
  const languageParam = searchParams.get("language") || "";
  const isFeaturedParam = searchParams.get("featured") === "true";

  const [searchInput, setSearchInput] = useState(initialQ);
  const [searchQuery, setSearchQuery] = useState(initialQ);
  const [sortBy, setSortBy] = useState(initialSort);

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  // Sync state with URL params
  useEffect(() => {
    const newQ = searchParams.get("q") || "";
    setSearchInput(newQ);
    setSearchQuery(newQ);
  }, [searchParams]);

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
          projectType: project.budget_type || project.type || 'fixed',
          type: project.budget_type || project.type || 'fixed',
          jobType: project.budget_type || project.type || 'fixed',
          level: project.experience_level || project.expertise_level || project.level || 'intermediate',
          englishLevel: project.english_level || 'fluent',
          language: project.language || 'english',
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

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchQuery(searchInput);
  };

  // category filter
  const categoryFilter = (item) =>
    getCategory?.length > 0 ? getCategory.includes(item.category) : true;

  // project-type filter
  const projectTypeFilter = (item) =>
    getProjectType?.length > 0
      ? getProjectType.includes(item.projectType)
      : true;

  // price filter — safe if price is missing
  const priceFilter = (item) => {
    const minPrice = item.price?.min ?? item.price ?? 0;
    const maxPrice = item.price?.max ?? item.price ?? 999999;
    return getPrice.min <= minPrice && getPrice.max >= maxPrice;
  };

  // skill filter — handles both array and string
  const skillFilter = (item) => {
    if (!getDesginTool?.length) return true;
    const skills = Array.isArray(item.skills)
      ? item.skills
      : item.tags || (typeof item.skills === "string" ? item.skills.split(",") : []);
    const normalizedSkills = skills.map((s) => String(s).trim().split(" ").join("-").toLowerCase());
    return getDesginTool.some((tool) => normalizedSkills.includes(tool));
  };

  // location filter — safe null check
  const locationFilter = (item) => {
    if (!getLocation?.length) return true;
    const loc = (item.location || "").split(" ").join("-").toLowerCase();
    return getLocation.includes(loc);
  };

  // search filter — checks title and brief/description
  const searchFilter = (item) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      (item.title || "").toLowerCase().includes(q) ||
      (item.brief || item.description || "").toLowerCase().includes(q)
    );
  };

  // language filter — respects both URL param and sidebar filter
  const speakFilter = (item) => {
    const itemLang = (item.language || "").split(" ").join("-").toLowerCase();
    // 1. Check URL language param first
    if (languageParam && !itemLang.includes(languageParam)) {
      return false;
    }
    // 2. Check sidebar filter
    if (getSpeak?.length > 0 && !getSpeak.includes(itemLang)) {
      return false;
    }
    return true;
  };

  // english level filter
  const englishLevelFilter = (item) =>
    getEnglishLevel?.length > 0
      ? getEnglishLevel.includes(item.englishLevel)
      : true;

  // featured filter
  const featuredFilter = (item) => {
    if (!isFeaturedParam) return true;
    // Assume we have an is_featured flag, or just return true if not implemented on backend yet
    // For now, if the param is true, we filter for items that are marked featured or top-rated
    return item.is_featured === true || item.level === "top-rated" || item.level === "expert";
  };

  // sort
  const sortItems = (items) => {
    const arr = [...items];
    if (sortBy === "lowest-price") return arr.sort((a, b) => (a.price?.min ?? 0) - (b.price?.min ?? 0));
    if (sortBy === "highest-price") return arr.sort((a, b) => (b.price?.max ?? 0) - (a.price?.max ?? 0));
    if (sortBy === "fewest-bids") return arr.sort((a, b) => (a.totalBids ?? 0) - (b.totalBids ?? 0));
    if (sortBy === "most-bids") return arr.sort((a, b) => (b.totalBids ?? 0) - (a.totalBids ?? 0));
    return arr;
  };

  // content
  let filtered = projects
    .filter(categoryFilter)
    .filter(projectTypeFilter)
    .filter(priceFilter)
    .filter(skillFilter)
    .filter(locationFilter)
    .filter(searchFilter)
    .filter(speakFilter)
    .filter(englishLevelFilter)
    .filter(featuredFilter);

  let sorted = sortItems(filtered);

  let content = sorted.map((item, i) => (
    <div key={i} className="col-12">
      <ProjectCard1 data={item} />
    </div>
  ));

  return (
    <>
      {/* Search bar — Freelancer.com style */}
      <section className="pt20 pb20 bdrt1" style={{ background: "#f7f8fa", borderTop: "1px solid #e6ebf2", borderBottom: "1px solid #e6ebf2" }}>
        <div className="container">
          <form onSubmit={handleSearch} className="d-flex gap-2 align-items-center">
            <div className="input-group" style={{ maxWidth: "600px" }}>
              <span className="input-group-text bg-white border-end-0">
                <i className="flaticon-loupe text-muted" style={{ fontSize: "16px" }} />
              </span>
              <input
                type="text"
                className="form-control border-start-0"
                placeholder="Search for any skill, project or keyword..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                style={{ fontSize: "15px", paddingTop: "10px", paddingBottom: "10px" }}
              />
            </div>
            <button type="submit" className="ud-btn btn-thm" style={{ whiteSpace: "nowrap", padding: "10px 28px" }}>
              Search
            </button>
          </form>
        </div>
      </section>

      <section className="pt30 pb90">
        <div className="container">
          <div className="row">
            {/* Sidebar */}
            <div className="col-lg-3">
              <ListingSidebar2 />
            </div>

            {/* Main content */}
            <div className="col-lg-9">
              {/* Sort bar */}
              <div className="d-flex align-items-center justify-content-between mb20 flex-wrap gap-2">
                <p className="text mb-0">
                  <span className="fw500">{content.length}</span> project{content.length !== 1 ? "s" : ""} found
                </p>
                <div className="d-flex align-items-center gap-3">
                  {/* Mobile filter toggle */}
                  <button onClick={listingToggle} type="button" className="open-btn filter-btn-left d-lg-none">
                    <img className="me-2" src="/images/icon/all-filter-icon.svg" alt="icon" />
                    Filters
                  </button>
                  {/* Sort dropdown */}
                  <div className="d-flex align-items-center gap-2">
                    <label className="text mb-0 fw500 text-nowrap" style={{ fontSize: "14px" }}>Sort by:</label>
                    <select
                      className="form-select form-select-sm"
                      style={{ minWidth: "200px", fontSize: "14px" }}
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                    >
                      {SORT_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Project cards */}
              <div className="row">
                {loading ? (
                  <div className="col-12 text-center py-5">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-3">Loading projects...</p>
                  </div>
                ) : content.length > 0
                  ? content
                  : <div className="col-12 text-center py-5 text-muted">
                    <i className="flaticon-loupe" style={{ fontSize: "40px", opacity: 0.3 }} />
                    <p className="mt-3">No projects found matching your filters.</p>
                  </div>
                }
              </div>

              <div className="mt30">
                <Pagination1 />
              </div>
            </div>
          </div>
        </div>
      </section>
      <ListingSidebarModal2 />
    </>
  );
}

