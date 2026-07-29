// Matches the backend's documented `status` enum exactly.
// These re-export from `@/constants/ticket` so there is a single source
// of truth for both the submission form and the queue filter options.
export { STATUS_OPTIONS, PRIORITY_OPTIONS } from "@/constants/ticket";

// Matches the backend's documented `sortBy` values exactly.
export const SORT_BY_OPTIONS = [
  { value: "createdAt", label: "Created date" },
  { value: "updatedAt", label: "Updated date" },
  { value: "resolvedAt", label: "Resolved date" },
];

export const SORT_DIR_OPTIONS = [
  { value: "desc", label: "Newest first" },
  { value: "asc", label: "Oldest first" },
];
