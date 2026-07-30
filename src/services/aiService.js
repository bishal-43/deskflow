/**
 * aiService.js
 *
 * AI Assist Panel service layer.
 *
 * Routing decision per endpoint:
 *
 *  classifyCategory  — POST /ml-api/classify_category
 *    Calls the FastAPI ML service directly via the Vite /ml-api proxy.
 *    The Java backend has no proxy endpoint for real-time category
 *    classification; it calls ML internally only at ticket-creation time.
 *    Auth: none required (ML service is internal).
 *
 *  predictPriority   — POST /ml-api/priority
 *    Same reasoning as above — no Java backend equivalent for real-time
 *    priority prediction from the panel.
 *    Auth: none required.
 *
 *  getSimilarTickets — GET /api/v1/ai-assist/similar-tickets/{ticketId}
 *    Migrated to the Java backend (AiAssistController).
 *    The backend proxies the ML call, validates the ticket exists, and
 *    requires an authenticated AGENT or ADMIN session.
 *    Auth: JWT via apiClient.
 *
 *  generateReply     — POST /api/v1/ai-assist/reply-assist/generate
 *    Java backend endpoint. Generates a summary + suggested reply and
 *    persists a ReplySuggestion record.
 *    Auth: JWT via apiClient.
 *
 *  submitReplyFeedback — POST /api/v1/ai-assist/reply-assist/feedback
 *    Java backend endpoint. Captures thumbs-up/down + optional edited
 *    reply from the agent.
 *    Auth: JWT via apiClient.
 */

import apiClient, { ApiError } from "./apiClient";
import { buildQueryString } from "@/utils/queryParams";

// ─────────────────────────────────────────────────────────────────────────────
// Direct ML service calls (no Java backend equivalent)
// Base URL = VITE_ML_API_BASE_URL (resolves to /ml-api in dev, proxied by Vite)
// ─────────────────────────────────────────────────────────────────────────────

const ML_API_BASE_URL = import.meta.env.VITE_ML_API_BASE_URL || "/ml-api";

async function mlRequest(path, { params, ...options } = {}) {
  const url = `${ML_API_BASE_URL}${path}${buildQueryString(params)}`;

  const headers = {
    Accept: "application/json",
    ...options.headers,
  };

  let response;
  try {
    response = await fetch(url, { ...options, headers });
  } catch {
    throw new ApiError("Could not reach the ML server. Check your connection and try again.");
  }

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const body = await response.json();
      if (body && body.detail) {
        message = typeof body.detail === "string" ? body.detail : JSON.stringify(body.detail);
      } else if (body && body.message) {
        message = body.message;
      }
    } catch {
      // ignore JSON parse error
    }
    throw new ApiError(message, { status: response.status });
  }

  if (response.status === 204) return null;
  return response.json();
}

/**
 * Predict ticket category from title and body text.
 * Calls the ML service directly — no Java backend equivalent.
 *
 * POST /ml-api/classify_category
 *
 * @param {{ title: string, body: string }} params
 * @returns {Promise<{ category: string, confidence: number }>}
 */
export function classifyCategory({ title, body }) {
  return mlRequest("/classify_category", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, body }),
  });
}

/**
 * Predict ticket priority from subject, description, and optional category.
 * Calls the ML service directly — no Java backend equivalent.
 *
 * POST /ml-api/priority
 *
 * @param {{ subject: string, description: string, category?: string }} params
 * @returns {Promise<{ priority: string, confidence: number, model_version?: string }>}
 */
export function predictPriority({ subject, description, category }) {
  return mlRequest("/priority", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ subject, description, category }),
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Java backend calls (authenticated via apiClient JWT interceptor)
// Base URL = VITE_API_BASE_URL (http://localhost:8080/api/v1)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Retrieve semantically similar tickets for a given ticket.
 * Migrated from direct ML call to the Java backend proxy endpoint.
 * Requires AGENT or ADMIN role.
 *
 * GET /api/v1/ai-assist/similar-tickets/{ticketId}?limit=5
 *
 * Response shape (from MlClient.SimilarTicketsResponse):
 * {
 *   ticket_id: string,
 *   similar_tickets: Array<{ ticket_id: string, title: string, similarity: number }>
 * }
 *
 * @param {string} ticketId - UUID of the ticket
 * @param {number} [limit=5] - Max results to return (backend default is 5)
 * @returns {Promise<object>}
 */
export function getSimilarTickets(ticketId, limit = 5) {
  return apiClient.get(`/ai-assist/similar-tickets/${ticketId}`, { limit });
}

/**
 * Generate an AI reply suggestion for a ticket.
 * Requires AGENT or ADMIN role.
 *
 * POST /api/v1/ai-assist/reply-assist/generate
 *
 * Request body: { ticketId: string (UUID) }
 *
 * Response shape (from MlClient.GenerateReplyResponse):
 * {
 *   suggestion_id: string,
 *   ticket_id: string,
 *   summary: string,
 *   suggested_reply: string,
 *   created_at: string
 * }
 *
 * @param {string} ticketId - UUID of the ticket
 * @returns {Promise<object>}
 */
export function generateReply(ticketId) {
  return apiClient.post("/ai-assist/reply-assist/generate", { ticketId });
}

/**
 * Submit agent feedback on an AI-generated reply suggestion.
 * Requires AGENT or ADMIN role.
 *
 * POST /api/v1/ai-assist/reply-assist/feedback
 *
 * Request body:
 * {
 *   suggestionId: string (UUID),
 *   thumbs: "UP" | "DOWN",
 *   editedReply?: string
 * }
 *
 * Response: { success: boolean, message: string }
 *
 * @param {string} suggestionId - UUID of the ReplySuggestion record
 * @param {"UP" | "DOWN"} thumbs - Agent rating
 * @param {string} [editedReply] - Optional edited version of the reply
 * @returns {Promise<{ success: boolean, message: string }>}
 */
export function submitReplyFeedback(suggestionId, thumbs, editedReply) {
  return apiClient.post("/ai-assist/reply-assist/feedback", {
    suggestionId,
    thumbs,
    ...(editedReply !== undefined && editedReply !== null ? { editedReply } : {}),
  });
}
