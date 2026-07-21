import { useState } from "react";
import PropTypes from "prop-types";
import Button from "@/components/ui/Button";

export default function CommentInput({ onSubmit, parentId = null, onCancel, placeholder = "Write a comment..." }) {
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    setIsSubmitting(true);
    try {
      await onSubmit({ message, parentId });
      setMessage("");
    } catch (err) {
      console.error("Failed to post comment", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="comment-input-form" style={{ marginTop: "var(--space-sm)" }}>
      <textarea
        className="comment-textarea"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder={placeholder}
        required
        disabled={isSubmitting}
        style={{
          width: "100%",
          minHeight: "80px",
          padding: "var(--space-sm) var(--space-md)",
          border: "1px solid var(--color-border)",
          borderRadius: "var(--radius-md)",
          backgroundColor: "var(--color-background)",
          color: "var(--color-text)",
          fontFamily: "var(--font-family)",
          fontSize: "var(--font-size-sm)",
          resize: "vertical",
          outline: "none",
          marginBottom: "var(--space-sm)",
          display: "block"
        }}
      />
      <div style={{ display: "flex", gap: "var(--space-sm)", justifyContent: "flex-end" }}>
        {onCancel && (
          <Button variant="outline" size="sm" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </Button>
        )}
        <Button type="submit" variant="primary" size="sm" disabled={!message.trim() || isSubmitting}>
          {isSubmitting ? "Posting..." : parentId ? "Post Reply" : "Post Comment"}
        </Button>
      </div>
    </form>
  );
}

CommentInput.propTypes = {
  onSubmit: PropTypes.func.isRequired,
  parentId: PropTypes.number,
  onCancel: PropTypes.func,
  placeholder: PropTypes.string,
};
