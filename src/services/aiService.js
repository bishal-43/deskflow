import { ApiError } from "./apiClient";
import { buildQueryString } from "@/utils/queryParams";

const ML_API_BASE_URL = import.meta.env.VITE_ML_API_BASE_URL || "http://localhost:8000";

/**
 * Helper request function for ML service API.
 * Follows the same pattern as apiClient.js.
 */
async function request(path, { params, ...options } = {}) {
  const url = `${ML_API_BASE_URL}${path}${buildQueryString(params)}`;

  const headers = {
    Accept: "application/json",
    ...options.headers,
  };

  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
    });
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
      // ignore parsing error, fallback to default status message
    }
    throw new ApiError(message, { status: response.status });
  }

  if (response.status === 204) return null;
  return response.json();
}

/**
 * Predict the ticket category from title and body.
 * POST /classify_category
 *
 * @param {object} params - { title, body }
 * @returns {Promise<object>} Category prediction response.
 */
export function classifyCategory({ title, body }) {
  return request("/classify_category", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ title, body }),
  });
}

/**
 * Predict ticket priority based on subject, description, and category.
 * POST /priority
 *
 * @param {object} params - { subject, description, category }
 * @returns {Promise<object>} Priority prediction response.
 */
export function predictPriority({ subject, description, category }) {
  return request("/priority", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ subject, description, category }),
  });
}

/**
 * Retrieve the top 3 similar tickets for a given ticket.
 * GET /similar-tickets/{ticketId}?limit=3
 *
 * @param {string} ticketId - UUID of the ticket
 * @returns {Promise<object>} Similar tickets response.
 */
export function getSimilarTickets(ticketId) {
  return request(`/similar-tickets/${ticketId}`, {
    method: "GET",
    params: {
      limit: 3,
    },
  });
}
