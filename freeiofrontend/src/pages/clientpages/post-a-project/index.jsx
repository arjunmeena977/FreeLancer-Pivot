import React, { useState, useRef } from "react";
import ClientDashboardLayout from "@/components/dashboard/ClientDashboardLayout";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";
import { API } from "@/Common/ServerAPI";
import { useFilePicker } from "@/hooks/useFilePicker";
import FilePickerDemoModal from "@/components/dashboard/element/FilePickerDemoModal";
import CloudStorageImportBar from "@/components/common/CloudStorageImportBar";

const metadata = { title: "Freeio - Post a Project" };

// Popular skills for quick selection
const popularSkills = [
  "JavaScript", "React", "Node.js", "Python", "PHP", "WordPress", "HTML/CSS",
  "Mobile App Development", "UI/UX Design", "Graphic Design", "SEO", "Content Writing",
  "Video Editing", "Data Entry", "Virtual Assistant", "Social Media Marketing"
];

const categories = [
  "Web Development", "Mobile Development", "Design & Creative", "Writing & Translation",
  "Marketing & Sales", "Admin & Customer Support", "IT & Networking", "Data Science & Analytics",
  "Engineering & Architecture", "Legal", "Finance & Accounting"
];

const subcategoriesMap = {
  "Web Development": [
    "Frontend Development",
    "Backend Development",
    "Full Stack Development",
    "WordPress/CMS Development",
    "E-commerce Development",
    "Web Application",
    "Other Web Development"
  ],
  "Mobile Development": [
    "iOS App Development",
    "Android App Development",
    "Cross-Platform Apps (React Native/Flutter)",
    "Mobile App UI/UX Design",
    "Other Mobile Development"
  ],
  "Design & Creative": [
    "UI/UX Design",
    "Graphic Design",
    "Logo & Brand Identity",
    "Illustration & Vector Art",
    "Video Editing & Animation",
    "3D Modeling & Rendering",
    "Other Design & Creative"
  ],
  "Writing & Translation": [
    "Content Writing & Blogging",
    "Copywriting",
    "Creative Writing",
    "Technical Writing",
    "Translation & Localization",
    "Proofreading & Editing",
    "Other Writing & Translation"
  ],
  "Marketing & Sales": [
    "Search Engine Optimization (SEO)",
    "Social Media Marketing (SMM)",
    "Search Engine Marketing (SEM/PPC)",
    "Email Marketing",
    "Content Marketing",
    "Lead Generation & Sales",
    "Other Marketing & Sales"
  ],
  "Admin & Customer Support": [
    "Virtual Assistant",
    "Data Entry",
    "Customer Support (Chat/Email/Phone)",
    "Technical Support",
    "Project Management",
    "Other Admin Support"
  ],
  "IT & Networking": [
    "Cloud Computing (AWS/GCP/Azure)",
    "System Administration",
    "Network Security & Cyber Security",
    "DevOps Engineering",
    "Database Administration",
    "Other IT & Networking"
  ],
  "Data Science & Analytics": [
    "Data Analysis & Visualization",
    "Machine Learning & AI",
    "Data Engineering",
    "Business Intelligence",
    "Quantitative Analysis",
    "Other Data Science"
  ],
  "Engineering & Architecture": [
    "CAD Design & Drafting",
    "3D Modeling & CAD",
    "Civil & Structural Engineering",
    "Mechanical Engineering",
    "Electrical Engineering",
    "Other Engineering"
  ],
  "Legal": [
    "Contract Law & Drafting",
    "Intellectual Property (IP)",
    "Corporate & Business Law",
    "Legal Research & Writing",
    "Other Legal Services"
  ],
  "Finance & Accounting": [
    "Bookkeeping",
    "Tax Preparation & Planning",
    "Financial Analysis & Modeling",
    "Accounting & Auditing",
    "Personal Finance & Wealth Management",
    "Other Finance & Accounting"
  ]
};

const projectDurations = [
  "Less than 1 week", "1-2 weeks", "2-4 weeks", "1-3 months", "3-6 months", "More than 6 months"
];

const expertiseLevels = [
  { value: "entry", label: "Entry Level", desc: "Basic knowledge, suitable for beginners" },
  { value: "intermediate", label: "Intermediate", desc: "Solid experience, proven track record" },
  { value: "expert", label: "Expert", desc: "Extensive experience, highly skilled" }
];

