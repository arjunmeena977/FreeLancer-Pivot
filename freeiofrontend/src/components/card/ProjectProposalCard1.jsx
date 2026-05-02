export default function ProjectProposalCard1({ data }) {
  return (
    <>
      <div className="freelancer-style1 bdr1 hover-box-shadow row ms-0 align-items-start">
        <div className="col-xl-10 px-0">
          <div className="d-lg-flex">
            <div className="thumb w90 position-relative rounded-circle mb15-md">
              <img
                className="rounded-circle mx-auto"
                src={data.img || '/images/team/fl-1.png'}
                alt={data.name || 'Freelancer'}
              />
              <span className="online" />
            </div>
            <div className="details ml20 ml0-md mb15-md">
              <h5 className="title mb-1">{data.name || 'Anonymous'}</h5>
              <div className="review mb20">
                <p className="mb-0 fz14 list-inline-item mb5-sm pe-1">
                  <i className="fas fa-star fz10 review-color pr10" />{" "}
                  <span className="dark-color">{data.star || data.rating || 0}</span> (
                  {data.review || data.reviews || 0} reviews)
                </p>
                <p className="mb-0 fz14 list-inline-item mb5-sm pe-1">
                  <i className="flaticon-30-days fz16 vam text-thm2 me-1 bdrl1 bdrn-md pl15 pl0-md bdrn-xs" />{" "}
                  {data.delivery_time || '2 hours ago'}
                </p>
                <p className="mb-0 fz14 list-inline-item mb5-sm">
                  <i className="flaticon-contract fz16 vam text-thm2 me-1 bdrl1 bdrn-md pl15 pl0-md bdrn-xs" />{" "}
                  {data.skill || 'Freelancer'}
                </p>
              </div>
              <p className="text mb-0">{data.desc || data.brief || 'No description provided'}</p>
            </div>
          </div>
        </div>
        <div className="col-xl-2 px-0">
          <div className="text-lg-center text-xl-end mt-0 mt-lg-2 mt-xl-0">
            <h4>
              {data.charge || (data.price ? `$${data.price.min} - $${data.price.max}` : '$0')}
            </h4>
            <p className="text mb-0">in {data.delivery_time || data.hours || '0 hours'}</p>
          </div>
        </div>
      </div>
    </>
  );
}
