/**
 * CURRENT_USER_ID
 *
 * TEMPORARY placeholder for the authenticated user's ID.
 *
 * The backend's `createdBy` field on ticket creation is a required
 * UUID (DeskFlow API Documentation v1.2, section 3 - TicketRequest),
 * but this frontend has no authentication/session system yet - see
 * `RoleSelection`, which is a role picker, not a login. Until real
 * auth exists, ticket submission uses this fixed placeholder ID so
 * the feature is usable end-to-end in development.
 *
 * Configurable via `VITE_CURRENT_USER_ID` (see `.env.example`) so a
 * real user UUID from a seeded dev database can be swapped in
 * without a code change. IMPORTANT: the fallback below is only the
 * API doc's *example* value - it is not guaranteed to exist in any
 * given database (the `users` table has no seed data; IDs are
 * randomly generated per row). If ticket submission fails with a 404
 * referencing this ID, set `VITE_CURRENT_USER_ID` to a real user UUID
 * from your target database.
 *
 * Replace this entirely with a value from an auth/session context
 * once one exists.
 */
export const CURRENT_USER_ID =
  import.meta.env.VITE_CURRENT_USER_ID || "10000000-0000-0000-0000-000000000002";
