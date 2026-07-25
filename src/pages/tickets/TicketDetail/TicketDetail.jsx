import { useParams, useNavigate } from "react-router-dom";
import PageTitle from "@/components/layout/PageTitle";
import Card from "@/components/ui/Card";
import StatusBadge from "@/components/ui/StatusBadge";
import Button from "@/components/ui/Button";
import Loader from "@/components/ui/Loader";
import { useTicketDetail } from "@/hooks/useTicketDetail";
import { formatEnumLabel, formatDate, formatFileSize, buildTicketTimeline } from "@/utils/formatters";
import { ROUTES } from "@/constants/routes";
import "./TicketDetail.css";

function buildTicketFields(ticket) {
  return [
    { label: "Ticket #",          value: ticket.ticketNumber },
    { label: "Title",             value: ticket.title },
    { label: "Description",       value: ticket.description || "—", fullWidth: true },
    { label: "Priority",          value: <StatusBadge status={formatEnumLabel(ticket.priority)} /> },
    { label: "Status",            value: <StatusBadge status={formatEnumLabel(ticket.status)} /> },
    { label: "Category ID",       value: ticket.categoryId },
    { label: "Created by",        value: ticket.createdBy },
    { label: "Assigned to",       value: ticket.assignedTo || "Unassigned" },
    { label: "Reopen count",      value: ticket.reopenCount ?? 0 },
    { label: "Response SLA due",  value: formatDate(ticket.responseSlaDueAt) },
    { label: "SLA due",           value: formatDate(ticket.slaDueAt) },
    { label: "First responded at",value: formatDate(ticket.firstRespondedAt) },
    { label: "Resolved at",       value: formatDate(ticket.resolvedAt) },
    { label: "Closed at",         value: formatDate(ticket.closedAt) },
    { label: "Created at",        value: formatDate(ticket.createdAt) },
    { label: "Updated at",        value: formatDate(ticket.updatedAt) },
  ];
}

export default function TicketDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { ticket, isLoading, error, isNotFound, retry } = useTicketDetail(id);
  const timeline = buildTicketTimeline(ticket);
  return (
    <>
      <PageTitle
        title={ticket ? `${ticket.ticketNumber} · ${ticket.title}` : "Ticket details"}
        subtitle="Full ticket record, including attachments and history."
      />
      <div className="ticket-detail-back">
        <Button variant="outline" size="sm" onClick={() => navigate(ROUTES.TICKETS)} aria-label="Back to ticket queue">
          Back to queue
        </Button>
      </div>
      {isLoading ? (
        <Loader label="Loading ticket..." fullPage />
      ) : isNotFound ? (
        <Card>
          <p>This ticket could not be found. It may have been removed, or the link may be incorrect.</p>
        </Card>
      ) : error ? (
        <Card>
          <div className="ticket-detail-error">
            <p>{error}</p>
            <Button variant="outline" size="sm" onClick={retry}>
              Retry
            </Button>
          </div>
        </Card>
      ) : !ticket ? (
        <Card>
          <p>No ticket data was returned. Please try again.</p>
        </Card>
      ) : (
        <div className="ticket-detail-grid">
          <Card title="Ticket details">
            <dl className="ticket-detail-fields">
              {buildTicketFields(ticket).map(({ label, value, fullWidth }) => (
                <div
                  key={label}
                  className={fullWidth ? "ticket-detail-fields__full" : undefined}
                >
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <Card title="Attachments">
            {ticket.attachments && ticket.attachments.length > 0 ? (
              <ul className="ticket-attachments">
                {ticket.attachments.map((attachment) => (
                  <li key={attachment.id} className="ticket-attachments__item">
                    <a href={attachment.fileUrl} target="_blank" rel="noreferrer">
                      {attachment.fileName}
                    </a>
                    <span className="ticket-attachments__meta">
                      {attachment.fileType} · {formatFileSize(attachment.fileSize)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="ticket-detail-empty">No attachments on this ticket.</p>
            )}
          </Card>

          <Card title="Timeline">
            {timeline.length > 0 ? (
              <ul className="ticket-history">
                {timeline.map((step) => (
                  <li key={step.label} className="ticket-history__item">
                    <p className="ticket-history__label">{step.label}</p>
                    <p className="ticket-history__meta">{formatDate(step.timestamp)}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="ticket-detail-empty">No timeline events yet.</p>
            )}
          </Card>
        </div>
      )}
    </>
  );
}
