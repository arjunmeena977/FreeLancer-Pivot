import ProjectCard1 from "@/components/card/ProjectCard1";
import listingStore from "@/store/listingStore";
import priceStore from "@/store/priceStore";
import { useState, useEffect } from "react";
import DashboardNavigation from "../header/DashboardNavigation";
import CategoryDropdown1 from "@/components/dropdown/CategoryDropdown1";
import PriceDropdown1 from "@/components/dropdown/PriceDropdown1";
import JobTypeDropdown1 from "@/components/dropdown/JobTypeDropdown1";
import LevelDropdown1 from "@/components/dropdown/LevelDropdown1";
import SortOption1 from "@/components/option/SortOption1";
import Pagination1 from "@/components/section/Pagination1";
import { browseProjects } from "@/services/freelancerApi";
import { useNavigate } from "react-router-dom";

export default function FreelancerDashboardInfo() {
  const navigate = useNavigate();
  const getCategory = listingStore((state) => state.getCategory);
  const priceRange = priceStore((state) => state.priceRange);
  const getJobType = listingStore((state) => state.getJobType);
  const getLevel = listingStore((state) => state.getLevel);
  const getBestSeller = listingStore((state) => state.getBestSeller);
  
  const [searchTerm, setSearchTerm] = useState("");
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const itemsPerPage = 10; // 10 items per page

  // Fetch projects from backend with pagination
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const offset = (currentPage - 1) * itemsPerPage;
        const response = await browseProjects({ 
          limit: itemsPerPage, 
          offset: offset 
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

        // Transform backend data to match UI format
        const transformedProjects = projectsData.map(project => ({
          id: project.project_id,
          title: project.title,
          img: "https://ui-avatars.com/api/?name=Freeio&size=60&background=1d78d3&color=fff&bold=true",
          location: project.client_location || "Remote",
          brief: project.description || "",
          tags: Array.isArray(project.skills_required) ? project.skills_required : [],
          price: project.budget_type === 'fixed' 
            ? { min: project.fixed_budget || 0, max: project.fixed_budget || 0 }
            : { min: project.budget_min || 0, max: project.budget_max || 0 },
          totalBids: project.total_bids || 0,
          createdAt: project.created_at,
          updatedAt: project.updated_at,
          category: project.category || "Other",
          jobType: project.budget_type || "hourly",
          type: project.budget_type || "hourly",
          level: project.experience_level || "intermediate",
          sort: "recent",
          reaction_counts: project.reaction_counts || { likes: 0, dislikes: 0 },
          user_reaction: project.user_reaction || null,
          clientName: project.client_name,
          clientUsername: project.client_name,
          clientEmail: project.client_email,
          clientFirstName: project.client_first_name,
          clientLastName: project.client_last_name,
          clientProfileImage: null
        }));

        setProjects(transformedProjects);
        setTotalCount(pagination.total);
        setTotalPages(pagination.totalPages);
      } catch (err) {
        if (err?.response?.status === 401) {
          setError("Session expired. Please login again.");
          setProjects([]);
          navigate("/login", { replace: true });
          return;
        }

        console.error("[FreelancerDashboard] Failed to load projects:", err);
        setError(err.response?.data?.error || err.message || "Failed to load projects");
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, [currentPage]); // Refetch when page changes

  // Handle page change
  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  // Filter functions (same as browse-projects page)
  const categoryFilter = (item) =>
    getCategory?.length !== 0 ? getCategory.includes(item.category) : item;

  const priceFilter = (item) => {
    if (item.price && typeof item.price === 'object') {
      return priceRange.min <= item.price.min && priceRange.max >= item.price.max;
    }
    return true;
  };

  const jobTypeFilter = (item) =>
    getJobType?.length !== 0 ? getJobType.includes(item.jobType || item.type) : item;

  const levelFilter = (item) =>
    getLevel?.length !== 0 ? getLevel.includes(item.level) : item;

  const sortByFilter = (item) =>
    getBestSeller === "best-seller" ? item : item.sort === getBestSeller;

  const searchFilter = (item) => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      item.title?.toLowerCase().includes(search) ||
      item.brief?.toLowerCase().includes(search) ||
      item.location?.toLowerCase().includes(search)
    );
  };

  const clearAllFilters = () => {
    listingStore.setState({ 
      category: [],
      jobType: [],
      level: [],
      bestSeller: "best-seller"
    });
    priceStore.setState({ priceRange: { min: 0, max: 100000 } });
    setSearchTerm("");
  };

  return (
    <>
      <div className="dashboard__content hover-bgc-color">
        <div className="row pb40">
          <div className="col-lg-12">
            <DashboardNavigation />
          </div>
          <div className="col-lg-12">
            <div className="dashboard_title_area">
              <h2>Freelancer Dashboard</h2>
              <p className="text">Track your earnings and manage your services.</p>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="row mb30">
          <div className="col-lg-12">
            <div className="dashboard-style1 bdr1 bgc-white rounded">
              <div className="advance-search-field position-relative px30 py20">
                <form className="form-search position-relative">
                  <div className="box-search">
                    <span className="icon far fa-magnifying-glass" />
                    <input
                      className="form-control bgc-f7 bdrs12"
                      type="text"
                      placeholder="Search projects by title, skills, location..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>

        {/* Filters & Sort */}
        <div className="row align-items-center mb20">
          <div className="col-sm-6 col-lg-9">
            <div className="text-center text-sm-start">
              <div className="dropdown-lists">
                <ul className="p-0 mb-0 text-center text-sm-start">
                  <li className="list-inline-item position-relative">
                    <button
                      className="open-btn mb10 dropdown-toggle"
                      type="button"
                      data-bs-toggle="dropdown"
                      data-bs-auto-close="outside"
                    >
                      Category
                      <i className="fa fa-angle-down ms-2" />
                    </button>
                    <div className="dropdown-menu dd4 pb20">
                      <CategoryDropdown1 />
                    </div>
                  </li>
                  <li className="list-inline-item position-relative">
                    <button
                      className="open-btn mb10 dropdown-toggle"
                      type="button"
                      data-bs-toggle="dropdown"
                      data-bs-auto-close="outside"
                    >
                      Budget
                      <i className="fa fa-angle-down ms-2" />
                    </button>
                    <div className="dropdown-menu dd3">
                      <PriceDropdown1 />
                    </div>
                  </li>
                  <li className="list-inline-item position-relative">
                    <button
                      className="open-btn mb10 dropdown-toggle"
                      type="button"
                      data-bs-toggle="dropdown"
                      data-bs-auto-close="outside"
                    >
                      Project Type
                      <i className="fa fa-angle-down ms-2" />
                    </button>
                    <div className="dropdown-menu dd4 pb20">
                      <JobTypeDropdown1 />
                    </div>
                  </li>
                  <li className="list-inline-item position-relative">
                    <button
                      className="open-btn mb10 dropdown-toggle"
                      type="button"
                      data-bs-toggle="dropdown"
                      data-bs-auto-close="outside"
                    >
                      Experience Level
                      <i className="fa fa-angle-down ms-2" />
                    </button>
                    <div className="dropdown-menu">
                      <LevelDropdown1 />
                    </div>
                  </li>
                  <li className="list-inline-item position-relative">
                    <button
                      className="open-btn style2 mb10"
                      type="button"
                      onClick={clearAllFilters}
                    >
                      <i className="flaticon-delete" />
                      Clear All
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div className="col-sm-6 col-lg-3">
            <div className="page_control_shorting mb10 d-flex align-items-center justify-content-center justify-content-sm-end">
              <SortOption1 />
            </div>
          </div>
        </div>

        {/* Projects List */}
        <div className="row">
          {loading ? (
            <div className="col-12">
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-3">Loading projects...</p>
              </div>
            </div>
          ) : error ? (
            <div className="col-12">
              <div className="alert alert-danger" role="alert">
                <strong>Error:</strong> {error}
              </div>
            </div>
          ) : projects.length === 0 ? (
            <div className="col-12">
              <div className="alert alert-info" role="alert">
                No projects available at the moment. Check back later!
              </div>
            </div>
          ) : (
            projects
              .filter(searchFilter)
              .filter(categoryFilter)
              .filter(priceFilter)
              .filter(jobTypeFilter)
              .filter(levelFilter)
              .filter(sortByFilter)
              .map((item, i) => (
                <div key={i} className="col-md-6 col-xl-12">
                  <ProjectCard1 data={item} detailsBasePath="/freelancerpages/project-single" />
                </div>
              ))
          )}
        </div>

        {/* Pagination */}
        {!loading && !error && (
          <div className="row mt30">
            <div className="col-lg-12">
              <Pagination1 
                currentPage={currentPage}
                totalPages={totalPages}
                totalCount={totalCount}
                itemsPerPage={itemsPerPage}
                onPageChange={handlePageChange}
              />
            </div>
          </div>
        )}
      </div>
    </>
  );
}
