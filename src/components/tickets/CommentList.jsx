import PropTypes from "prop-types";
import CommentItem from "./CommentItem";

const buildCommentTree = (flatComments) => {
  const map = {};
  const roots = [];

  // Create a map of comment objects with an empty replies array
  flatComments.forEach((comment) => {
    map[comment.id] = { ...comment, replies: [] };
  });

  // Link child replies to parent comment nodes
  flatComments.forEach((comment) => {
    const mapped = map[comment.id];
    if (comment.parentId) {
      const parent = map[comment.parentId];
      if (parent) {
        parent.replies.push(mapped);
      } else {
        // Fallback if parent is missing
        roots.push(mapped);
      }
    } else {
      roots.push(mapped);
    }
  });

  return roots;
};

export default function CommentList({ comments, onSubmitReply }) {
  const commentTree = buildCommentTree(comments);

  if (comments.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "var(--space-lg) 0", color: "var(--color-text-secondary)" }}>
        No comments yet. Start the conversation below!
      </div>
    );
  }

  return (
    <div className="comment-list-container" style={{ maxHeight: "500px", overflowY: "auto", paddingRight: "4px" }}>
      {commentTree.map((rootComment) => (
        <CommentItem
          key={rootComment.id}
          comment={rootComment}
          onSubmitReply={onSubmitReply}
        />
      ))}
    </div>
  );
}

CommentList.propTypes = {
  comments: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      parentId: PropTypes.number,
      avatar: PropTypes.string,
      userName: PropTypes.string.isRequired,
      timestamp: PropTypes.string.isRequired,
      message: PropTypes.string.isRequired,
    })
  ).isRequired,
  onSubmitReply: PropTypes.func.isRequired,
};