export default function PostProject() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const fileInputRef = useRef(null);
  const [showUploadMenu, setShowUploadMenu] = useState(false);
  const [uploadError, setUploadError] = useState(null);

  const handleFilesSelected = (files) => {
    if (!files) return;
    const fileList = Array.from(files);
    setProject(prev => ({
      ...prev,
      attachments: [...prev.attachments, ...fileList]
    }));
  };

  const handleRemoveAttachment = (indexToRemove) => {
    setProject(prev => ({
      ...prev,
      attachments: prev.attachments.filter((_, index) => index !== indexToRemove)
    }));
  };

  const {
    loading: pickerLoading,
    pickFromGoogleDrive,
    pickFromDropbox,
    showDemoModal,
    setShowDemoModal,
    demoType,
    handleSelectDemoFile,
  } = useFilePicker({
    onFilesSelected: (files) => {
      handleFilesSelected(files);
    },
    onError: (err) => {
      setUploadError(err);
      setTimeout(() => setUploadError(null), 5000);
    },
  });
  
  const [project, setProject] = useState({
    title: "",
    category: "",
    subcategory: "",
    description: "",
    skills: [],
    budgetType: "fixed", // fixed or hourly
    fixedBudget: "",
    minHourlyRate: "",
    maxHourlyRate: "",
    duration: "",
    deadline: "",
    experienceLevel: "intermediate",
    attachments: [],
    visibility: "public",
    featured: false,
    urgent: false,
    sealed: false,
    milestones: []
  });

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    const nextValue = type === 'checkbox' ? checked : type === 'file' ? Array.from(files || []) : value;
    
    if (name === 'category') {
      setProject({ 
        ...project, 
        category: nextValue,
        subcategory: "" // Reset subcategory when category changes
      });
    } else {
      setProject({ 
        ...project, 
        [name]: nextValue 
      });
    }
    
    // Clear error when user types
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const handleSkillToggle = (skill) => {
    setProject(prev => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter(s => s !== skill)
        : [...prev.skills, skill]
    }));
  };

  const handleSkillAdd = (e) => {
    if (e.key === 'Enter' && e.target.value.trim()) {
      e.preventDefault();
      const newSkill = e.target.value.trim();
      if (!project.skills.includes(newSkill)) {
        setProject(prev => ({
          ...prev,
          skills: [...prev.skills, newSkill]
        }));
      }
      e.target.value = '';
    }
  };

  const handleSkillRemove = (skill) => {
    setProject(prev => ({
      ...prev,
      skills: prev.skills.filter(s => s !== skill)
    }));
  };

  const handleBudgetTypeChange = (type) => {
    setProject(prev => ({
      ...prev,
      budgetType: type
    }));
  };

  const addMilestone = () => {
    setProject(prev => ({
      ...prev,
      milestones: [
        ...prev.milestones,
        { title: "", description: "", amount: "", dueDate: "" }
      ]
    }));
  };

  const updateMilestone = (index, field, value) => {
    setProject(prev => ({
      ...prev,
      milestones: prev.milestones.map((milestone, idx) =>
        idx === index ? { ...milestone, [field]: value } : milestone
      )
    }));
  };

  const removeMilestone = (index) => {
    setProject(prev => ({
      ...prev,
      milestones: prev.milestones.filter((_, idx) => idx !== index)
    }));
  };

  const milestoneTotal = project.milestones.reduce(
    (sum, milestone) => sum + (Number(milestone.amount) || 0),
    0
  );

  const validateStep = (currentStep) => {
    const newErrors = {};
    
    if (currentStep === 1) {
      if (!project.title.trim()) newErrors.title = "Project title is required";
      if (!project.category) newErrors.category = "Please select a category";
    }
    
    if (currentStep === 2) {
      if (!project.description.trim()) newErrors.description = "Project description is required";
      if (project.description.length < 50) newErrors.description = "Description should be at least 50 characters";
      if (project.skills.length === 0) newErrors.skills = "Please select at least one skill";
    }
    
    if (currentStep === 3) {
      if (project.budgetType === 'fixed') {
        if (!project.fixedBudget || Number(project.fixedBudget) <= 0) {
          newErrors.fixedBudget = "Please enter a fixed budget greater than 0";
        }
      }
      if (project.budgetType === 'hourly') {
        if (!project.minHourlyRate || Number(project.minHourlyRate) <= 0) {
          newErrors.minHourlyRate = "Please enter minimum hourly rate";
        }
        if (!project.maxHourlyRate || Number(project.maxHourlyRate) <= 0) {
          newErrors.maxHourlyRate = "Please enter maximum hourly rate";
        }
        if (
          project.minHourlyRate &&
          project.maxHourlyRate &&
          Number(project.minHourlyRate) > Number(project.maxHourlyRate)
        ) {
          newErrors.maxHourlyRate = "Maximum hourly rate must be greater than minimum";
        }
      }
      if (!project.duration) newErrors.duration = "Please select project duration";
      if (!project.deadline) newErrors.deadline = "Please select a deadline";

      if (project.milestones.length > 0) {
        const milestoneErrors = project.milestones.map((milestone) => {
          const entry = {};
          if (!milestone.title.trim()) entry.title = "Milestone title is required";
          if (!milestone.amount || Number(milestone.amount) <= 0) {
            entry.amount = "Amount must be greater than 0";
          }
          if (!milestone.dueDate) entry.dueDate = "Due date is required";
          return Object.keys(entry).length ? entry : null;
        });

        if (milestoneErrors.some(Boolean)) {
          newErrors.milestones = milestoneErrors;
        }
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep(step)) {
      setStep(s => Math.min(s + 1, 4));
    }
  };
  
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  const submitProject = async () => {
    if (!validateStep(3)) return;
    
    setLoading(true);
    try {
      const accessToken = localStorage.getItem("access_token");
      
      if (!accessToken) {
        alert("Please login to continue");
        window.location.href = "/login";
        return;
      }

      // 1. Upload files first if there are any attachments
      let fileUrls = [];
      if (project.attachments.length > 0) {
        const formData = new FormData();
        project.attachments.forEach((file) => {
          formData.append("attachments", file);
        });

        const uploadResponse = await fetch(`${API.BaseUrl}/client/projects/upload-attachments`, {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${accessToken}`
          },
          body: formData
        });

        const uploadData = await uploadResponse.json();
        if (!uploadResponse.ok) {
          throw new Error(uploadData.error || "Failed to upload attachments");
        }
        fileUrls = uploadData.data || [];
      }

      // 2. Prepare project data for API
      const projectData = {
        title: project.title,
        description: project.description,
        category: project.category,
        subcategory: project.subcategory || null,
        skills: project.skills,
        budgetType: project.budgetType,
        fixedBudget: project.budgetType === 'fixed' ? parseFloat(project.fixedBudget) : null,
        minHourlyRate: project.budgetType === 'hourly' ? parseFloat(project.minHourlyRate) : null,
        maxHourlyRate: project.budgetType === 'hourly' ? parseFloat(project.maxHourlyRate) : null,
        duration: project.duration,
        deadline: project.deadline || null,
        expertiseLevel: project.experienceLevel,
        featured: project.featured,
        urgent: project.urgent,
        sealed: project.sealed,
        attachments: fileUrls
      };

      const response = await fetch(`${API.BaseUrl}/client/projects`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${accessToken}`
        },
        body: JSON.stringify(projectData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || "Failed to create project");
      }

      const createdProject = data?.data || data?.project || data;
      const projectId = createdProject?.project_id || createdProject?.projectId || createdProject?.id;

      if (project.milestones.length > 0 && projectId) {
        await Promise.all(
          project.milestones.map(async (milestone, index) => {
            const milestoneResponse = await fetch(`${API.BaseUrl}/milestones/create`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${accessToken}`
              },
              body: JSON.stringify({
                projectId,
                title: milestone.title,
                description: milestone.description || null,
                amount: parseFloat(milestone.amount),
                dueDate: milestone.dueDate || null,
                order: index + 1
              })
            });

            const milestoneData = await milestoneResponse.json();
            if (!milestoneResponse.ok) {
              throw new Error(milestoneData.error || "Failed to create milestones");
            }
            return milestoneData;
          })
        );
      }

      // Success!
      alert("🎉 Project posted successfully!");
      window.location.href = "/my-projects";
      
    } catch (error) {
      console.error("Error submitting project:", error);
      alert(error.message || "Failed to post project. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const totalSteps = 4;
  const progress = (step / totalSteps) * 100;
  const errorMessages = Object.values(errors).flatMap((error) => {
    if (!error) return [];
    if (typeof error === "string") return [error];
    if (Array.isArray(error)) {
      return error
        .filter(Boolean)
        .flatMap((entry) => Object.values(entry || {}))
        .filter((message) => typeof message === "string");
    }
    if (typeof error === "object") {
      return Object.values(error).filter((message) => typeof message === "string");
    }
    return [];
  });

  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />

      <ClientDashboardLayout>
        <div className="dashboard__content hover-bgc-color">
          
          {/* PAGE HEADER */}
          <div className="row pb40">
            <div className="col-lg-12">
              <div className="dashboard_title_area">
                <h2>Post a Project</h2>
                <p className="text">Tell us what you need done and receive competitive quotes from freelancers</p>
              </div>
            </div>
          </div>

          {/* PROGRESS BAR */}
          <div className="row mb-4">
            <div className="col-lg-12">
              <div className="progress" style={{ height: '8px' }}>
                <div 
                  className="progress-bar bg-success" 
                  role="progressbar" 
                  style={{ width: `${progress}%` }}
                  aria-valuenow={progress} 
                  aria-valuemin="0" 
                  aria-valuemax="100"
                ></div>
              </div>
              <div className="d-flex justify-content-between mt-2">
                <small className={`text-${step >= 1 ? 'success fw-bold' : 'muted'}`}>
                  {step >= 1 && '✓ '}Basic Info
                </small>
                <small className={`text-${step >= 2 ? 'success fw-bold' : 'muted'}`}>
                  {step >= 2 && '✓ '}Description
                </small>
                <small className={`text-${step >= 3 ? 'success fw-bold' : 'muted'}`}>
                  {step >= 3 && '✓ '}Budget & Timeline
                </small>
                <small className={`text-${step >= 4 ? 'success fw-bold' : 'muted'}`}>
                  {step >= 4 && '✓ '}Review
                </small>
              </div>
            </div>
          </div>

          {/* STEP 1 - BASIC INFORMATION */}
          {step === 1 && (
            <div className="row">
              <div className="col-lg-12">
                <div className="card border-0 shadow-sm">
                  <div className="card-body p-4">
                    <h5 className="mb-3">
                      <i className="far fa-file-alt text-primary me-2"></i>
                      Basic Information
                    </h5>
                    
                    <div className="row g-4">
                      <div className="col-12">
                        <label className="form-label fw-semibold">
                          Project Title <span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          name="title"
                          className={`form-control ${errors.title ? 'is-invalid' : ''}`}
                          value={project.title}
                          onChange={handleChange}
                          placeholder="e.g., I need a professional logo design for my startup"
                          maxLength="100"
                        />
                        {errors.title && <div className="invalid-feedback">{errors.title}</div>}
                        <small className="text-muted">
                          {project.title.length}/100 characters
                        </small>
                      </div>

                      <div className="col-md-6">
                        <label className="form-label fw-semibold">
                          Category <span className="text-danger">*</span>
                        </label>
                        <select
                          name="category"
                          className={`form-select ${errors.category ? 'is-invalid' : ''}`}
                          value={project.category}
                          onChange={handleChange}
                        >
                          <option value="">Select a category</option>
                          {categories.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                          ))}
                        </select>
                        {errors.category && <div className="invalid-feedback">{errors.category}</div>}
                      </div>

                      <div className="col-md-6">
                        <label className="form-label fw-semibold">Subcategory (Optional)</label>
                        <select
                          name="subcategory"
                          className="form-select"
                          value={project.subcategory}
                          onChange={handleChange}
                          disabled={!project.category}
                        >
                          <option value="">
                            {project.category ? "Select a subcategory" : "Select a category first"}
                          </option>
                          {project.category && subcategoriesMap[project.category]?.map(sub => (
                            <option key={sub} value={sub}>{sub}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="text-end mt-4">
                      <button className="btn btn-primary px-4 py-2" onClick={nextStep}>
                        Continue
                        <i className="far fa-arrow-right ms-2"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2 - DESCRIPTION & SKILLS */}
          {step === 2 && (
            <div className="row">
              <div className="col-lg-12">
                <div className="card border-0 shadow-sm">
                  <div className="card-body p-4">
                    <h5 className="mb-3">
                      <i className="far fa-edit text-primary me-2"></i>
                      Project Description & Skills
                    </h5>

                    <div className="row g-4">
                      <div className="col-12">
                        <label className="form-label fw-semibold">
                          Describe your project <span className="text-danger">*</span>
                        </label>
                        <textarea
                          name="description"
                          className={`form-control ${errors.description ? 'is-invalid' : ''}`}
                          rows="8"
                          value={project.description}
                          onChange={handleChange}
                          placeholder="Describe what you need in detail. Include:&#10;• Project goals and objectives&#10;• Specific requirements and deliverables&#10;• Any preferences or constraints&#10;• Examples of similar work you like"
                        ></textarea>
                        {errors.description && <div className="invalid-feedback">{errors.description}</div>}
                        <small className="text-muted">
                          {project.description.length} characters (minimum 50)
                        </small>
                      </div>

                      <div className="col-12">
                        <label className="form-label fw-semibold">
                          Required Skills <span className="text-danger">*</span>
                        </label>
                        <p className="text-muted small mb-2">
                          Select skills that are required for your project. You can add custom skills by typing and pressing Enter.
                        </p>
                        
                        {/* Selected Skills */}
                        <div className="mb-3">
                          {project.skills.map((skill, index) => (
                            <span key={index} className="badge bg-primary me-2 mb-2 px-3 py-2">
                              {skill}
                              <i 
                                className="far fa-times ms-2 cursor-pointer" 
                                onClick={() => handleSkillRemove(skill)}
                                style={{ cursor: 'pointer' }}
                              ></i>
                            </span>
                          ))}
                          {project.skills.length === 0 && (
                            <small className="text-muted">No skills selected yet</small>
                          )}
                        </div>

                        {/* Custom Skill Input */}
                        <input
                          type="text"
                          className="form-control mb-3"
                          placeholder="Type a skill and press Enter to add"
                          onKeyPress={handleSkillAdd}
                        />

                        {/* Popular Skills */}
                        <div className="border rounded p-3 bg-light">
                          <small className="text-muted d-block mb-2">
                            <i className="far fa-star me-1"></i>
                            Popular skills:
                          </small>
                          <div className="d-flex flex-wrap gap-2">
                            {popularSkills.map(skill => (
                              <button
                                key={skill}
                                type="button"
                                className={`btn btn-sm ${
                                  project.skills.includes(skill) 
                                    ? 'btn-primary' 
                                    : 'btn-outline-secondary'
                                }`}
                                onClick={() => handleSkillToggle(skill)}
                              >
                                {project.skills.includes(skill) && <i className="far fa-check me-1"></i>}
                                {skill}
                              </button>
                            ))}
                          </div>
                        </div>
                        {errors.skills && <div className="text-danger small mt-2">{errors.skills}</div>}
                      </div>
                    </div>

                    <div className="d-flex justify-content-between mt-4">
                      <button className="btn btn-outline-secondary px-4 py-2" onClick={prevStep}>
                        <i className="far fa-arrow-left me-2"></i>
                        Back
                      </button>
                      <button className="btn btn-primary px-4 py-2" onClick={nextStep}>
                        Continue
                        <i className="far fa-arrow-right ms-2"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3 — BUDGET & TIMELINE */}
          {step === 3 && (
            <div className="row">
              <div className="col-lg-12">
                <div className="card border-0 shadow-sm">
                  <div className="card-body p-4">
                    <h5 className="mb-3">
                      <i className="far fa-money-bill-wave text-primary me-2"></i>
                      Budget & Timeline
                    </h5>

                    <div className="row g-4">
                      {/* Budget Type Selection */}
                      <div className="col-12">
                        <label className="form-label fw-semibold">
                          How do you want to pay? <span className="text-danger">*</span>
                        </label>
                        <div className="row g-3">
                          <div className="col-md-6">
                            <div 
                              className={`border rounded p-4 ${
                                project.budgetType === 'fixed' ? 'border-primary bg-light' : ''
                              }`}
                              onClick={() => handleBudgetTypeChange('fixed')}
                              style={{ cursor: 'pointer' }}
                            >
                              <div className="form-check">
                                <input
                                  className="form-check-input"
                                  type="radio"
                                  name="budgetTypeRadio"
                                  id="budgetFixed"
                                  checked={project.budgetType === 'fixed'}
                                  onChange={() => handleBudgetTypeChange('fixed')}
                                />
                                <label className="form-check-label" htmlFor="budgetFixed">
                                  <h6 className="mb-2">Fixed Price</h6>
                                  <p className="text-muted small mb-0">
                                    Pay a fixed price for your project. Best when scope is well-defined.
                                  </p>
                                </label>
                              </div>
                            </div>
                          </div>
                          <div className="col-md-6">
                            <div 
                              className={`border rounded p-4 ${
                                project.budgetType === 'hourly' ? 'border-primary bg-light' : ''
                              }`}
                              onClick={() => handleBudgetTypeChange('hourly')}
                              style={{ cursor: 'pointer' }}
                            >
                              <div className="form-check">
                                <input
                                  className="form-check-input"
                                  type="radio"
                                  name="budgetTypeRadio"
                                  id="budgetHourly"
                                  checked={project.budgetType === 'hourly'}
                                  onChange={() => handleBudgetTypeChange('hourly')}
                                />
                                <label className="form-check-label" htmlFor="budgetHourly">
                                  <h6 className="mb-2">Hourly Rate</h6>
                                  <p className="text-muted small mb-0">
                                    Pay by the hour. Best for ongoing or evolving projects.
                                  </p>
                                </label>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Budget Amount */}
                      {project.budgetType === 'fixed' ? (
                        <div className="col-md-6">
                          <label className="form-label fw-semibold">
                            Fixed Budget ($ USD) <span className="text-danger">*</span>
                          </label>
                          <input
                            type="number"
                            name="fixedBudget"
                            className={`form-control ${errors.fixedBudget ? 'is-invalid' : ''}`}
                            value={project.fixedBudget}
                            onChange={handleChange}
                            placeholder="e.g. 500"
                            min="0"
                          />
                          {errors.fixedBudget && <div className="text-danger small mt-1">{errors.fixedBudget}</div>}
                        </div>
                      ) : (
                        <>
                          <div className="col-md-6">
                            <label className="form-label fw-semibold">
                              Minimum Hourly Rate ($/hr) <span className="text-danger">*</span>
                            </label>
                            <input
                              type="number"
                              name="minHourlyRate"
                              className={`form-control ${errors.minHourlyRate ? 'is-invalid' : ''}`}
                              value={project.minHourlyRate}
                              onChange={handleChange}
                              placeholder="e.g. 15"
                              min="0"
                            />
                            {errors.minHourlyRate && <div className="text-danger small mt-1">{errors.minHourlyRate}</div>}
                          </div>
                          <div className="col-md-6">
                            <label className="form-label fw-semibold">
                              Maximum Hourly Rate ($/hr) <span className="text-danger">*</span>
                            </label>
                            <input
                              type="number"
                              name="maxHourlyRate"
                              className={`form-control ${errors.maxHourlyRate ? 'is-invalid' : ''}`}
                              value={project.maxHourlyRate}
                              onChange={handleChange}
                              placeholder="e.g. 50"
                              min="0"
                            />
                            {errors.maxHourlyRate && <div className="text-danger small mt-1">{errors.maxHourlyRate}</div>}
                          </div>
                        </>
                      )}

                      {/* Project Duration */}
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">
                          Expected Duration <span className="text-danger">*</span>
                        </label>
                        <select
                          name="duration"
                          className={`form-select ${errors.duration ? 'is-invalid' : ''}`}
                          value={project.duration}
                          onChange={handleChange}
                        >
                          <option value="">Select duration</option>
                          {projectDurations.map(duration => (
                            <option key={duration} value={duration}>{duration}</option>
                          ))}
                        </select>
                        {errors.duration && <div className="invalid-feedback">{errors.duration}</div>}
                      </div>

                      {/* Deadline */}
                      <div className="col-md-6">
                        <label className="form-label fw-semibold">
                          Project Deadline <span className="text-danger">*</span>
                        </label>
                        <input
                          type="date"
                          name="deadline"
                          className={`form-control ${errors.deadline ? 'is-invalid' : ''}`}
                          value={project.deadline}
                          onChange={handleChange}
                          min={new Date().toISOString().split('T')[0]}
                        />
                        {errors.deadline && <div className="invalid-feedback">{errors.deadline}</div>}
                      </div>

                      {/* Milestones */}
                      <div className="col-12">
                        <div className="border rounded p-4 bg-light">
                          <div className="d-flex justify-content-between align-items-center mb-3">
                            <div>
                              <h6 className="mb-1">Milestones (Optional)</h6>
                              <small className="text-muted">
                                Break the project into phases with amounts and due dates.
                              </small>
                            </div>
                            <button
                              type="button"
                              className="btn btn-outline-primary btn-sm"
                              onClick={addMilestone}
                            >
                              <i className="far fa-plus me-1"></i>
                              Add Milestone
                            </button>
                          </div>

                          {project.milestones.length === 0 ? (
                            <div className="text-muted small">No milestones added yet.</div>
                          ) : (
                            <div className="d-flex flex-column gap-3">
                              {project.milestones.map((milestone, index) => (
                                <div key={index} className="border rounded p-3 bg-white">
                                  <div className="d-flex justify-content-between align-items-center mb-3">
                                    <strong>Milestone {index + 1}</strong>
                                    <button
                                      type="button"
                                      className="btn btn-outline-danger btn-sm"
                                      onClick={() => removeMilestone(index)}
                                    >
                                      Remove
                                    </button>
                                  </div>
                                  <div className="row g-3">
                                    <div className="col-md-6">
                                      <label className="form-label fw-semibold">
                                        Title <span className="text-danger">*</span>
                                      </label>
                                      <input
                                        type="text"
                                        className={`form-control ${errors.milestones?.[index]?.title ? 'is-invalid' : ''}`}
                                        value={milestone.title}
                                        onChange={(e) => updateMilestone(index, 'title', e.target.value)}
                                        placeholder="e.g., Discovery & wireframes"
                                      />
                                      {errors.milestones?.[index]?.title && (
                                        <div className="invalid-feedback">{errors.milestones[index].title}</div>
                                      )}
                                    </div>
                                    <div className="col-md-3">
                                      <label className="form-label fw-semibold">
                                        Amount <span className="text-danger">*</span>
                                      </label>
                                      <input
                                        type="number"
                                        className={`form-control ${errors.milestones?.[index]?.amount ? 'is-invalid' : ''}`}
                                        value={milestone.amount}
                                        onChange={(e) => updateMilestone(index, 'amount', e.target.value)}
                                        placeholder="$ Enter amount"
                                        min="0"
                                        step="0.01"
                                      />
                                      {errors.milestones?.[index]?.amount && (
                                        <div className="text-danger small mt-1">
                                          {errors.milestones[index].amount}
                                        </div>
                                      )}
                                    </div>
                                    <div className="col-md-3">
                                      <label className="form-label fw-semibold">
                                        Due Date <span className="text-danger">*</span>
                                      </label>
                                      <input
                                        type="date"
                                        className={`form-control ${errors.milestones?.[index]?.dueDate ? 'is-invalid' : ''}`}
                                        value={milestone.dueDate}
                                        onChange={(e) => updateMilestone(index, 'dueDate', e.target.value)}
                                        min={new Date().toISOString().split('T')[0]}
                                      />
                                      {errors.milestones?.[index]?.dueDate && (
                                        <div className="invalid-feedback">{errors.milestones[index].dueDate}</div>
                                      )}
                                    </div>
                                    <div className="col-12">
                                      <label className="form-label fw-semibold">Description (Optional)</label>
                                      <textarea
                                        className="form-control"
                                        rows="3"
                                        value={milestone.description}
                                        onChange={(e) => updateMilestone(index, 'description', e.target.value)}
                                        placeholder="Describe deliverables or success criteria"
                                      ></textarea>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          {project.milestones.length > 0 && (
                            <div className="mt-3 d-flex flex-wrap gap-3">
                              <span className="small text-muted">
                                Total milestone amount: <strong>${milestoneTotal.toFixed(2)}</strong>
                              </span>
                              {project.budgetType === 'fixed' && project.fixedBudget && (
                                <span
                                  className={`small ${
                                    Number(project.fixedBudget) === milestoneTotal
                                      ? 'text-success'
                                      : 'text-warning'
                                  }`}
                                >
                                  Fixed budget: ${Number(project.fixedBudget).toFixed(2)}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Expertise Level */}
                      <div className="col-12">
                        <label className="form-label fw-semibold">
                          Expertise Level Required <span className="text-danger">*</span>
                        </label>
                        <div className="row g-3">
                          {expertiseLevels.map(level => (
                            <div className="col-md-4" key={level.value}>
                              <div 
                                className={`border rounded p-3 cursor-pointer ${
                                  project.expertiseLevel === level.value ? 'border-primary bg-light' : ''
                                }`}
                                onClick={() => setProject({ ...project, expertiseLevel: level.value })}
                                style={{ cursor: 'pointer' }}
                              >
                                <div className="form-check">
                                  <input
                                    className="form-check-input"
                                    type="radio"
                                    name="expertiseLevel"
                                    checked={project.expertiseLevel === level.value}
                                    onChange={() => {}}
                                  />
                                  <label className="form-check-label">
                                    <strong>{level.label}</strong>
                                    <p className="text-muted small mb-0 mt-1">{level.description}</p>
                                  </label>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                        {errors.expertiseLevel && <div className="text-danger small mt-2">{errors.expertiseLevel}</div>}
                      </div>

                      {/* Attachments */}
                      <div className="col-12">
                        <label className="form-label fw-semibold">Attachments (Optional)</label>
                        
                        {/* Selected Files List */}
                        {project.attachments.length > 0 && (
                          <div className="d-flex flex-wrap gap-2 mb-3">
                            {project.attachments.map((file, index) => (
                              <span
                                key={`${file.name}-${index}`}
                                className="badge bg-light text-dark d-inline-flex align-items-center"
                                style={{ border: "1px solid #dbe3ea", gap: 6, padding: "8px 12px" }}
                              >
                                <i className="fal fa-file" />
                                <span>{file.name}</span>
                                <button
                                  type="button"
                                  className="btn btn-link p-0 text-danger"
                                  onClick={() => handleRemoveAttachment(index)}
                                  aria-label="Remove file"
                                  style={{ border: "none", background: "none" }}
                                >
                                  <i className="fal fa-times" />
                                </button>
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="border rounded p-4 text-center bg-light position-relative">
                          <i className="far fa-cloud-upload-alt fa-3x text-muted mb-3"></i>
                          
                          {/* Three-way trigger button */}
                          <div className="d-flex justify-content-center align-items-center position-relative mb-2">
                            <button
                              type="button"
                              className="btn btn-primary px-4 py-2 rounded-pill d-flex align-items-center"
                              style={{ gap: 8 }}
                              onClick={() => setShowUploadMenu(!showUploadMenu)}
                              disabled={pickerLoading}
                            >
                              {pickerLoading ? (
                                <span className="spinner-border spinner-border-sm" style={{ width: 16, height: 16 }} />
                              ) : (
                                <i className="fal fa-paperclip" />
                              )}
                              <span>Select File Source</span>
                              <i className="fal fa-angle-down" />
                            </button>

                            {/* Dropdown menu */}
                            {showUploadMenu && (
                              <>
                                <div
                                  style={{
                                    position: "fixed",
                                    top: 0,
                                    left: 0,
                                    right: 0,
                                    bottom: 0,
                                    zIndex: 9,
                                  }}
                                  onClick={() => setShowUploadMenu(false)}
                                />
                                <div
                                  style={{
                                    position: "absolute",
                                    top: "100%",
                                    marginTop: 8,
                                    width: 220,
                                    background: "#ffffff",
                                    border: "1px solid rgba(226, 232, 240, 0.8)",
                                    borderRadius: "12px",
                                    boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)",
                                    padding: "8px 0",
                                    zIndex: 10,
                                  }}
                                >
                                  <button
                                    type="button"
                                    className="dropdown-item d-flex align-items-center py-2 px-3 text-start"
                                    style={{ border: "none", background: "none", width: "100%", gap: 10, cursor: "pointer" }}
                                    onClick={() => {
                                      setShowUploadMenu(false);
                                      fileInputRef.current?.click();
                                    }}
                                  >
                                    <i className="fal fa-laptop text-secondary" style={{ fontSize: 16, width: 20 }} />
                                    <span className="fz14 text-dark">Local Computer</span>
                                  </button>
                                  <button
                                    type="button"
                                    className="dropdown-item d-flex align-items-center py-2 px-3 text-start"
                                    style={{ border: "none", background: "none", width: "100%", gap: 10, cursor: "pointer" }}
                                    onClick={() => {
                                      setShowUploadMenu(false);
                                      pickFromGoogleDrive();
                                    }}
                                  >
                                    <i className="fab fa-google-drive" style={{ fontSize: 16, width: 20, color: "#34a853" }} />
                                    <span className="fz14 text-dark">Google Drive</span>
                                  </button>
                                  <button
                                    type="button"
                                    className="dropdown-item d-flex align-items-center py-2 px-3 text-start"
                                    style={{ border: "none", background: "none", width: "100%", gap: 10, cursor: "pointer" }}
                                    onClick={() => {
                                      setShowUploadMenu(false);
                                      pickFromDropbox();
                                    }}
                                  >
                                    <i className="fab fa-dropbox" style={{ fontSize: 16, width: 20, color: "#0061ff" }} />
                                    <span className="fz14 text-dark">Dropbox</span>
                                  </button>
                                </div>
                              </>
                            )}
                          </div>

                          <input
                            ref={fileInputRef}
                            type="file"
                            className="form-control d-none"
                            multiple
                            onChange={(e) => {
                              handleFilesSelected(e.target.files);
                              e.target.value = "";
                            }}
                            name="attachments_input"
                          />

                          {/* Cloud Storage Import Bar (Google Drive, Dropbox, OneDrive) */}
                          <div className="mt-3 text-start">
                            <CloudStorageImportBar onFilesSelected={handleFilesSelected} />
                          </div>
                          
                          {uploadError && (
                            <div className="text-danger small mt-2">
                              <i className="fal fa-exclamation-circle me-1" /> {uploadError}
                            </div>
                          )}
                          {pickerLoading && (
                            <div className="text-primary small mt-2 d-flex align-items-center justify-content-center" style={{ gap: 8 }}>
                              <span className="spinner-border spinner-border-sm" role="status" style={{ width: 12, height: 12 }} />
                              <span>Downloading file...</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="d-flex justify-content-between mt-4">
                      <button className="btn btn-outline-secondary px-4 py-2" onClick={prevStep}>
                        <i className="far fa-arrow-left me-2"></i>
                        Back
                      </button>
                      <button className="btn btn-primary px-4 py-2" onClick={nextStep}>
                        Review Project
                        <i className="far fa-arrow-right ms-2"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4 — REVIEW & SUBMIT */}
          {step === 4 && (
            <div className="row">
              <div className="col-lg-12">
                <div className="card border-0 shadow-sm">
                  <div className="card-body p-4">
                    <h5 className="mb-3">
                      <i className="far fa-check-circle text-success me-2"></i>
                      Review Your Project
                    </h5>

                    {/* Project Summary */}
                    <div className="border rounded p-4 mb-4 bg-light">
                      <h5 className="mb-3">{project.title}</h5>
                      
                      <div className="row g-3 mb-3">
                        <div className="col-md-6">
                          <small className="text-muted d-block">Category</small>
                          <strong>{project.category}</strong>
                          {project.subcategory && <span className="text-muted"> → {project.subcategory}</span>}
                        </div>
                        <div className="col-md-6">
                          <small className="text-muted d-block">Budget</small>
                          <strong>
                            {project.budgetType === 'fixed' 
                              ? `$${project.fixedBudget} (Fixed)` 
                              : `$${project.minHourlyRate}-$${project.maxHourlyRate}/hr`}
                          </strong>
                        </div>
                        <div className="col-md-6">
                          <small className="text-muted d-block">Duration</small>
                          <strong>{project.duration}</strong>
                        </div>
                        <div className="col-md-6">
                          <small className="text-muted d-block">Deadline</small>
                          <strong>{new Date(project.deadline).toLocaleDateString()}</strong>
                        </div>
                        <div className="col-md-6">
                          <small className="text-muted d-block">Expertise Level</small>
                          <strong className="text-capitalize">{project.expertiseLevel}</strong>
                        </div>
                      </div>

                      <div className="mb-3">
                        <small className="text-muted d-block mb-2">Description</small>
                        <p className="mb-0">{project.description}</p>
                      </div>

                      <div>
                        <small className="text-muted d-block mb-2">Skills Required</small>
                        <div>
                          {project.skills.map((skill, index) => (
                            <span key={index} className="badge bg-primary me-2 mb-2 px-3 py-2">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      {project.milestones.length > 0 && (
                        <div className="mt-4">
                          <small className="text-muted d-block mb-2">Milestones</small>
                          <div className="row g-3">
                            {project.milestones.map((milestone, index) => (
                              <div className="col-md-6" key={index}>
                                <div className="border rounded p-3 bg-white">
                                  <strong>{milestone.title}</strong>
                                  <div className="small text-muted mt-1">
                                    Amount: ${milestone.amount}
                                  </div>
                                  <div className="small text-muted">
                                    Due: {new Date(milestone.dueDate).toLocaleDateString()}
                                  </div>
                                  {milestone.description && (
                                    <p className="small mb-0 mt-2">{milestone.description}</p>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Project Upgrades */}
                    <div className="card border mb-4">
                      <div className="card-header bg-white">
                        <h6 className="mb-0">
                          <i className="far fa-star text-warning me-2"></i>
                          Project Upgrades (Optional)
                        </h6>
                      </div>
                      <div className="card-body">
                        <div className="form-check mb-3">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            name="featured"
                            checked={project.featured}
                            onChange={handleChange}
                          />
                          <label className="form-check-label">
                            <strong>Featured Project</strong>
                            <small className="text-muted d-block">
                              Make your project stand out and get 3x more proposals
                            </small>
                          </label>
                        </div>
                        <div className="form-check mb-3">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            name="urgent"
                            checked={project.urgent}
                            onChange={handleChange}
                          />
                          <label className="form-check-label">
                            <strong>Urgent Project</strong>
                            <small className="text-muted d-block">
                              Highlight as urgent to get faster responses
                            </small>
                          </label>
                        </div>
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            name="sealed"
                            checked={project.sealed}
                            onChange={handleChange}
                          />
                          <label className="form-check-label">
                            <strong>Sealed Bidding</strong>
                            <small className="text-muted d-block">
                              Keep proposals private so freelancers can't see each other's bids
                            </small>
                          </label>
                        </div>
                      </div>
                    </div>

                    {/* Error Display */}
                    {errorMessages.length > 0 && (
                      <div className="alert alert-danger">
                        <strong>Please fix the following errors:</strong>
                        <ul className="mb-0 mt-2">
                          {errorMessages.map((error, index) => (
                            <li key={index}>{error}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="d-flex justify-content-between mt-4">
                      <button className="btn btn-outline-secondary px-4 py-2" onClick={prevStep}>
                        <i className="far fa-arrow-left me-2"></i>
                        Back
                      </button>
                      <button 
                        className="btn btn-success px-4 py-2" 
                        onClick={submitProject}
                        disabled={loading}
                      >
                        {loading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2"></span>
                            Posting...
                          </>
                        ) : (
                          <>
                            <i className="far fa-check me-2"></i>
                            Post Project
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </ClientDashboardLayout>

      <FilePickerDemoModal
        isOpen={showDemoModal}
        onClose={() => setShowDemoModal(false)}
        type={demoType}
        onSelect={handleSelectDemoFile}
      />
    </>
  );
}
