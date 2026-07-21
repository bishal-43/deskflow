import { useState, useMemo } from "react";
import PropTypes from "prop-types";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  LuFileText,
  LuDownload,
  LuCircleAlert,
  LuX,
} from "react-icons/lu";

import Table from "@/components/ui/Table";
import StatusBadge from "@/components/ui/StatusBadge";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import PageTitle from "@/components/layout/PageTitle";

import "./Dashboard.css";

const COLUMNS = [
  {
    key: "id",
    header: "ID",
    render: (id) => (
      <div className="ticket-id-cell">
        <span className="ticket-id-prefix">TKT-</span>
        <span className="ticket-id-num">{id}</span>
      </div>
    ),
  },
  {
    key: "subject",
    header: "SUBJECT",
    render: (subject) => <span className="ticket-subject-cell">{subject}</span>,
  },
  {
    key: "category",
    header: "CATEGORY",
    render: (value) => <span className="category-badge">{value || "General"}</span>,
  },
  {
    key: "priority",
    header: "PRIORITY",
    render: (value) => {
      const label = value === "high" ? "Urgent" : value.charAt(0).toUpperCase() + value.slice(1);
      return <StatusBadge status={label} />;
    },
  },
  {
    key: "status",
    header: "STATUS",
    render: (value) => <StatusBadge status={value} />,
  },
];

export default function MyTicketsView({ tickets }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState("All");
  const [selectedTicket, setSelectedTicket] = useState(null);

  const searchQuery = searchParams.get("search") || "";

  // Compute status counts for the badges
  const counts = useMemo(() => {
    const initCounts = { All: 0, Open: 0, Closed: 0 };
    tickets.forEach((ticket) => {
      initCounts.All += 1;
      const status = (ticket.status || "").toLowerCase();
      if (status === "closed" || status === "close" || status === "resolved") {
        initCounts.Closed += 1;
      } else {
        initCounts.Open += 1;
      }
    });
    return initCounts;
  }, [tickets]);

  // Filter tickets based on search query and active tab
  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      // 1. Filter by active tab
      const status = (ticket.status || "").toLowerCase();
      const isClosed = status === "closed" || status === "close" || status === "resolved";
      if (activeTab === "Open" && isClosed) return false;
      if (activeTab === "Closed" && !isClosed) return false;

      // 2. Filter by search query
      if (!searchQuery.trim()) return true;

      const query = searchQuery.toLowerCase();
      const matchSubject = (ticket.subject || "").toLowerCase().includes(query);
      const matchCategory = (ticket.category || "").toLowerCase().includes(query);
      const matchDescription = (ticket.description || "").toLowerCase().includes(query);
      const matchId = String(ticket.id).includes(query);

      return matchSubject || matchCategory || matchDescription || matchId;
    });
  }, [tickets, activeTab, searchQuery]);

  const handleRowClick = (ticket) => {
    setSelectedTicket(ticket);
  };

  const handleCloseModal = () => {
    setSelectedTicket(null);
  };

  const getAttachmentIcon = (filename) => {
    if (!filename) return LuFileText;
    const ext = filename.split(".").pop().toLowerCase();
    if (["png", "jpg", "jpeg", "jpf"].includes(ext)) {
      return LuFileText; // standard document/image icon
    }
    return LuFileText;
  };

  return (
    <div className="my-tickets-view">
      <div className="my-tickets-header-row">
        <PageTitle
          title="My Tickets"
          subtitle="Everything you've submitted, and where it stands"
        />
        <Button onClick={() => navigate("/employee/new-ticket")} variant="secondary">
          + New ticket
        </Button>
      </div>

      <Card padding="sm">
        {/* Status Tabs Toolbar */}
        <div className="my-tickets-toolbar">
          <div className="status-tabs">
            {Object.keys(counts).map((tab) => (
              <button
                key={tab}
                type="button"
                className={`status-tab ${activeTab === tab ? "status-tab--active" : ""}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab} ({counts[tab]})
              </button>
            ))}
          </div>
        </div>

        {/* Tickets Table */}
        <Table
          columns={COLUMNS}
          data={filteredTickets}
          emptyMessage="No tickets found matching your filters."
          onRowClick={handleRowClick}
        />
      </Card>

      {/* Ticket Details Modal */}
      {selectedTicket && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-area">
                <h3 className="modal-title">{selectedTicket.subject}</h3>
                <div className="modal-meta-row">
                  <span>Ticket #{selectedTicket.id}</span>
                  <span>•</span>
                  <span>Category: {selectedTicket.category || "General"}</span>
                </div>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={handleCloseModal}
                aria-label="Close details"
              >
                <LuX />
              </button>
            </div>

            <div className="modal-body">
              {/* Badges/Details Grid */}
              <div className="modal-grid-details">
                <div className="modal-detail-item">
                  <span className="modal-detail-label">Status</span>
                  <span className="modal-detail-val">
                    <StatusBadge status={selectedTicket.status} />
                  </span>
                </div>
                <div className="modal-detail-item">
                  <span className="modal-detail-label">Priority</span>
                  <span className="modal-detail-val">
                    <StatusBadge status={selectedTicket.priority} />
                  </span>
                </div>
                <div className="modal-detail-item">
                  <span className="modal-detail-label">Category</span>
                  <span className="modal-detail-val">{selectedTicket.category || "Unassigned"}</span>
                </div>
              </div>

              {/* Description */}
              <div className="modal-section">
                <h4 className="modal-section-title">Description</h4>
                <p className="modal-description">
                  {selectedTicket.description || "No description provided."}
                </p>
              </div>

              {/* Attachment */}
              <div className="modal-section">
                <h4 className="modal-section-title">Attachment</h4>
                {selectedTicket.attachment ? (
                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      alert(`Mock downloading attachment: ${selectedTicket.attachment.name}`);
                    }}
                    className="modal-attachment-link"
                  >
                    {(() => {
                      const Icon = getAttachmentIcon(selectedTicket.attachment.name);
                      return <Icon style={{ fontSize: "1.2rem", flexShrink: 0 }} />;
                    })()}
                    <div style={{ display: "flex", flexDirection: "column", flexGrow: 1, overflow: "hidden" }}>
                      <span style={{ fontWeight: "600", textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap" }}>
                        {selectedTicket.attachment.name}
                      </span>
                      <span style={{ fontSize: "0.8rem", color: "var(--color-text-secondary)" }}>
                        {(selectedTicket.attachment.size / (1024 * 1024)).toFixed(2)} MB
                      </span>
                    </div>
                    <LuDownload style={{ fontSize: "1.2rem", marginLeft: "auto", flexShrink: 0 }} />
                  </a>
                ) : (
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--color-text-secondary)", fontSize: "0.9rem" }}>
                    <LuCircleAlert />
                    <span>No attachment uploaded for this ticket.</span>
                  </div>
                )}
              </div>
            </div>

            <div className="modal-footer">
              <Button onClick={handleCloseModal} variant="secondary">
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

MyTicketsView.propTypes = {
  tickets: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      subject: PropTypes.string.isRequired,
      category: PropTypes.string,
      description: PropTypes.string,
      priority: PropTypes.string.isRequired,
      status: PropTypes.string.isRequired,
      attachment: PropTypes.shape({
        name: PropTypes.string.isRequired,
        size: PropTypes.number.isRequired,
      }),
    })
  ).isRequired,
};
