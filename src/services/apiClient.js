import { buildQueryString } from "@/utils/queryParams";
import { STORAGE_KEYS } from "@/constants/auth";

/**
 * apiClient
 *
 * Thin wrapper around `fetch` used by the real (non-mocked) service
 * functions. Centralizes the API base URL, query-string building,
 * and error normalization (into `ApiError`) so pages/hooks never
 * talk to `fetch` directly.
 *
 * The base URL is configurable via the `VITE_API_BASE_URL` env var
 * (see `.env.example`) so it can point at different environments
 * without any code changes.
 */

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api/v1";

/**
 * ApiError
 *
 * Normalizes the backend's documented `ApiErrorResponse` shape
 * (`{ status, error, message, errors, timestamp }`) into a catchable
 * JS error. `status` lets callers branch on specific cases (e.g. a
 * 404 "ticket not found" vs. a transient 500), and `fieldErrors`
 * preserves any per-field validation messages for forms that need
 * them, without forcing every caller to parse the response body.
 *
 * @example
 * try {
 *   await fetchTicketById(id);
 * } catch (err) {
 *   if (err instanceof ApiError && err.status === 404) { ... }
 * }
 */
export class ApiError extends Error {
  constructor(message, { status, fieldErrors } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

/** Parses an ApiErrorResponse body, falling back to a generic message. */
async function parseErrorBody(response) {
  try {
    const body = await response.json();
    return {
      message: body.message || `Request failed with status ${response.status}`,
      fieldErrors: body.errors,
    };
  } catch {
    return { message: `Request failed with status ${response.status}` };
  }
}

async function request(path, { params, ...options } = {}) {
  const url = `${API_BASE_URL}${path}${buildQueryString(params)}`;

  const token = typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEYS.TOKEN) : null;
  const tokenType = typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEYS.TOKEN_TYPE) || "Bearer" : "Bearer";

  const headers = {
    Accept: "application/json",
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `${tokenType} ${token}`;
  }

  let response;
  try {
    response = await fetch(url, {
      headers,
      ...options,
    });
  } catch {
    throw new ApiError("Could not reach the server. Check your connection and try again.");
  }

  if (!response.ok) {
    const { message, fieldErrors } = await parseErrorBody(response);
    throw new ApiError(message, { status: response.status, fieldErrors });
  }

  if (response.status === 204) return null;
  return response.json();
}

export const apiClient = {
  get: (path, params) => request(path, { method: "GET", params }),
  post: (path, body) =>
    request(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  /**
   * POST with a multipart/form-data body. Used when the request
   * includes file attachments alongside JSON fields.
   * Pass a pre-built `FormData` instance as `body`.
   */
  postForm: (path, formData) =>
    request(path, {
      method: "POST",
      // Do NOT set Content-Type here — the browser must set it with
      // the correct boundary for multipart/form-data automatically.
      body: formData,
    }),
};

export default apiClient;
