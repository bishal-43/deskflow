/**
 * notificationEvents
 *
 * A minimal event bus that lets non-React modules (e.g. useTicketList)
 * signal to the notification system that a ticket event occurred and
 * the unread count should be refreshed.
 *
 * Usage:
 *   // After a ticket mutation (status change, assignment):
 *   notificationEvents.emit("ticketMutated");
 *
 *   // Inside the notifications hook:
 *   useEffect(() => {
 *     return notificationEvents.on("ticketMutated", refresh);
 *   }, [refresh]);
 */

const listeners = new Map();

const notificationEvents = {
  /**
   * Register a listener for an event.
   * @param {string} event
   * @param {() => void} handler
   * @returns {() => void} unsubscribe function
   */
  on(event, handler) {
    if (!listeners.has(event)) listeners.set(event, new Set());
    listeners.get(event).add(handler);
    return () => listeners.get(event)?.delete(handler);
  },

  /**
   * Emit an event, calling all registered listeners.
   * @param {string} event
   */
  emit(event) {
    listeners.get(event)?.forEach((handler) => handler());
  },
};

export default notificationEvents;
