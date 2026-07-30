import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import {
  fetchNotifications,
  fetchUnreadCount,
  markNotificationAsRead,
} from "@/services/notificationService";
import notificationEvents from "@/services/notificationEvents";

/** How often (ms) the unread count is polled while the user is active. */
const POLL_INTERVAL_MS = 60_000;

/**
 * useNotifications
 *
 * Manages in-app notification state for the current user:
 * - Polls the unread count every 60 s while authenticated.
 * - Lazily fetches the full notification list only when the panel opens.
 * - Marks individual notifications as read on demand.
 * - Exposes `refresh` so callers can trigger an immediate count update
 *   after ticket events (assignment, status change, SLA breach).
 *
 * @returns {{
 *   unreadCount: number,
 *   notifications: object[],
 *   isLoadingList: boolean,
 *   listError: string | null,
 *   isOpen: boolean,
 *   open: () => void,
 *   close: () => void,
 *   toggle: () => void,
 *   markAsRead: (id: string) => Promise<void>,
 *   markAllRead: () => Promise<void>,
 *   refresh: () => void,
 * }}
 */
export function useNotifications() {
  const { isAuthenticated } = useAuth();

  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [listError, setListError] = useState(null);
  const [isOpen, setIsOpen] = useState(false);

  // Track whether the full list has been loaded at least once for the
  // current open session so we don't re-fetch on every toggle.
  const listLoadedRef = useRef(false);

  // ── Unread count ─────────────────────────────────────────────────

  const loadUnreadCount = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const data = await fetchUnreadCount();
      setUnreadCount(data?.unreadCount ?? 0);
    } catch {
      // Silently ignore — a stale count is acceptable and the next poll
      // will self-correct. We don't surface errors for background polls.
    }
  }, [isAuthenticated]);

  // Initial load + polling
  useEffect(() => {
    if (!isAuthenticated) {
      setUnreadCount(0);
      return undefined;
    }

    loadUnreadCount();
    const intervalId = setInterval(loadUnreadCount, POLL_INTERVAL_MS);
    return () => clearInterval(intervalId);
  }, [isAuthenticated, loadUnreadCount]);

  // ── Full notification list ────────────────────────────────────────

  const loadNotifications = useCallback(async () => {
    if (!isAuthenticated) return;
    setIsLoadingList(true);
    setListError(null);
    try {
      const data = await fetchNotifications();
      setNotifications(data ?? []);
      listLoadedRef.current = true;
    } catch (err) {
      setListError(err?.message || "Failed to load notifications.");
    } finally {
      setIsLoadingList(false);
    }
  }, [isAuthenticated]);

  // ── Panel open/close ─────────────────────────────────────────────

  const open = useCallback(() => {
    setIsOpen(true);
    // Always re-fetch when the panel opens to get the freshest list.
    listLoadedRef.current = false;
    loadNotifications();
  }, [loadNotifications]);

  const close = useCallback(() => {
    setIsOpen(false);
  }, []);

  const toggle = useCallback(() => {
    if (isOpen) {
      close();
    } else {
      open();
    }
  }, [isOpen, open, close]);

  // ── Mark as read ─────────────────────────────────────────────────

  const markAsRead = useCallback(
    async (notificationId) => {
      // Optimistic local update
      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));

      try {
        const updated = await markNotificationAsRead(notificationId);
        // Reconcile with server response
        setNotifications((prev) =>
          prev.map((n) => (n.id === notificationId ? { ...n, ...updated } : n))
        );
      } catch (err) {
        // Roll back optimistic update on failure
        setNotifications((prev) =>
          prev.map((n) => (n.id === notificationId ? { ...n, isRead: false } : n))
        );
        setUnreadCount((prev) => prev + 1);
        throw err;
      }
    },
    []
  );

  const markAllRead = useCallback(async () => {
    const unread = notifications.filter((n) => !n.isRead);
    if (unread.length === 0) return;

    // Optimistic bulk update
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);

    try {
      await Promise.all(unread.map((n) => markNotificationAsRead(n.id)));
    } catch {
      // On partial failure, re-sync from server
      loadNotifications();
      loadUnreadCount();
    }
  }, [notifications, loadNotifications, loadUnreadCount]);

  // ── External refresh trigger ──────────────────────────────────────

  /**
   * Call this after any ticket event (assignment, status change) to
   * immediately refresh the unread badge and, if the panel is open,
   * the full list as well.
   */
  const refresh = useCallback(() => {
    loadUnreadCount();
    if (isOpen) {
      loadNotifications();
    }
  }, [isOpen, loadUnreadCount, loadNotifications]);

  // Subscribe to ticket mutation events emitted by useTicketList / TicketDetail
  // so the badge refreshes immediately after assignment or status changes.
  useEffect(() => {
    return notificationEvents.on("ticketMutated", refresh);
  }, [refresh]);

  return {
    unreadCount,
    notifications,
    isLoadingList,
    listError,
    isOpen,
    open,
    close,
    toggle,
    markAsRead,
    markAllRead,
    refresh,
  };
}
