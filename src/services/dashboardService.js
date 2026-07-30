import apiClient from "@/services/apiClient";

/**
 * dashboardService
 *
 * Calls the `/api/v1/dashboard` endpoints.
 * The backend generates a signed Metabase JWT and returns the embed URL,
 * so the frontend never constructs or stores the embedding secret.
 */

/**
 * getSupportOperationsEmbedUrl
 *
 * Fetches a short-lived signed embed URL for the Support Operations
 * Metabase dashboard from the backend.
 *
 * Endpoint: GET /dashboard/support-operations/embed
 * Auth:     Bearer token (authenticated users only)
 *
 * The backend returns either:
 *   { embedUrl: "http://..." }
 * or
 *   { url: "http://..." }
 *
 * Both shapes are normalised here so callers always receive `{ embedUrl }`.
 *
 * @returns {Promise<{ embedUrl: string }>}
 */
export async function getSupportOperationsEmbedUrl() {
  const data = await apiClient.get("/dashboard/support-operations/embed");
  // Normalise both response shapes from the spec
  const raw = data.embedUrl ?? data.url;
  // The backend may return a URL with a double slash if `metabase.site-url`
  // has a trailing slash (e.g. "http://host:3000//embed/dashboard/...").
  // Metabase rejects such URLs with HTTP 400 "Ambiguous URI empty segment".
  // Strip any consecutive slashes in the path portion (preserving "://").
  const embedUrl = raw ? raw.replace(/([^:])\/\/+/g, "$1/") : raw;
  return { embedUrl };
}
