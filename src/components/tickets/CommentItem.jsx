import { useState } from "react";
import PropTypes from "prop-types";
import { LuReply } from "react-icons/lu";
import CommentInput from "./CommentInput";

const formatTimestamp = (isoString) => {
  if (!isoString) return "";
  const date = new Date(isoString);
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
};

const formatMessage = (text) => {
  if (!text) return "";
  // Highlight @mentions (e.g., @Alice, @Jane Doe)
  const mentionRegex = /(\B@\w+(?:\s\w+)?)/g;
  const parts = text.split(mentionRegex);
  return parts.map((part, i) => {
    if (part.startsWith("@")) {
      return (
        <span 
          key={i} 
          className="comment-mention"
          style={{ 
            color: "var(--color-primary)", 
            fontWeight: "var(--font-weight-semibold)", 
            backgroundColor: "rgba(37, 99, 235, 0.08)", 
            padding: "1px 4px", 
            borderRadius: "var(--radius-sm)",
            fontSize: "0.95em"
          }}
        >
          {part}
        </span>
      );
    }
    return part;
  });
};

export default function CommentItem({ comment, onSubmitReply }) {
  const [isReplying, setIsReplying] = useState(false);
  const { id, avatar, userName, timestamp, message, replies = [] } = comment;

  const handleReplySubmit = async (data) => {
    await onSubmitReply(data);
    setIsReplying(false);
  };

  return (
    <div className="comment-item" style={{ marginTop: "var(--space-md)" }}>
      {/* Comment Header & Body Card */}
      <div style={{ display: "flex", gap: "var(--space-md)" }}>
        {/* User Avatar Circle */}
        <div style={{
          width: "36px",
          height: "36px",
          borderRadius: "var(--radius-pill)",
          backgroundColor: "var(--color-primary)",
          color: "white",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontWeight: "var(--font-weight-semibold)",
          fontSize: "var(--font-size-sm)",
          flexShrink: 0
        }}>
          {avatar || userName.slice(0, 2).toUpperCase()}
        </div>

        {/* Comment Content */}
        <div style={{ flexGrow: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-sm)", marginBottom: "4px" }}>
            <span style={{ fontWeight: "var(--font-weight-semibold)", fontSize: "var(--font-size-sm)" }}>
              {userName}
            </span>
            <span style={{ fontSize: "var(--font-size-xs)", color: "var(--color-text-secondary)" }}>
              {formatTimestamp(timestamp)}
            </span>
          </div>

          <div style={{ fontSize: "var(--font-size-sm)", lineHeight: "var(--line-height-relaxed)", whiteSpace: "pre-wrap", color: "var(--color-text)" }}>
            {formatMessage(message)}
          </div>

          {/* Comment actions */}
          <div style={{ marginTop: "6px" }}>
            <button
              type="button"
              onClick={() => setIsReplying(!isReplying)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
                fontSize: "var(--font-size-xs)",
                color: "var(--color-text-secondary)",
                fontWeight: "var(--font-weight-medium)",
                cursor: "pointer"
              }}
              className="comment-reply-btn"
            >
              <LuReply style={{ fontSize: "1rem" }} />
              Reply
            </button>
          </div>

          {/* Nested Reply Input */}
          {isReplying && (
            <div style={{ marginTop: "var(--space-sm)" }}>
              <CommentInput
                parentId={id}
                onSubmit={handleReplySubmit}
                onCancel={() => setIsReplying(false)}
                placeholder={`Reply to ${userName}...`}
              />
            </div>
          )}
        </div>
      </div>

      {/* Recursive Nested Replies Rendering */}
      {replies.length > 0 && (
        <div 
          className="comment-replies" 
          style={{ 
            marginLeft: "18px", 
            borderLeft: "1px dashed var(--color-border)", 
            paddingLeft: "16px",
            marginTop: "var(--space-xs)"
          }}
        >
          {replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              onSubmitReply={onSubmitReply}
            />
          ))}
        </div>
      )}
    </div>
  );
}

CommentItem.propTypes = {
  comment: PropTypes.shape({
    id: PropTypes.number.isRequired,
    avatar: PropTypes.string,
    userName: PropTypes.string.isRequired,
    timestamp: PropTypes.string.isRequired,
    message: PropTypes.string.isRequired,
    replies: PropTypes.array,
  }).isRequired,
  onSubmitReply: PropTypes.func.isRequired,
};
