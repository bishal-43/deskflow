import { buildQueryString } from "@/utils/queryParams";
import { STORAGE_KEYS } from "@/constants/auth";
import authEvents from "@/services/authEvents";

/**
 * apiClient
 *
 * Thin wrapper around `fetch` used by the real (non-mocked) service
 * functions. Centralizes the API base URL, query-string building,
 * and error normalization (into `ApiError`) so pages/hooks never
 * talk to `fetch` directly.
 *
 * The base URL is configurable via environment variables so the same
 * frontend build can target different backends for staging and production.
 * Supported names include `VITE_API_BASE_URL`, `VITE_API_URL`, plus
 * branch/environment-specific variants such as `VITE_API_BASE_URL_STAGING`
 * or `VITE_API_BASE_URL_PRODUCTION`.
 */

function getApiBaseUrl() {
  const environmentName = (import.meta.env.VITE_APP_ENV || import.meta.env.MODE || "development")
    .toLowerCase();

  const branchSpecificCandidates = [
    import.meta.env[`VITE_API_BASE_URL_${environmentName.toUpperCase()}`],
    import.meta.env[`VITE_API_BASE_URL_${environmentName}`],
    import.meta.env[`VITE_API_URL_${environmentName.toUpperCase()}`],
    import.meta.env[`VITE_API_URL_${environmentName}`],
  ];

  return (
    branchSpecificCandidates.find(Boolean) ||
    import.meta.env.VITE_API_BASE_URL ||
    import.meta.env.VITE_API_URL ||
    "http://localhost:8080/api/v1"
  );
}

const API_BASE_URL = getApiBaseUrl();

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

async function request(path, { params, headers: callerHeaders = {}, ...options } = {}) {
  const url = `${API_BASE_URL}${path}${buildQueryString(params)}`;

  const token = typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEYS.TOKEN) : null;
  const tokenType = typeof window !== "undefined"
    ? localStorage.getItem(STORAGE_KEYS.TOKEN_TYPE) || "Bearer"
    : "Bearer";

  // Build headers once — caller headers first, then auth override so the
  // Authorization header is never accidentally clobbered by a spread.
  const headers = {
    Accept: "application/json",
    ...callerHeaders,
  };

  if (token) {
    headers.Authorization = `${tokenType} ${token}`;
  }

  let response;
  try {
    response = await fetch(url, {
      ...options,       // method, body, etc. — no headers key here
      headers,          // always last so Authorization is never overwritten
    });
  } catch {
    throw new ApiError("Could not reach the server. Check your connection and try again.");
  }

  if (!response.ok) {
    const { message, fieldErrors } = await parseErrorBody(response);
    const friendlyMessage = getFriendlyMessage(response.status, message);

    // On 401 with a stored token, the session has expired.
    // Signal the AuthProvider via the event bus — it will clear React
    // state and let the router redirect to /login, keeping SPA history intact.
    if (response.status === 401 && typeof window !== "undefined") {
      const hasToken = !!localStorage.getItem(STORAGE_KEYS.TOKEN);
      if (hasToken) {
        authEvents.emit("sessionExpired");
      }
    }

    throw new ApiError(friendlyMessage, { status: response.status, fieldErrors });
  }

  if (response.status === 204) return null;
  return response.json();
}

/**
 * Maps an HTTP status code to a clean user-facing message.
 * Falls back to the raw backend message only for unexpected statuses.
 */
function getFriendlyMessage(status, rawMessage) {
  switch (status) {
    case 401:
      return "Your session has expired. Please log out and log back in.";
    case 403:
      return "You don't have permission to perform this action.";
    case 404:
      return "The requested resource was not found.";
    case 409:
      return "This action conflicts with the current state. Please refresh and try again.";
    case 422:
      return "The request could not be processed. Please check your input and try again.";
    case 500:
    case 502:
    case 503:
      return "Something went wrong on the server. Please try again in a moment.";
    default:
      // For 400 validation errors, the backend message is usually meaningful
      // (e.g. "Title is required") — pass it through.
      return rawMessage || "An unexpected error occurred. Please try again.";
  }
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
  put: (path, data, options = {}) =>
    request(path, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      body: JSON.stringify(data),
      ...options,
    }),
  patch: (path, body, options = {}) =>
    request(path, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      ...options,
    }),
  delete: (path, options = {}) =>
    request(path, {
      method: "DELETE",
      ...options,
    }),
};

export default apiClient;
