import { useState } from "react";
import PropTypes from "prop-types";
import { LuSparkles, LuCircleAlert, LuThumbsUp, LuThumbsDown, LuRefreshCw } from "react-icons/lu";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Loader from "@/components/ui/Loader";
import { generateReply, submitReplyFeedback } from "@/services/aiService";
import "./SuggestedReplyPanel.css";

/**
 * SuggestedReplyPanel
 *
 * Renders the AI Reply Assist section inside the ticket detail sidebar.
 * Only visible to agents (parent component gates rendering on role).
 *
 * Flow:
 *  1. Agent clicks "Generate Reply" → POST /api/v1/ai-assist/reply-assist/generate
 *  2. Backend returns { suggestion_id, summary, suggested_reply }
 *  3. Agent can copy the reply to the comment textarea via onUseSuggestion
 *  4. Agent submits thumbs up/down feedback (optional edited reply)
 *     → POST /api/v1/ai-assist/reply-assist/feedback
 *
 * @param {{ ticket: object, onUseSuggestion: (text: string) => void }} props
 *   onUseSuggestion — called with the suggested_reply text so the parent
 *   can pre-fill the comment textarea.
 */
export default function SuggestedReplyPanel({ ticket, onUseSuggestion }) {
  // Generation state
  const [isGenerating, setIsGenerating] = useState(false);
  const [generateError, setGenerateError] = useState("");
  const [suggestion, setSuggestion] = useState(null); // GenerateReplyResponse

  // Feedback state
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [feedbackError, setFeedbackError] = useState("");
  const [editedReply, setEditedReply] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  const handleGenerate = async () => {
    if (!ticket?.id || isGenerating) return;
    setIsGenerating(true);
    setGenerateError("");
    setSuggestion(null);
    setFeedbackSubmitted(false);
    setFeedbackError("");
    setEditedReply("");
    setIsEditing(false);

    try {
      const result = await generateReply(ticket.id);
      setSuggestion(result);
      setEditedReply(result.suggested_reply || "");
    } catch (err) {
      setGenerateError(err.message || "Failed to generate reply. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFeedback = async (thumbs) => {
    if (!suggestion?.suggestion_id || feedbackLoading || feedbackSubmitted) return;
    setFeedbackLoading(true);
    setFeedbackError("");

    const replyToSubmit = isEditing ? editedReply.trim() : null;

    try {
      await submitReplyFeedback(suggestion.suggestion_id, thumbs, replyToSubmit || undefined);
      setFeedbackSubmitted(true);
    } catch (err) {
      setFeedbackError(err.message || "Failed to submit feedback. Please try again.");
    } finally {
      setFeedbackLoading(false);
    }
  };

  const handleUseSuggestion = () => {
    const text = isEditing ? editedReply : (suggestion?.suggested_reply || "");
    if (onUseSuggestion && text) {
      onUseSuggestion(text);
    }
  };

  return (
    <Card
      title={
        <div className="suggested-reply-panel__card-title">
          <LuSparkles className="suggested-reply-panel__title-icon" aria-hidden="true" />
          <span>AI Reply Assist</span>
        </div>
      }
    >
      <div className="suggested-reply-panel__content">
        {/* Generate button — always visible, reruns generation */}
        <div className="suggested-reply-panel__generate-row">
          <Button
            size="sm"
            variant={suggestion ? "outline" : "primary"}
            disabled={isGenerating}
            onClick={handleGenerate}
            aria-label={suggestion ? "Regenerate AI reply suggestion" : "Generate AI reply suggestion"}
          >
            {isGenerating ? (
              <>
                <LuRefreshCw className="suggested-reply-panel__spin-icon" aria-hidden="true" />
                Generating…
              </>
            ) : suggestion ? (
              <>
                <LuRefreshCw aria-hidden="true" />
                Regenerate
              </>
            ) : (
              <>
                <LuSparkles aria-hidden="true" />
                Generate Reply
              </>
            )}
          </Button>
          {!suggestion && !isGenerating && (
            <p className="suggested-reply-panel__hint">
              Generate a context-aware reply draft based on this ticket.
            </p>
          )}
        </div>

        {/* Loading state */}
        {isGenerating && (
          <div className="suggested-reply-panel__loader">
            <Loader label="Generating reply…" />
          </div>
        )}

        {/* Error state */}
        {generateError && !isGenerating && (
          <div className="suggested-reply-panel__error" role="alert">
            <LuCircleAlert aria-hidden="true" />
            <span>{generateError}</span>
          </div>
        )}

        {/* Generated result */}
        {suggestion && !isGenerating && (
          <div className="suggested-reply-panel__result">
            {/* Summary */}
            {suggestion.summary && (
              <section
                className="suggested-reply-panel__summary"
                aria-labelledby="reply-summary-heading"
              >
                <h5 id="reply-summary-heading" className="suggested-reply-panel__section-label">
                  Ticket Summary
                </h5>
                <p className="suggested-reply-panel__summary-text">{suggestion.summary}</p>
              </section>
            )}

            {/* Suggested reply — editable */}
            <section
              className="suggested-reply-panel__reply"
              aria-labelledby="reply-text-heading"
            >
              <div className="suggested-reply-panel__reply-header">
                <h5 id="reply-text-heading" className="suggested-reply-panel__section-label">
                  Suggested Reply
                </h5>
                {!feedbackSubmitted && (
                  <button
                    type="button"
                    className="suggested-reply-panel__edit-toggle"
                    onClick={() => setIsEditing((prev) => !prev)}
                    aria-pressed={isEditing}
                  >
                    {isEditing ? "View original" : "Edit"}
                  </button>
                )}
              </div>

              {isEditing ? (
                <textarea
                  className="suggested-reply-panel__edit-textarea"
                  value={editedReply}
                  onChange={(e) => setEditedReply(e.target.value)}
                  rows={6}
                  disabled={feedbackSubmitted}
                  aria-label="Edit suggested reply"
                />
              ) : (
                <p className="suggested-reply-panel__reply-text">
                  {suggestion.suggested_reply}
                </p>
              )}
            </section>

            {/* Actions: Use + Feedback */}
            {!feedbackSubmitted && (
              <div className="suggested-reply-panel__actions">
                <Button
                  size="sm"
                  variant="primary"
                  onClick={handleUseSuggestion}
                  aria-label="Copy this reply to the comment box"
                >
                  Use this reply
                </Button>

                <div className="suggested-reply-panel__feedback-row">
                  <span className="suggested-reply-panel__feedback-label">Helpful?</span>
                  <button
                    type="button"
                    className="suggested-reply-panel__thumb-btn suggested-reply-panel__thumb-btn--up"
                    disabled={feedbackLoading}
                    onClick={() => handleFeedback("UP")}
                    aria-label="Mark reply as helpful"
                  >
                    <LuThumbsUp aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="suggested-reply-panel__thumb-btn suggested-reply-panel__thumb-btn--down"
                    disabled={feedbackLoading}
                    onClick={() => handleFeedback("DOWN")}
                    aria-label="Mark reply as not helpful"
                  >
                    <LuThumbsDown aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {/* Feedback submitted confirmation */}
            {feedbackSubmitted && (
              <p className="suggested-reply-panel__feedback-thanks" role="status">
                Thanks for your feedback.
              </p>
            )}

            {/* Feedback error */}
            {feedbackError && (
              <div className="suggested-reply-panel__error" role="alert">
                <LuCircleAlert aria-hidden="true" />
                <span>{feedbackError}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}

SuggestedReplyPanel.propTypes = {
  ticket: PropTypes.object.isRequired,
  onUseSuggestion: PropTypes.func,
};
