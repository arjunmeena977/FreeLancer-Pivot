import { Tooltip } from "react-tooltip";
import { useNavigate } from "react-router-dom";

export default function InvoiceCard1({ data, onDownload }) {
  const navigate = useNavigate();
  const viewId = `view-${data.invoiceId}`;
  const dlId = `download-${data.invoiceId}`;

  return (
    <tr>
      <th scope="row">
        #{data.invoiceId}
        <span className="ms-3">{data.invoiceName}</span>
      </th>

      <td className="vam">{data.purchaseDate}</td>
      <td className="vam">${data.amount.toFixed(3)}</td>

      <td className="vam">
        <span className="pending-style style1">In Progress</span>
      </td>

      <td className="vam">
        <div className="d-flex align-items-center gap-3 flex-wrap">
          <button
            type="button"
            id={viewId}
            className="table-action fz15 fw500 text-thm2"
            onClick={() =>
              navigate(`/dashboard/invoice-details/${data.invoiceId}`)
            }
          >
            <span className="flaticon-website me-2 vam" />
            View
          </button>

          <Tooltip anchorSelect={`#${viewId}`} clickable>
            View Invoice Details
          </Tooltip>

          <button
            type="button"
            id={dlId}
            className="table-action fz15 fw500 text-thm2"
            onClick={() => onDownload && onDownload()}
            disabled={!onDownload}
          >
            <span className="flaticon-download me-2 vam" />
            Download
          </button>

          <Tooltip anchorSelect={`#${dlId}`} clickable>
            Download Invoice PDF
          </Tooltip>
        </div>
      </td>
    </tr>
  );
}
