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
        <Button variant="outline" size="sm" onClick={() => navigate(ROUTES.TICKETS)}>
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
              <div>
                <dt>Ticket #</dt>
                <dd>{ticket.ticketNumber}</dd>
              </div>

              <div>
                <dt>Title</dt>
                <dd>{ticket.title}</dd>
              </div>

              <div className="ticket-detail-fields__full">
                <dt>Description</dt>
                <dd>{ticket.description || "—"}</dd>
              </div>

              <div>
                <dt>Priority</dt>
                <dd>
                  <StatusBadge status={formatEnumLabel(ticket.priority)} />
                </dd>
              </div>

              <div>
                <dt>Status</dt>
                <dd>
                  <StatusBadge status={formatEnumLabel(ticket.status)} />
                </dd>
              </div>

              <div>
                <dt>Category ID</dt>
                <dd>{ticket.categoryId}</dd>
              </div>

              <div>
                <dt>Created by</dt>
                <dd>{ticket.createdBy}</dd>
              </div>

              <div>
                <dt>Assigned to</dt>
                <dd>{ticket.assignedTo || "Unassigned"}</dd>
              </div>

              <div>
                <dt>Reopen count</dt>
                <dd>{ticket.reopenCount ?? 0}</dd>
              </div>

              <div>
                <dt>Response SLA due</dt>
                <dd>{formatDate(ticket.responseSlaDueAt)}</dd>
              </div>

              <div>
                <dt>SLA due</dt>
                <dd>{formatDate(ticket.slaDueAt)}</dd>
              </div>

              <div>
                <dt>First responded at</dt>
                <dd>{formatDate(ticket.firstRespondedAt)}</dd>
              </div>

              <div>
                <dt>Resolved at</dt>
                <dd>{formatDate(ticket.resolvedAt)}</dd>
              </div>

              <div>
                <dt>Closed at</dt>
                <dd>{formatDate(ticket.closedAt)}</dd>
              </div>

              <div>
                <dt>Created at</dt>
                <dd>{formatDate(ticket.createdAt)}</dd>
              </div>

              <div>
                <dt>Updated at</dt>
                <dd>{formatDate(ticket.updatedAt)}</dd>
              </div>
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
