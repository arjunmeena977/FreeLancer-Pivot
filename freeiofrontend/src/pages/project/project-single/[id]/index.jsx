import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import Breadcumb10 from "@/components/breadcumb/Breadcumb10";
import Breadcumb11 from "@/components/breadcumb/Breadcumb11";

import ProjectDetail1 from "@/components/section/ProjectDetail1";
import TabSection1 from "@/components/section/TabSection1";

import MetaComponent from "@/components/common/MetaComponent";
import { getProjectById } from "@/services/freelancerApi";
import { project1 } from "@/data/product";

const metadata = {
  title: "Freeio - Freelance Marketplace | Project Single",
};

export default function ProjectPageSingle11() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProject = async () => {
      try {
        setLoading(true);
        setError(null);

        // First try the API
        try {
          const data = await getProjectById(id);
          setProject(data);
          return;
        } catch (apiErr) {
          // API failed — try local mock data as fallback
          const numericId = parseInt(id, 10);
          const localProject = project1.find((p) => p.id === numericId || p.id === id);
          if (localProject) {
            // Normalize local data shape to match what ProjectDetail1 expects
            setProject({
              ...localProject,
              description: localProject.brief,
              skills: localProject.skills || localProject.tags || [],
              budget_min: localProject.price?.min,
              budget_max: localProject.price?.max,
              project_type: localProject.projectType || "Fixed Price",
              created_at: localProject.createdAt,
            });
            return;
          }
          // No local fallback either
          throw apiErr;
        }
      } catch (err) {
        console.error("Error fetching project:", err);
        setError(err.message || "Failed to load project details");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProject();
    }
  }, [id]);

  if (loading) {
    return (
      <>
        <MetaComponent meta={metadata} />
        <div className="container">
          <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "400px" }}>
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <MetaComponent meta={metadata} />
        <div className="container">
          <div className="alert alert-danger mt-5" role="alert">
            <h4 className="alert-heading">Error Loading Project</h4>
            <p>{error}</p>
          </div>
        </div>
      </>
    );
  }

  if (!project) {
    return (
      <>
        <MetaComponent meta={metadata} />
        <div className="container">
          <div className="alert alert-warning mt-5" role="alert">
            <h4 className="alert-heading">Project Not Found</h4>
            <p>The project you're looking for doesn't exist or has been removed.</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <MetaComponent meta={{
        title: project.meta_title || project.title || metadata.title,
        description: project.meta_description || project.description || "",
        canonical: `${window.location.origin}/project-single/${project.slug || id}`,
        schemaJson: project.schema_json || null,
      }} />
      {/* <Header3 /> */}
      <TabSection1 />
      <Breadcumb10 path={["Home", "Projects", project.category || "All Projects"]} />
      <Breadcumb11 
        title={project.title}
        location={project.location || 'Remote'}
        postedDate={project.created_at 
          ? new Date(project.created_at).toLocaleDateString('en-US', { 
              month: 'long', 
              day: 'numeric', 
              year: 'numeric' 
            })
          : 'Recently Posted'}
        views={project.views || 0}
      />
      <ProjectDetail1 project={project} />
    </>
  );
}
