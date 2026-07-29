/**
 * authEvents
 *
 * A minimal event bus that lets non-React modules (e.g. apiClient)
 * signal auth events to the React tree without importing hooks or
 * holding a reference to the router.
 *
 * Usage:
 *   // Outside React (apiClient):
 *   authEvents.emit("sessionExpired");
 *
 *   // Inside React (AuthProvider):
 *   useEffect(() => {
 *     return authEvents.on("sessionExpired", handleLogout);
 *   }, [handleLogout]);
 */

const listeners = new Map();

const authEvents = {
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

export default authEvents;
