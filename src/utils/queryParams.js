/**
 * buildQueryString
 *
 * Builds a `?a=1&b=2` query string from a params object, skipping
 * any key whose value is empty/undefined/null so optional filters
 * never show up as e.g. `?status=` in the request. Shared by
 * `apiClient` and available to any future service that needs the
 * same "compact query params" behavior.
 *
 * @example buildQueryString({ page: 0, status: "", search: "vpn" }) // "?page=0&search=vpn"
 */
export function buildQueryString(params = {}) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    searchParams.append(key, value);
  });

  const query = searchParams.toString();
  return query ? `?${query}` : "";
}
