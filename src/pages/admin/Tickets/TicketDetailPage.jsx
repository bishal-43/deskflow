import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { LuArrowLeft } from "react-icons/lu";

import { useAuth } from "@/hooks/useAuth";
import { showToast } from "@/components/ui/Toast";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";

import TicketDetail from "@/components/tickets/TicketDetail";
import CommentList from "@/components/tickets/CommentList";
import CommentInput from "@/components/tickets/CommentInput";
import ActivityTimeline from "@/components/tickets/ActivityTimeline";
import { TicketService } from "@/services/ticketService";

import "./Tickets.css";

export default function TicketDetailPage() {
  const { ticketId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const currentUser = user?.name || "Admin User";
  const currentUserAvatar = currentUser
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  // 1. Fetch ticket details
  const ticketQuery = useQuery({
    queryKey: ["admin", "ticket", ticketId],
    queryFn: () => TicketService.getTicketById(ticketId),
    enabled: !!ticketId,
  });

  // 2. Fetch comments list
  const commentsQuery = useQuery({
    queryKey: ["admin", "comments", ticketId],
    queryFn: () => TicketService.getComments(ticketId),
    enabled: !!ticketId,
  });

  // 3. Fetch activities list
  const activitiesQuery = useQuery({
    queryKey: ["admin", "activities", ticketId],
    queryFn: () => TicketService.getActivities(ticketId),
    enabled: !!ticketId,
  });

  // 4. Mutation to post comments or replies
  const postCommentMutation = useMutation({
    mutationFn: (commentData) =>
      TicketService.createComment(ticketId, {
        ...commentData,
        userName: currentUser,
        avatar: currentUserAvatar,
      }),
    onSuccess: () => {
      // Invalidate both comments and activities cache to show updates
      queryClient.invalidateQueries({ queryKey: ["admin", "comments", ticketId] });
      queryClient.invalidateQueries({ queryKey: ["admin", "activities", ticketId] });
      showToast.success("Comment added successfully.");
    },
    onError: (err) => {
      showToast.error(err?.message || "Failed to add comment.");
    },
  });

  const handlePostComment = async (data) => {
    await postCommentMutation.mutateAsync(data);
  };

  const isLoading =
    ticketQuery.isLoading || commentsQuery.isLoading || activitiesQuery.isLoading;

  const isError =
    ticketQuery.isError || commentsQuery.isError || activitiesQuery.isError;

  const handleBack = () => {
    navigate("/admin/tickets");
  };

  if (isError) {
    const errorMessage =
      ticketQuery.error?.message ||
      commentsQuery.error?.message ||
      activitiesQuery.error?.message ||
      "Failed to load ticket details.";

    return (
      <div className="tickets-page">
        <button type="button" className="back-link-btn" onClick={handleBack}>
          <LuArrowLeft /> Back to Tickets
        </button>
        <Card padding="lg">
          <div className="tickets-retry-container" role="alert">
            <p className="tickets-retry-error">Failed to load ticket details.</p>
            <p style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)" }}>
              {errorMessage}
            </p>
            <Button
              onClick={() => {
                ticketQuery.refetch();
                commentsQuery.refetch();
                activitiesQuery.refetch();
              }}
              variant="secondary"
            >
              Retry Details
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="tickets-page">
        <button type="button" className="back-link-btn" onClick={handleBack} disabled>
          <LuArrowLeft /> Back to Tickets
        </button>
        <div className="ticket-detail-grid">
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-lg)" }}>
            <Card padding="lg">
              <div className="tickets-skeleton">
                <div className="tickets-skeleton-row" style={{ width: "40%", height: "24px" }} />
                <div className="tickets-skeleton-row" style={{ width: "70%", height: "32px", marginTop: "12px" }} />
                <div className="tickets-skeleton-row" style={{ height: "1px", marginTop: "16px" }} />
                <div className="tickets-skeleton-row" style={{ height: "60px", marginTop: "16px" }} />
              </div>
            </Card>
            <Card title="Comments" padding="lg">
              <div className="tickets-skeleton">
                <div className="tickets-skeleton-row" style={{ height: "40px" }} />
                <div className="tickets-skeleton-row" style={{ height: "40px" }} />
              </div>
            </Card>
          </div>
          <div>
            <Card title="Activity Timeline" padding="lg">
              <div className="tickets-skeleton">
                <div className="tickets-skeleton-row" style={{ height: "100px" }} />
              </div>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  const ticket = ticketQuery.data;
  const comments = commentsQuery.data || [];
  const activities = activitiesQuery.data || [];

  if (!ticket) {
    return (
      <div className="tickets-page">
        <button type="button" className="back-link-btn" onClick={handleBack}>
          <LuArrowLeft /> Back to Tickets
        </button>
        <Card padding="lg">
          <div style={{ textAlign: "center", padding: "var(--space-xl) 0" }}>
            <h3 style={{ marginBottom: "var(--space-sm)" }}>Ticket Not Found</h3>
            <p style={{ color: "var(--color-text-secondary)", marginBottom: "var(--space-md)" }}>
              The ticket you are looking for does not exist or has been deleted.
            </p>
            <Button onClick={handleBack}>Return to List</Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="tickets-page">
      <button type="button" className="back-link-btn" onClick={handleBack}>
        <LuArrowLeft /> Back to Tickets
      </button>

      <div className="ticket-detail-grid">
        {/* Left Column: Ticket Details + Comments */}
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-lg)" }}>
          <TicketDetail ticket={ticket} />

          <Card title="Comments" padding="lg">
            {/* Threaded Comments List */}
            <CommentList comments={comments} onSubmitReply={handlePostComment} />

            {/* Post Root Comment Form */}
            <div 
              style={{ 
                marginTop: "var(--space-md)", 
                paddingTop: "var(--space-md)", 
                borderTop: "1px solid var(--color-border)" 
              }}
            >
              <h4 
                style={{ 
                  fontSize: "var(--font-size-sm)", 
                  fontWeight: "var(--font-weight-semibold)", 
                  marginBottom: "var(--space-xs)",
                  color: "var(--color-text-secondary)",
                  textTransform: "uppercase"
                }}
              >
                Add a comment
              </h4>
              <CommentInput onSubmit={handlePostComment} />
            </div>
          </Card>
        </div>

        {/* Right Column: Activity Timeline */}
        <div>
          <Card title="Activity Timeline" padding="lg">
            <ActivityTimeline activities={activities} />
          </Card>
        </div>
      </div>
    </div>
  );
}
