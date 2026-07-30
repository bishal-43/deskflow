import apiClient from "./apiClient";

/**
 * notificationService
 *
 * Thin wrappers around the notification API endpoints.
 * All endpoints require a valid JWT (injected automatically by apiClient).
 *
 * Endpoints:
 *   GET  /notifications              → list of NotificationResponse
 *   GET  /notifications/unread-count → { unreadCount: number }
 *   PATCH /notifications/{id}/read   → updated NotificationResponse
 */

/**
 * Fetch all notifications for the current user, sorted newest-first.
 *
 * @returns {Promise<NotificationResponse[]>}
 */
export async function fetchNotifications() {
  return apiClient.get("/notifications");
}

/**
 * Fetch the count of unread notifications for the current user.
 *
 * @returns {Promise<{ unreadCount: number }>}
 */
export async function fetchUnreadCount() {
  return apiClient.get("/notifications/unread-count");
}

/**
 * Mark a specific notification as read.
 * The backend enforces that the caller is the notification recipient.
 *
 * @param {string} notificationId - UUID of the notification to mark as read
 * @returns {Promise<NotificationResponse>}
 */
export async function markNotificationAsRead(notificationId) {
  return apiClient.patch(`/notifications/${notificationId}/read`);
}
