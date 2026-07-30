import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import clsx from "clsx";
import PageTitle from "@/components/layout/PageTitle";
import Card from "@/components/ui/Card";
import StatusBadge from "@/components/ui/StatusBadge";
import Button from "@/components/ui/Button";
import Loader from "@/components/ui/Loader";
import { useTicketDetail } from "@/hooks/useTicketDetail";
import AIAssistPanel from "./components/AIAssistPanel";
import SuggestedReplyPanel from "./components/SuggestedReplyPanel";
import { useAuth } from "@/hooks/useAuth";
import { formatEnumLabel, formatDate, formatFileSize } from "@/utils/formatters";
import { ROUTES } from "@/constants/routes";
import { showToast } from "@/components/ui/Toast";
import {
  fetchTicketComments,
  createTicketComment,
  fetchTicketActivities,
  assignTicketToAgent,
} from "@/services/ticketService";
import { fetchCategories } from "@/services/categoryService";
import { getAgents, fetchMyTeamMembers } from "@/services/userService";
import {
  LuRefreshCw,
  LuMessageSquare,
  LuUser,
  LuCircleAlert,
  LuTag,
  LuPlus,
  LuActivity,
} from "react-icons/lu";
import "./TicketDetail.css";

function buildTicketFields(ticket, userMap, categoryMap) {
  const resolveUser = (id) => userMap[id] || id || "—";
  const resolveCategory = (id) => categoryMap[id] || id || "—";

  return [
    { label: "Ticket #",          value: ticket.ticketNumber },
    { label: "Title",             value: ticket.title },
    { label: "Description",       value: ticket.description || "—", fullWidth: true },
    { label: "Priority",          value: <StatusBadge status={formatEnumLabel(ticket.priority)} /> },
    { label: "Status",            value: <StatusBadge status={formatEnumLabel(ticket.status)} /> },
    { label: "Category",          value: resolveCategory(ticket.categoryId) },
    { label: "Created by",        value: resolveUser(ticket.createdBy) },
    { label: "Assigned to",       value: ticket.assignedTo ? resolveUser(ticket.assignedTo) : "Unassigned" },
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

function renderCommentText(text) {
  if (!text) return "";
  const regex = /(@[a-zA-Z0-9_.-]+)/g;
  const parts = text.split(regex);
  return parts.map((part, index) => {
    if (part.startsWith("@")) {
      return (
        <span key={index} className="comment-mention">
          {part}
        </span>
      );
    }
    return part;
  });
}

const getInitials = (name) => {
  if (!name || name === "Unknown User") return "?";
  const parts = name.trim().split(/\s+/);
  return parts.map((p) => p[0]).join("").toUpperCase().substring(0, 2);
};

const getAvatarColor = (name) => {
  if (!name || name === "Unknown User") return "var(--color-primary)";
  const colors = [
    "#4f46e5", // Indigo
    "#0ea5e9", // Sky
    "#10b981", // Emerald
    "#f59e0b", // Amber
    "#ef4444", // Rose
    "#8b5cf6", // Violet
    "#ec4899", // Pink
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % colors.length;
  return colors[index];
};

function AddCommentForm({ onSubmit, isSubmitting, prefillText = "", onPrefillConsumed }) {
  const [commentText, setCommentText] = useState(prefillText);
  const textareaRef = useRef(null);

  // When the parent sets a prefill (from "Use this reply"), update the textarea
  // and scroll it into view so the agent sees it has been populated.
  useEffect(() => {
    if (prefillText) {
      setCommentText(prefillText);
      if (onPrefillConsumed) onPrefillConsumed();
      // Scroll textarea into view with a short delay so the DOM has updated
      setTimeout(() => textareaRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
    }
  }, [prefillText]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onSubmit(commentText).then(() => {
      setCommentText("");
    });
  };

  return (
    <form onSubmit={handleSubmit} className="comment-form">
      <p className="comment-form-title">Add a Comment</p>
      <textarea
        ref={textareaRef}
        className="comment-input-area"
        value={commentText}
        onChange={(e) => setCommentText(e.target.value)}
        placeholder="Write a comment... Use @name to mention someone."
        required
        disabled={isSubmitting}
        aria-label="Comment content"
      />
      <div className="comment-form-buttons">
        <Button type="submit" size="sm" disabled={isSubmitting || !commentText.trim()}>
          {isSubmitting ? "Submitting..." : "Post Comment"}
        </Button>
      </div>
    </form>
  );
}

AddCommentForm.propTypes = {
  onSubmit: PropTypes.func.isRequired,
  isSubmitting: PropTypes.bool.isRequired,
  prefillText: PropTypes.string,
  onPrefillConsumed: PropTypes.func,
};

function CommentNode({ comment, depth, onReplySubmit, renderReplies, userMap }) {
  const [isReplying, setIsReplying] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canReply = true;

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    setIsSubmitting(true);
    try {
      await onReplySubmit({ content: replyText, parentId: comment.id });
      setReplyText("");
      setIsReplying(false);
    } catch {
      // Error handled by parent or toast
    } finally {
      setIsSubmitting(false);
    }
  };

  const getUserName = () => {
    const raw = (() => {
      if (comment.userName) return comment.userName;
      if (comment.authorName) return comment.authorName;
      if (comment.creatorName) return comment.creatorName;
      if (comment.user) {
        if (typeof comment.user === "object") {
          return comment.user.name || comment.user.fullName || comment.user.username || comment.user.email || "";
        }
        return comment.user;
      }
      if (comment.author) {
        if (typeof comment.author === "object") {
          return comment.author.name || comment.author.fullName || comment.author.username || comment.author.email || "";
        }
        return comment.author;
      }
      if (comment.creator) {
        if (typeof comment.creator === "object") {
          return comment.creator.name || comment.creator.fullName || "";
        }
        return comment.creator;
      }
      if (comment.createdBy && typeof comment.createdBy === "string") {
        return comment.createdBy;
      }
      if (comment.userId && typeof comment.userId === "string") {
        return comment.userId;
      }
      return "";
    })();

    const isUuid = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(raw);
    if (isUuid && userMap[raw]) {
      return userMap[raw];
    }
    return isUuid ? "Unknown User" : raw;
  };

  const authorName = getUserName() || "Unknown User";
  const commentContent = comment.content || comment.message || comment.text || "";
  const commentDate = comment.createdAt || comment.timestamp;

  return (
    <div className="comment-node-container" style={{ paddingLeft: depth > 0 ? "var(--space-lg)" : "0" }}>
      <div className="comment-card-wrapper">
        <div className="comment-avatar-container">
          <div className="comment-avatar" style={{ backgroundColor: getAvatarColor(authorName) }} title={authorName}>
            {getInitials(authorName)}
          </div>
        </div>
        <div className={clsx("comment-card", { "comment-card--highlighted": depth > 0 })}>
          <div className="comment-header">
            <div className="comment-author-info">
              <span className="comment-author-name">{authorName}</span>
            </div>
            <span className="comment-date">{formatDate(commentDate)}</span>
          </div>
          <p className="comment-body">{renderCommentText(commentContent)}</p>

          {canReply && (
            <div className="comment-actions">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsReplying(!isReplying)}
                aria-label={isReplying ? "Cancel replying" : `Reply to ${authorName}`}
              >
                {isReplying ? "Cancel" : "Reply"}
              </Button>
            </div>
          )}
        </div>
      </div>

      {isReplying && (
        <form onSubmit={handleReplySubmit} className="comment-reply-form" style={{ paddingLeft: "3rem" }}>
          <p className="comment-form-title">Reply to {authorName}</p>
          <textarea
            className="comment-input-area"
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Write your reply..."
            required
            disabled={isSubmitting}
            aria-label="Reply content"
          />
          <div className="comment-form-buttons">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsReplying(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={isSubmitting || !replyText.trim()}>
              {isSubmitting ? "Submitting..." : "Submit Reply"}
            </Button>
          </div>
        </form>
      )}

      {comment.replies && comment.replies.length > 0 && (
        <div className="comment-replies-list">
          {comment.replies.map((reply) => renderReplies(reply, depth + 1))}
        </div>
      )}
    </div>
  );
}

CommentNode.propTypes = {
  comment: PropTypes.object.isRequired,
  depth: PropTypes.number.isRequired,
  onReplySubmit: PropTypes.func.isRequired,
  renderReplies: PropTypes.func.isRequired,
  userMap: PropTypes.object.isRequired,
};

function CommentList({ comments, onReplySubmit, userMap }) {
  const commentMap = {};
  const rootComments = [];

  comments.forEach((c) => {
    commentMap[c.id] = { ...c, replies: [] };
  });

  comments.forEach((c) => {
    const mapped = commentMap[c.id];
    if (c.parentId && commentMap[c.parentId]) {
      commentMap[c.parentId].replies.push(mapped);
    } else {
      rootComments.push(mapped);
    }
  });

  const renderComment = (comment, depth = 0) => {
    return (
      <CommentNode
        key={comment.id}
        comment={comment}
        depth={depth}
        onReplySubmit={onReplySubmit}
        renderReplies={renderComment}
        userMap={userMap}
      />
    );
  };

  return (
    <div className="comments-list">
      {rootComments.map((c) => renderComment(c, 0))}
    </div>
  );
}

CommentList.propTypes = {
  comments: PropTypes.array.isRequired,
  onReplySubmit: PropTypes.func.isRequired,
  userMap: PropTypes.object.isRequired,
};

function ActivityItem({ activity, userMap, categoryMap }) {
  const actor = activity.actorName || "System";
  const type = activity.activityType || "";

  let actionLabel = "performed action";
  let Icon = LuActivity;
  let iconClass = "activity-icon--default";

  if (type === "STATUS_TRANSITION" || type === "STATUS_CHANGED") {
    actionLabel = "changed status";
    Icon = LuRefreshCw;
    iconClass = "activity-icon--status";
  } else if (type === "COMMENT_ADDED") {
    actionLabel = "added a comment";
    Icon = LuMessageSquare;
    iconClass = "activity-icon--comment";
  } else if (type === "ASSIGNED" || type === "ASSIGNEE_CHANGED") {
    actionLabel = "changed assignee";
    Icon = LuUser;
    iconClass = "activity-icon--assignee";
  } else if (type === "PRIORITY_CHANGED") {
    actionLabel = "changed priority";
    Icon = LuCircleAlert;
    iconClass = "activity-icon--priority";
  } else if (type === "CATEGORY_CHANGED" || type === "CATEGORY_CHANGE") {
    actionLabel = "changed category";
    Icon = LuTag;
    iconClass = "activity-icon--category";
  } else if (type === "TICKET_CREATED") {
    actionLabel = "created the ticket";
    Icon = LuPlus;
    iconClass = "activity-icon--create";
  }

  const isUuid = (str) =>
    /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(str);

  const resolveValue = (val) => {
    if (!val) return "";
    if (isUuid(val)) {
      if (userMap[val]) return userMap[val];
      if (categoryMap[val]) return categoryMap[val];
      return val.substring(0, 8) + "...";
    }
    return formatEnumLabel(val);
  };

  const showValues = type !== "COMMENT_ADDED" && type !== "TICKET_CREATED" && (activity.oldValue || activity.newValue);
  const oldValue = resolveValue(activity.oldValue);
  const newValue = resolveValue(activity.newValue);
  const timestamp = activity.timestamp || activity.createdAt;

  return (
    <li className="activity-item-node">
      <div className={clsx("activity-icon-container", iconClass)}>
        <Icon className="activity-icon" aria-hidden="true" />
      </div>
      <div className="activity-content">
        <div className="activity-item-header">
          <span className="activity-item-actor">{actor}</span>{" "}
          <span className="activity-item-action">{actionLabel}</span>
        </div>
        {showValues && (
          <div className="activity-item-changes">
            {oldValue && (
              <>
                <span className="activity-item-val-old">{oldValue}</span>
                <span className="activity-item-arrow">&rarr;</span>
              </>
            )}
            <span className="activity-item-val-new">{newValue}</span>
          </div>
        )}
        <span className="activity-item-time">{formatDate(timestamp)}</span>
      </div>
    </li>
  );
}

ActivityItem.propTypes = {
  activity: PropTypes.object.isRequired,
  userMap: PropTypes.object.isRequired,
  categoryMap: PropTypes.object.isRequired,
};

export default function TicketDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { ticket, isLoading, error, isNotFound, retry } = useTicketDetail(id);
  const { role, user } = useAuth();

  const [agents, setAgents] = useState([]);
  const [isReassigning, setIsReassigning] = useState(false);
  const [selectedAgentForAssign, setSelectedAgentForAssign] = useState("");
  const [isTimelineExpanded, setIsTimelineExpanded] = useState(true);

  useEffect(() => {
    if (ticket) {
      setSelectedAgentForAssign(ticket.assignedTo || "");
    }
  }, [ticket]);

  useEffect(() => {
    if (role === "agent") {
      fetchMyTeamMembers()
        .then((data) => {
          setAgents(data || []);
        })
        .catch((err) => {
          console.warn("Failed to load team members:", err.message);
          setAgents([]);
        });
    } else if (role === "admin") {
      getAgents()
        .then((data) => {
          setAgents(data || []);
        })
        .catch((err) => console.error("Failed to load agents:", err));
    }
  }, [role]);

  const handleReassignSubmit = async (e) => {
    e.preventDefault();
    setIsReassigning(true);
    try {
      await assignTicketToAgent(ticket, selectedAgentForAssign || null);
      showToast.success("Agent assigned successfully.");
      handlePageRetry();
    } catch (err) {
      showToast.error(err.message || "Failed to assign agent.");
    } finally {
      setIsReassigning(false);
    }
  };

  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [commentsError, setCommentsError] = useState(null);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentPrefill, setCommentPrefill] = useState("");

  const [activities, setActivities] = useState([]);
  const [activitiesLoading, setActivitiesLoading] = useState(true);
  const [activitiesError, setActivitiesError] = useState(null);

  const [categoryMap, setCategoryMap] = useState({});
  const [userMap, setUserMap] = useState({
    "35eb677c-560c-4288-8ef1-356b82182415": "suresh kumar",
    "3c5137c3-7ac3-4ef7-9153-d9d96a296467": "ramesh kumar",
    "6900fd5d-4641-412a-9ab7-234aff17955a": "System admin",
    "43ad9357-d804-411b-a932-0d8058bf487f": "Sakshi Singh",
    "1452421c-45b6-4dd8-8cca-779ba4380d19": "Vignesh kumar",
    "fe44beee-63f5-47fa-9159-55157a1d37cf": "Jane Smith",
    "780b57f5-7d63-4a8c-b03d-05e237c04450": "Anandi Kumari",
  });

  const harvestUsers = useCallback((newActivities, newComments) => {
    setUserMap((prev) => {
      const next = { ...prev };
      let changed = false;

      if (newActivities) {
        newActivities.forEach((act) => {
          if (act.actorId && act.actorName && next[act.actorId] !== act.actorName) {
            next[act.actorId] = act.actorName;
            changed = true;
          }
        });
      }

      if (newComments) {
        const processCommentUsers = (c) => {
          const uid = c.userId || c.creatorId;
          const uname =
            c.userName ||
            c.authorName ||
            c.creatorName ||
            (c.user && typeof c.user === "object" && (c.user.name || c.user.fullName)) ||
            (c.author && typeof c.author === "object" && (c.author.name || c.author.fullName));
          if (uid && uname && next[uid] !== uname) {
            next[uid] = uname;
            changed = true;
          }
          if (c.replies) {
            c.replies.forEach(processCommentUsers);
          }
        };
        newComments.forEach(processCommentUsers);
      }

      return changed ? next : prev;
    });
  }, []);

  useEffect(() => {
    fetchCategories().then((cats) => {
      const mapping = {};
      cats.forEach((cat) => {
        mapping[cat.id] = cat.name;
      });
      setCategoryMap(mapping);
    });
  }, []);

  const loadComments = useCallback(async () => {
    if (!id) return;
    setCommentsLoading(true);
    setCommentsError(null);
    try {
      const data = await fetchTicketComments(id);
      setComments(data || []);
      harvestUsers(null, data || []);
    } catch (err) {
      setCommentsError(err.message || "Failed to load comments.");
    } finally {
      setCommentsLoading(false);
    }
  }, [id, harvestUsers]);

  const loadActivities = useCallback(async () => {
    if (!id) return;
    setActivitiesLoading(true);
    setActivitiesError(null);
    try {
      const data = await fetchTicketActivities(id);
      setActivities(data || []);
      harvestUsers(data || [], null);
    } catch (err) {
      setActivitiesError(err.message || "Failed to load activity timeline.");
    } finally {
      setActivitiesLoading(false);
    }
  }, [id, harvestUsers]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetching ticket comments on mount/retry.
    loadComments();
    loadActivities();
  }, [loadComments, loadActivities]);

  const handlePostComment = async (content) => {
    setSubmittingComment(true);
    try {
      await createTicketComment(id, { content, userId: user?.id });
      showToast.success("Comment posted successfully.");
      await loadComments();
    } catch (err) {
      showToast.error(err.message || "Failed to post comment. Please try again.");
      throw err;
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleReplySubmit = async ({ content, parentId }) => {
    try {
      await createTicketComment(id, { content, parentId, userId: user?.id });
      showToast.success("Reply posted successfully.");
      await loadComments();
    } catch (err) {
      showToast.error(err.message || "Failed to post reply. Please try again.");
      throw err;
    }
  };

  const handlePageRetry = () => {
    retry();
    loadComments();
    loadActivities();
  };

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
            <Button variant="outline" size="sm" onClick={handlePageRetry}>
              Retry
            </Button>
          </div>
        </Card>
      ) : !ticket ? (
        <Card>
          <p>No ticket data was returned. Please try again.</p>
        </Card>
      ) : (
        <div className="ticket-detail-container">
          {/* Header Card */}
          <div className="ticket-detail-header-card">
            <div className="ticket-detail-header-left">
              <h2 className="ticket-detail-header-title">{ticket.title}</h2>
              <div className="ticket-detail-header-badges">
                <StatusBadge status={formatEnumLabel(ticket.status)} />
                <StatusBadge status={formatEnumLabel(ticket.priority)} />
                <span className="ticket-detail-header-tag ticket-detail-header-category">
                  {categoryMap[ticket.categoryId] || ticket.categoryId || "—"}
                </span>
                <span className="ticket-detail-header-tag ticket-detail-header-assignee">
                  Assigned: {ticket.assignedTo ? (userMap[ticket.assignedTo] || ticket.assignedTo) : "Unassigned"}
                </span>
              </div>
            </div>
          </div>

          <div className="ticket-detail-workspace">
            {/* Left Column (Primary Workspace) */}
            <div className="ticket-detail-primary-column">
              <Card title="Description">
                <p className="ticket-detail-description-text">{ticket.description || "No description provided."}</p>
                {ticket.attachments && ticket.attachments.length > 0 && (
                  <div className="ticket-detail-attachments-section">
                    <h5 className="ticket-detail-attachments-title">Attachments</h5>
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
                  </div>
                )}
              </Card>

              <Card title="Comments">
                <div className="comments-container">
                  <AddCommentForm
                    onSubmit={handlePostComment}
                    isSubmitting={submittingComment}
                    prefillText={commentPrefill}
                    onPrefillConsumed={() => setCommentPrefill("")}
                  />

                  {commentsLoading ? (
                    <Loader label="Loading comments..." />
                  ) : commentsError ? (
                    <div className="ticket-detail-error">
                      <p>{commentsError}</p>
                      <Button variant="outline" size="sm" onClick={loadComments}>
                        Retry
                      </Button>
                    </div>
                  ) : comments.length > 0 ? (
                    <CommentList
                      comments={comments}
                      onReplySubmit={handleReplySubmit}
                      userRole={role}
                      userMap={userMap}
                    />
                  ) : (
                    <p className="ticket-detail-empty">No comments on this ticket yet.</p>
                  )}
                </div>
              </Card>
            </div>

            {/* Right Column (Agent Sidebar / Metadata) */}
            <div className="ticket-detail-sidebar-column">
              {role === "agent" && (
                <AIAssistPanel ticket={ticket} categoryMap={categoryMap} onUpdateSuccess={handlePageRetry} />
              )}

              {role === "agent" && (
                <SuggestedReplyPanel
                  ticket={ticket}
                  onUseSuggestion={(text) => setCommentPrefill(text)}
                />
              )}

              {(role === "agent" || role === "admin") && (
                <Card title="Assignment">
                  <div className="ticket-detail-assignment-info">
                    <p>
                      <strong>Assigned Agent:</strong>{" "}
                      {ticket.assignedTo ? (userMap[ticket.assignedTo] || ticket.assignedTo) : "Unassigned"}
                    </p>
                  </div>
                  <form onSubmit={handleReassignSubmit} className="ticket-detail-reassign-form">
                    <select
                      value={selectedAgentForAssign}
                      onChange={(e) => setSelectedAgentForAssign(e.target.value)}
                      disabled={isReassigning}
                      className="ai-assist-panel__select"
                    >
                      <option value="">-- Reassign Agent --</option>
                      {agents.map((agent) => (
                        <option key={agent.id} value={agent.id}>
                          {agent.firstName} {agent.lastName}
                        </option>
                      ))}
                    </select>
                    <Button size="sm" type="submit" disabled={isReassigning || selectedAgentForAssign === (ticket.assignedTo || "")}>
                      {isReassigning ? "Assigning..." : "Assign"}
                    </Button>
                  </form>
                </Card>
              )}

              <Card title="SLA Summary">
                <div className="ticket-detail-sla-summary">
                  <div className="ticket-detail-sla-item">
                    <span>Response Target:</span>
                    <strong>{formatDate(ticket.responseSlaDueAt) || "No target"}</strong>
                  </div>
                  <div className="ticket-detail-sla-item">
                    <span>Resolution Target:</span>
                    <strong>{formatDate(ticket.slaDueAt) || "No target"}</strong>
                  </div>
                </div>
              </Card>
            </div>
          </div>

          {/* Activity Timeline Section */}
          <div className="ticket-detail-timeline-row">
            <Card
              title={
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                  <span>Activity timeline</span>
                  <Button variant="outline" size="sm" onClick={() => setIsTimelineExpanded(!isTimelineExpanded)}>
                    {isTimelineExpanded ? "Collapse" : "Expand"}
                  </Button>
                </div>
              }
            >
              {isTimelineExpanded && (
                <div className="activity-timeline-container">
                  {activitiesLoading ? (
                    <Loader label="Loading activity timeline..." />
                  ) : activitiesError ? (
                    <div className="ticket-detail-error">
                      <p>{activitiesError}</p>
                      <Button variant="outline" size="sm" onClick={loadActivities}>
                        Retry
                      </Button>
                    </div>
                  ) : activities.length > 0 ? (
                    <ul className="activity-list">
                      {activities
                        .filter((act) => {
                          if (role === "employee") {
                            return ["TICKET_CREATED", "STATUS_TRANSITION", "STATUS_CHANGED", "COMMENT_ADDED"].includes(
                              act.activityType
                            );
                          }
                          return true;
                        })
                        .map((activity) => (
                          <ActivityItem
                            key={activity.id || activity.timestamp}
                            activity={activity}
                            userMap={userMap}
                            categoryMap={categoryMap}
                          />
                        ))}
                    </ul>
                  ) : (
                    <p className="ticket-detail-empty">No activities recorded yet.</p>
                  )}
                </div>
              )}
            </Card>
          </div>
        </div>
      )}
    </>
  );
}

