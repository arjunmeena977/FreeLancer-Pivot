import { Link } from "react-router-dom";

export default function ProjectCard4({ data }) {
  return (
    <>
      <div className="freelancer-style1 bdrs12 bdr1 hover-box-shadow">
        <div className="d-flex align-items-center">
          <div className="thumb w60 position-relative rounded-circle mr15">
            <img
              className="rounded-circle mx-auto"
              src={data.img}
              alt="rounded-circle"
            />
            <span className="online-badge2"></span>
          </div>
          <div>
            <span className="mb-0 fz14 dark-color list-inline-item mb5-sm">
              <i className="flaticon-place fz12 me-1"></i> {data.location}
            </span>
            <span className="mb-0 fz14 dark-color list-inline-item mb5-sm">
              <i className="flaticon-30-days fz12 me-1"></i> 2 hours ago
            </span>
            <span className="mb-0 fz14 dark-color list-inline-item mb5-sm">
              <i className="flaticon-contract fz12 me-1"></i> 1 Received
            </span>
          </div>
        </div>
        <div className="details mt-4">
          <h5 className="title mb-3">{data.title}</h5>
          <p className="text mt10 line-clamp2">
            {data.brief
              ? data.brief
              : "Many desktop publishing packages and web page editors now use Lorem Ipsum  as their default model text."}{" "}
          </p>
          <div className="skill-tags d-flex flex-nowrap align-items-center mb20" style={{ overflowX: 'auto' }}>
            {data.tags.map((item, i) => (
              <span key={i} className={`tag ${i === 1 ? "mx10" : ""}`} style={{ whiteSpace: 'nowrap' }}>
                {item}
              </span>
            ))}
          </div>
          <h4>
            <small className="text fz14 me-3">Hourly Rate</small> $
            {data.price.min} - ${data.price.max}
          </h4>
          <div className="d-grid mt15">
            <Link
              to={`/project-single/${data.id}`}
              className="ud-btn btn-thm-border bdrs12 default-box-shadow1 btn-sm"
            >
              Send Proposal
              <i className="fal fa-arrow-right-long" />
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
