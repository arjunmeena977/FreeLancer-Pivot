import React from "react";
import { Link } from "react-router-dom";
import MetaComponent from "@/components/common/MetaComponent";
import Breadcumb3 from "@/components/breadcumb/Breadcumb3";
import Breadcumb9 from "@/components/breadcumb/Breadcumb9";
import TabSection1 from "@/components/section/TabSection1";

const metadata = {
  title: "Freeio - Browse Jobs by Language",
};

const languages = [
  { name: "English", count: "12,450" },
  { name: "Spanish", count: "3,200" },
  { name: "French", count: "2,840" },
  { name: "German", count: "2,100" },
  { name: "Hindi", count: "1,950" },
  { name: "Arabic", count: "1,500" },
  { name: "Portuguese", count: "1,200" },
  { name: "Italian", count: "980" },
  { name: "Russian", count: "850" },
  { name: "Chinese", count: "740" },
  { name: "Japanese", count: "620" },
  { name: "Korean", count: "450" },
  { name: "Turkish", count: "410" },
  { name: "Dutch", count: "380" },
  { name: "Polish", count: "320" },
];

export default function ProjectLanguagesPage() {
  return (
    <>
      <MetaComponent meta={metadata} />
      <TabSection1 />
      <Breadcumb3 path={["Home", "Jobs", "Languages"]} />
      
      <section className="pt-0 pb90">
        <div className="container">
          <div className="row">
            <div className="col-12 mt-5 mb-4">
              <h2 className="title">Browse Jobs by Language</h2>
              <p className="text">Find freelance projects tailored to the languages you speak.</p>
            </div>
          </div>
          
          <div className="row g-4">
            {languages.map((lang, index) => (
              <div key={index} className="col-sm-6 col-md-4 col-lg-3">
                <Link to={`/project-1?language=${lang.name.toLowerCase()}`} className="text-decoration-none">
                  <div className="card p-4 h-100 border-0 shadow-sm rounded-3 text-center hover-shadow transition">
                    <h5 className="mb-2 text-dark">{lang.name}</h5>
                    <p className="mb-0 text-muted">{lang.count} jobs</p>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Add custom CSS for hover effect */}
      <style jsx>{`
        .hover-shadow {
          transition: all 0.3s ease;
        }
        .hover-shadow:hover {
          box-shadow: 0 10px 20px rgba(0,0,0,0.08) !important;
          transform: translateY(-5px);
        }
      `}</style>
    </>
  );
}
