import apiClient from "@/services/apiClient";

const CATEGORIES_ENDPOINT = "/categories";

/**
 * fetchCategories
 *
 * Powers the (optional) category filter on the Ticket Queue page and
 * the category name shown on tickets. The backend's ticket_queue
 * readiness doc confirms tickets are filterable by `category` (a
 * UUID) but does not document an endpoint to list categories, so
 * this is still speculative: a failure is treated as "no category
 * data available" rather than a page-breaking error, and callers
 * should hide the category filter when this resolves to `[]`.
 */
export async function fetchCategories() {
  try {
    const payload = await apiClient.get(CATEGORIES_ENDPOINT);
    return Array.isArray(payload) ? payload : (payload?.content ?? []);
  } catch {
    return [];
  }
}
