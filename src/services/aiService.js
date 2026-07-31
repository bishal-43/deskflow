/**
 * aiService.js
 *
 * All AI Assist Panel calls go through the Java backend at VITE_API_BASE_URL.
 * The Java backend proxies each request to the internal FastAPI ML service
 * over the Docker network, so the ML service never needs to be reachable
 * from the browser or the Vite dev server.
 *
 * Endpoint map (all require JWT — AGENT or ADMIN role):
 *
 *  classifyCategory    POST /api/v1/ai-assist/classify-category
 *  predictPriority     POST /api/v1/ai-assist/predict-priority
 *  getSimilarTickets   GET  /api/v1/ai-assist/similar-tickets/{ticketId}
 *  generateReply       POST /api/v1/ai-assist/reply-assist/generate
 *  submitReplyFeedback POST /api/v1/ai-assist/reply-assist/feedback
 */

import apiClient from "./apiClient";

/**
 * Predict ticket category from title and description.
 *
 * POST /api/v1/ai-assist/classify-category
 * Body: { title: string, body: string }
 *
 * Response: { category: string, confidence: number }
 *
 * @param {{ title: string, body: string }} params
 * @returns {Promise<{ category: string, confidence: number }>}
 */
export function classifyCategory({ title, body }) {
  return apiClient.post("/ai-assist/classify-category", { title, body });
}

/**
 * Predict ticket priority from subject, description, and optional category.
 *
 * POST /api/v1/ai-assist/predict-priority
 * Body: { subject: string, description: string, category?: string }
 *
 * Response: { priority: string, confidence: number, model_version?: string }
 *
 * @param {{ subject: string, description: string, category?: string }} params
 * @returns {Promise<{ priority: string, confidence: number }>}
 */
export function predictPriority({ subject, description, category }) {
  return apiClient.post("/ai-assist/predict-priority", {
    subject,
    description,
    ...(category ? { category } : {}),
  });
}

/**
 * Retrieve semantically similar tickets for a given ticket.
 *
 * GET /api/v1/ai-assist/similar-tickets/{ticketId}?limit=5
 *
 * Response: { ticket_id: string, similar_tickets: Array<{ ticket_id, title, similarity }> }
 *
 * @param {string} ticketId
 * @param {number} [limit=5]
 * @returns {Promise<object>}
 */
export function getSimilarTickets(ticketId, limit = 5) {
  return apiClient.get(`/ai-assist/similar-tickets/${ticketId}`, { limit });
}

/**
 * Generate an AI reply suggestion for a ticket.
 * The backend persists the suggestion and returns a suggestion_id for feedback.
 *
 * POST /api/v1/ai-assist/reply-assist/generate
 * Body: { ticketId: string }
 *
 * Response: { suggestion_id, ticket_id, summary, suggested_reply, created_at }
 *
 * @param {string} ticketId
 * @returns {Promise<object>}
 */
export function generateReply(ticketId) {
  return apiClient.post("/ai-assist/reply-assist/generate", { ticketId });
}

/**
 * Submit agent feedback on an AI-generated reply suggestion.
 *
 * POST /api/v1/ai-assist/reply-assist/feedback
 * Body: { suggestionId: string, thumbs: "UP" | "DOWN", editedReply?: string }
 *
 * Response: { success: boolean, message: string }
 *
 * @param {string} suggestionId
 * @param {"UP" | "DOWN"} thumbs
 * @param {string} [editedReply]
 * @returns {Promise<{ success: boolean, message: string }>}
 */
export function submitReplyFeedback(suggestionId, thumbs, editedReply) {
  return apiClient.post("/ai-assist/reply-assist/feedback", {
    suggestionId,
    thumbs,
    ...(editedReply != null ? { editedReply } : {}),
  });
}
