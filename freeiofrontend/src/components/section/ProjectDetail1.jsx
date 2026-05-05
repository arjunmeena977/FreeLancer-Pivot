import { projectProposal1 } from "@/data/product";
import ProjectProposalCard1 from "../card/ProjectProposalCard1";
import ServiceDetailExtra1 from "../element/ServiceDetailExtra1";
import { Sticky, StickyContainer } from "react-sticky";
import ProjectPriceWidget1 from "../element/ProjectPriceWidget1";
import ProjectContactWidget1 from "../element/ProjectContactWidget1";
import useScreen from "@/hook/useScreen";
import { useState, useEffect, useRef } from "react";
import { createBid, getProjectBids } from "@/services/freelancerApi";
import { useAuth } from "@/context/AuthContext";

export default function ProjectDetail1({ project }) {
  const isMatchedScreen = useScreen(1216);
  const [activeTab, setActiveTab] = useState("proposals");
  const [bids, setBids] = useState([]);
  const [loadingBids, setLoadingBids] = useState(true);
  const [bidForm, setBidForm] = useState({
    amount: "",
    delivery_time: "",
    cover_letter: "",
    proposal: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const submitBidRef = useRef(null);

  if (!project) {
    return null;
  }

  // Fetch bids for this project
  useEffect(() => {
    const fetchBids = async () => {
      try {
        setLoadingBids(true);
        const bidsData = await getProjectBids(project.project_id);
        console.log("Fetched bids data:", bidsData);
        
        // Handle both array response and wrapped response
        const bidsArray = Array.isArray(bidsData) ? bidsData : (bidsData?.data || []);
        console.log("Bids array:", bidsArray);
        
        setBids(bidsArray);
      } catch (error) {
        console.error("Error fetching bids:", error);
        console.error("Error details:", error.response?.data);
        setBids([]);
      } finally {
        setLoadingBids(false);
      }
    };

    if (project?.project_id) {
      fetchBids();
    }
  }, [project?.project_id]);

  // Scroll to submit bid section
  const scrollToSubmitBid = () => {
    setActiveTab("submit");
    setTimeout(() => {
      submitBidRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const { isAuthenticated, user } = useAuth();

  const handleBidFormChange = (e) => {
    const { name, value } = e.target;
    setBidForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmitBid = async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      setSubmitError("You must be logged in to submit a proposal.");
      return;
    }

    if (user?.user_type !== 'freelancer') {
      setSubmitError("Only freelancers can submit proposals. Please switch your account type or login as a freelancer.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(false);

    try {
      const bidData = {
        project_id: project.project_id,
        amount: parseFloat(bidForm.amount),
        delivery_time: parseInt(bidForm.delivery_time),
        cover_letter: bidForm.cover_letter,
        proposal: bidForm.proposal
      };

      await createBid(bidData);
      setSubmitSuccess(true);
      setBidForm({
        amount: "",
        delivery_time: "",
        cover_letter: "",
        proposal: ""
      });
      
      // Refresh bids data
      console.log("Refreshing bids after submission...");
      const bidsData = await getProjectBids(project.project_id);
      console.log("Refreshed bids:", bidsData);
      
      const bidsArray = Array.isArray(bidsData) ? bidsData : (bidsData?.data || []);
      setBids(bidsArray);
      
      // Switch to proposals tab after a delay
      setTimeout(() => {
        setActiveTab("proposals");
        setSubmitSuccess(false);
      }, 2000);
    } catch (error) {
      console.error("Error submitting bid:", error);
      if (error.response?.status === 401) {
        setSubmitError("Your session has expired or you are not logged in. Please login to submit a proposal.");
      } else {
        setSubmitError(error.response?.data?.error || error.message || "Failed to submit bid. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Map experience level to display text
  const experienceLevelMap = {
    'beginner': 'Entry Level',
    'intermediate': 'Intermediate',
    'expert': 'Expert'
  };

  // Map budget type to display text
  const projectTypeMap = {
    'hourly': 'Hourly',
    'fixed': 'Fixed Price'
  };

  return (
    <>
      <StickyContainer>
        <section className="pt30">
          <div className="container">
            <div className="row wrap">
              <div className="col-lg-8">
                <div className="column">
                  <div className="scrollbalance-inner">
                    <div className="row">
                      <div className="col-sm-6 col-xl-4">
                        <div className="iconbox-style1 contact-style d-flex align-items-start mb30">
                          <div className="icon flex-shrink-0">
                            <span className="flaticon-notification-1" />
                          </div>
                          <div className="details">
                            <h5 className="title">Category</h5>
                            <p className="mb-0 text">{project.category || 'General'}</p>
                          </div>
                        </div>
                      </div>
                      <div className="col-sm-6 col-xl-4">
                        <div className="iconbox-style1 contact-style d-flex align-items-start mb30">
                          <div className="icon flex-shrink-0">
                            <span className="flaticon-dollar" />
                          </div>
                          <div className="details">
                            <h5 className="title">Project type</h5>
                            <p className="mb-0 text">{projectTypeMap[project.budget_type] || 'Not Specified'}</p>
                          </div>
                        </div>
                      </div>
                      <div className="col-sm-6 col-xl-4">
                        <div className="iconbox-style1 contact-style d-flex align-items-start mb30">
                          <div className="icon flex-shrink-0">
                            <span className="flaticon-fifteen" />
                          </div>
                          <div className="details">
                            <h5 className="title">Project Duration</h5>
                            <p className="mb-0 text">{project.project_duration || 'Flexible'}</p>
                          </div>
                        </div>
                      </div>
                      <div className="col-sm-6 col-xl-4">
                        <div className="iconbox-style1 contact-style d-flex align-items-start mb30">
                          <div className="icon flex-shrink-0">
                            <span className="flaticon-like-1" />
                          </div>
                          <div className="details">
                            <h5 className="title">Experience Level</h5>
                            <p className="mb-0 text">{experienceLevelMap[project.experience_level] || 'Any Level'}</p>
                          </div>
                        </div>
                      </div>
                      <div className="col-sm-6 col-xl-4">
                        <div className="iconbox-style1 contact-style d-flex align-items-start mb30">
                          <div className="icon flex-shrink-0">
                            <span className="flaticon-calendar" />
                          </div>
                          <div className="details">
                            <h5 className="title">Deadline</h5>
                            <p className="mb-0 text">
                              {project.deadline 
                                ? new Date(project.deadline).toLocaleDateString('en-US', { 
                                    month: 'short', 
                                    day: 'numeric', 
                                    year: 'numeric' 
                                  })
                                : 'Not specified'}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="col-sm-6 col-xl-4">
                        <div className="iconbox-style1 contact-style d-flex align-items-start mb30">
                          <div className="icon flex-shrink-0">
                            <span className="flaticon-goal" />
                          </div>
                          <div className="details">
                            <h5 className="title">Total Bids</h5>
                            <p className="mb-0 text">{project.total_bids || 0}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="service-about">
                      <h4>Description</h4>
                      <div className="text mb30" style={{ whiteSpace: 'pre-wrap' }}>
                        {project.description || 'No description provided.'}
                      </div>
                      
                      {project.attachments && project.attachments.length > 0 && (
                        <>
                          <hr className="opacity-100 mb60 mt60" />
                          <h4 className="mb30">Attachments ({project.attachments.length})</h4>
                          <div className="row">
                            {project.attachments.map((attachment, index) => (
                              <div key={index} className="col-6 col-lg-3">
                                <div className="project-attach">
                                  <h6 className="title">{attachment.name || `Attachment ${index + 1}`}</h6>
                                  <p>{attachment.type || 'FILE'}</p>
                                  <span className="icon flaticon-page" />
                                </div>
                              </div>
                            ))}
                          </div>
                        </>
                      )}
                      
                      {project.skills_required && project.skills_required.length > 0 && (
                        <>
                          <hr className="opacity-100 mb60 mt30" />
                          <h4 className="mb30">Skills Required</h4>
                          <div className="mb60">
                            {project.skills_required.map((skill, i) => (
                              <a
                                key={i}
                                className="tag list-inline-item mb-2 mb-xl-0 mr10"
                              >
                                {skill}
                              </a>
                            ))}
                          </div>
                        </>
                      )}
                      
                      <hr className="opacity-100 mb60" />
                      
                      {/* Tabs Navigation */}
                      <ul className="nav nav-tabs mb30" role="tablist">
                        <li className="nav-item" role="presentation">
                          <button
                            className={`nav-link ${activeTab === "proposals" ? "active" : ""}`}
                            onClick={() => setActiveTab("proposals")}
                            type="button"
                          >
                            All Proposals ({bids.length})
                          </button>
                        </li>
                        <li className="nav-item" role="presentation">
                          <button
                            className={`nav-link ${activeTab === "submit" ? "active" : ""}`}
                            onClick={() => setActiveTab("submit")}
                            type="button"
                          >
                            Submit Your Bid
                          </button>
                        </li>
                      </ul>

                      {/* Tab Content */}
                      <div className="tab-content">
                        {/* Proposals Tab */}
                        {activeTab === "proposals" && (
                          <div className="tab-pane fade show active">
                            <div className="row">
                              {loadingBids ? (
                                <div className="col-12 text-center py-5">
                                  <div className="spinner-border text-primary" role="status">
                                    <span className="visually-hidden">Loading...</span>
                                  </div>
                                  <p className="mt-3 text-muted">Loading proposals...</p>
                                </div>
                              ) : bids.length === 0 ? (
                                <div className="col-12 text-center py-5">
                                  <i className="flaticon-file-1 text-muted" style={{ fontSize: '48px' }}></i>
                                  <p className="mt-3 text-muted">No proposals yet.</p>
                                </div>
                              ) : (
                                <>
                                  <div className="col-12 mb-3">
                                    <p className="text-muted">Total Proposals: {bids.length}</p>
                                  </div>
                                  {bids.map((bid) => {
                                    console.log("Rendering bid:", bid);
                                    return (
                                      <div key={bid.bid_id} className="col-md-6 col-lg-12">
                                        <ProjectProposalCard1 data={{
                                          id: bid.bid_id,
                                          name: bid.freelancer_name || 'Anonymous',
                                          img: bid.profile_picture || '/images/team/fl-1.png',
                                          skill: bid.freelancer_title || 'Freelancer',
                                          country: 'Location Not Specified',
                                          charge: `$${bid.amount}`,
                                          review: bid.review_count || 0,
                                          star: bid.rating || 0,
                                          desc: bid.proposal || bid.cover_letter || 'No proposal description provided',
                                          delivery_time: `${bid.delivery_time} days`
                                        }} />
                                      </div>
                                    );
                                  })}
                                </>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Submit Bid Tab */}
                        {activeTab === "submit" && (
                          <div ref={submitBidRef} className="tab-pane fade show active">
                            <div className="bsp_reveiw_wrt">
                              <h4 className="mb20">Submit Your Proposal</h4>
                              
                              {submitSuccess && (
                                <div className="alert alert-success" role="alert">
                                  <i className="fas fa-check-circle me-2"></i>
                                  Your bid has been submitted successfully! Redirecting...
                                </div>
                              )}

                              {submitError && (
                                <div className="alert alert-danger" role="alert">
                                  <i className="fas fa-exclamation-circle me-2"></i>
                                  {submitError}
                                </div>
                              )}

                              <form className="comments_form mt30 mb30-md" onSubmit={handleSubmitBid}>
                                <div className="row">
                                  <div className="col-md-6">
                                    <div className="mb20">
                                      <label className="fw500 ff-heading dark-color mb-2">
                                        Your {project.budget_type === 'hourly' ? 'hourly rate' : 'fixed price'} ($)
                                      </label>
                                      <input
                                        type="number"
                                        name="amount"
                                        className="form-control"
                                        placeholder="99.00"
                                        value={bidForm.amount}
                                        onChange={handleBidFormChange}
                                        required
                                        min="0"
                                        step="0.01"
                                      />
                                      <small className="text-muted">
                                        {project.budget_type === 'fixed' 
                                          ? `Project budget: $${project.fixed_budget || 0}`
                                          : `Budget range: $${project.budget_min || 0} - $${project.budget_max || 0}`
                                        }
                                      </small>
                                    </div>
                                  </div>
                                  <div className="col-md-6">
                                    <div className="mb20">
                                      <label className="fw500 ff-heading dark-color mb-2">
                                        Delivery Time (days)
                                      </label>
                                      <input
                                        type="number"
                                        name="delivery_time"
                                        className="form-control"
                                        placeholder="7"
                                        value={bidForm.delivery_time}
                                        onChange={handleBidFormChange}
                                        required
                                        min="1"
                                      />
                                      <small className="text-muted">How many days to complete this project?</small>
                                    </div>
                                  </div>
                                  <div className="col-md-12">
                                    <div className="mb20">
                                      <label className="fw500 fz16 ff-heading dark-color mb-2">
                                        Proposal / Work Plan
                                      </label>
                                      <textarea
                                        name="proposal"
                                        className="form-control pt15"
                                        rows={5}
                                        placeholder="Describe your approach and how you plan to complete this project..."
                                        value={bidForm.proposal}
                                        onChange={handleBidFormChange}
                                        required
                                      />
                                    </div>
                                  </div>
                                  <div className="col-md-12">
                                    <div className="mb-4">
                                      <label className="fw500 fz16 ff-heading dark-color mb-2">
                                        Cover Letter
                                      </label>
                                      <textarea
                                        name="cover_letter"
                                        className="form-control pt15"
                                        rows={6}
                                        placeholder="Write a compelling cover letter explaining why you're the best fit for this project..."
                                        value={bidForm.cover_letter}
                                        onChange={handleBidFormChange}
                                        required
                                      />
                                    </div>
                                  </div>
                                  <div className="col-md-12">
                                    <ServiceDetailExtra1 />
                                  </div>
                                  <div className="col-md-12">
                                    <div className="d-grid">
                                      <button 
                                        type="submit" 
                                        className="ud-btn btn-thm"
                                        disabled={isSubmitting}
                                      >
                                        {isSubmitting ? (
                                          <>
                                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                            Submitting...
                                          </>
                                        ) : (
                                          <>
                                            Submit Proposal
                                            <i className="fal fa-arrow-right-long ms-2" />
                                          </>
                                        )}
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </form>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-lg-4">
                <div className="column">
                  {isMatchedScreen ? (
                    <Sticky>
                      {({ style }) => (
                        <div className="scrollbalance-inner" style={style}>
                          <div className="blog-sidebar ms-lg-auto">
                            <ProjectPriceWidget1 project={project} onSubmitClick={scrollToSubmitBid} />
                            <ProjectContactWidget1 project={project} />
                          </div>
                        </div>
                      )}
                    </Sticky>
                  ) : (
                    <div className="scrollbalance-inner">
                      <div className="blog-sidebar ms-lg-auto">
                        <ProjectPriceWidget1 project={project} onSubmitClick={scrollToSubmitBid} />
                        <ProjectContactWidget1 project={project} />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </StickyContainer>
      
      {/* Custom Styles for Tabs */}
      <style>{`
        .nav-tabs {
          border-bottom: 2px solid #e9ecef;
          margin-bottom: 30px;
        }
        
        .nav-tabs .nav-link {
          border: none;
          border-bottom: 3px solid transparent;
          color: #6b7177;
          font-weight: 500;
          padding: 12px 24px;
          transition: all 0.3s ease;
          background: transparent;
        }
        
        .nav-tabs .nav-link:hover {
          color: #1d78d3;
          border-bottom-color: #1d78d3;
          background: transparent;
        }
        
        .nav-tabs .nav-link.active {
          color: #1d78d3;
          border-bottom-color: #1d78d3;
          background: transparent;
          font-weight: 600;
        }
        
        .tab-content {
          animation: fadeIn 0.3s ease-in;
        }
        
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </>
  );
}
