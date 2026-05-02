import { Link, useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { getInvoiceById } from "@/services/milestoneService";

export default function Invoice() {
  const [searchParams] = useSearchParams();
  const invoiceId = searchParams.get("id");
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(!!invoiceId);

  useEffect(() => {
    if (invoiceId) {
      const role = searchParams.get("role") || "client";
      getInvoiceById(invoiceId, role)
        .then((inv) => setInvoice(inv))
        .finally(() => setLoading(false));
    }
  }, [invoiceId, searchParams]);

  const printHandler = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const formatDate = (d) => (d ? new Date(d).toLocaleDateString() : "—");
  const formatCurrency = (v) => `$${Number(v || 0).toFixed(2)}`;

  // Use fetched data or defaults
  const inv = invoice || {};

  return (
    <>
      <section className="our-invoice bgc-thm4">
        <div className="container wow fadeInUp" data-wow-delay="300ms">
          <div className="row mb30">
            <div className="col-lg-12">
              <div className="float-end">
                <a
                  onClick={printHandler}
                  className="ud-btn btn-thm invoice_down_print"
                >
                  Print this invoice
                  <i className="fal fa-arrow-right-long" />
                </a>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : (
            <div className="row">
              <div className="col-lg-12">
                <div className="invoice_table">
                  <div className="wrapper">
                    <div className="row mb20 align-items-center">
                      <div className="col-lg-7">
                        <Link to="/" className="main_logo mb30-md">
                          <img src="/images/freelancepivot-logo.png" alt="logo" />
                        </Link>
                      </div>
                      <div className="col-lg-5">
                        <div className="invoice_deails">
                          <h3 className="float-start dark-color">Invoice #</h3>
                          <h5 className="float-end">{inv.invoiceNumber || "—"}</h5>
                        </div>
                      </div>
                    </div>
                    <div className="row mt55">
                      <div className="col-sm-6 col-lg-7">
                        <div className="invoice_date mb60">
                          <div className="title mb5 ff-heading dark-color">
                            Invoice date:
                          </div>
                          <h6 className="fw500 mb0">{formatDate(inv.issuedAt)}</h6>
                        </div>
                        <div className="invoice_address">
                          <h4 className="mb20">Platform</h4>
                          <h6 className="fw500">FreelancePivot</h6>
                          <p className="dark-color ff-heading">
                            www.freelancepivot.com
                          </p>
                        </div>
                      </div>
                      <div className="col-sm-6 col-lg-5">
                        <div className="invoice_date mb60">
                          <div className="title mb5 ff-heading dark-color">
                            Status:
                          </div>
                          <h6 className="fw500 mb0" style={{ textTransform: "capitalize" }}>
                            {inv.status || "—"}
                          </h6>
                        </div>
                        <div className="invoice_address">
                          <h4 className="mb20">Client</h4>
                          <h6 className="fw500">{inv.payerName || "—"}</h6>
                          <p className="dark-color ff-heading">
                            {inv.payerEmail || ""}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="row mt50">
                      <div className="col-lg-12">
                        <div className="table-responsive invoice_table_list">
                          <table className="table table-borderless">
                            <thead className="thead-light">
                              <tr className="tblh_row">
                                <th className="tbleh_title" scope="col">Description</th>
                                <th className="tbleh_title" scope="col">Gross Amount</th>
                                <th className="tbleh_title" scope="col">Fee ({((inv.commissionRate || 0.15) * 100).toFixed(0)}%)</th>
                                <th className="tbleh_title" scope="col">Net Amount</th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr className="bdrb1">
                                <th className="tbl_title" scope="row">
                                  {inv.description || inv.milestoneTitle || "Milestone Payment"}
                                  {inv.projectTitle && (
                                    <div><small className="text-muted">Project: {inv.projectTitle}</small></div>
                                  )}
                                </th>
                                <td className="tbl_title">{formatCurrency(inv.grossAmount)}</td>
                                <td className="tbl_title text-danger">-{formatCurrency(inv.commissionAmount)}</td>
                                <td className="tblpr_title text-success">{formatCurrency(inv.netAmount)}</td>
                              </tr>
                              <tr>
                                <th scope="row" className="tblp_title">Total Payable</th>
                                <td />
                                <td />
                                <td className="tblp_title">{formatCurrency(inv.netAmount)}</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="invoice_footer">
                    <div className="row justify-content-center">
                      <div className="col-auto">
                        <div className="invoice_footer_content text-center">
                          <a className="ff-heading">www.freelancepivot.com</a>
                        </div>
                      </div>
                      <div className="col-auto">
                        <div className="invoice_footer_content text-center">
                          <a className="ff-heading">billing@freelancepivot.com</a>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
