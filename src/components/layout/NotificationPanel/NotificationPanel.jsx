import { useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { LuBellOff, LuCheck, LuCheckCheck } from "react-icons/lu";
import Loader from "@/components/ui/Loader";
import { formatDate } from "@/utils/formatters";
import "./NotificationPanel.css";

/** Icon label per notification type */
const TYPE_LABELS = {
  ASSIGNMENT: "Assigned",
  STATUS_CHANGE: "Status update",
  SLA_BREACH: "SLA breach",
};

const TYPE_MODIFIERS = {
  ASSIGNMENT: "assignment",
  STATUS_CHANGE: "status",
  SLA_BREACH: "sla",
};

/**
 * NotificationPanel
 *
 * Dropdown panel that displays the current user's notifications.
 * Handles loading, empty, and error states.
 *
 * - Closes when the user clicks outside the panel or presses Escape.
 * - Marks individual items as read on click.
 * - Provides a "Mark all as read" bulk action.
 */
export default function NotificationPanel({
  isOpen,
  notifications,
  isLoading,
  error,
  unreadCount,
  onClose,
  onMarkAsRead,
  onMarkAllRead,
}) {
  const panelRef = useRef(null);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleClick = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        onClose();
      }
    };
    // Use capture so we catch clicks before they bubble into child components
    document.addEventListener("mousedown", handleClick, true);
    return () => document.removeEventListener("mousedown", handleClick, true);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const hasUnread = unreadCount > 0;

  return (
    <div
      ref={panelRef}
      className="notif-panel"
      role="dialog"
      aria-modal="false"
      aria-label="Notifications"
    >
      {/* Header */}
      <div className="notif-panel__header">
        <h3 className="notif-panel__title">Notifications</h3>
        {hasUnread && (
          <button
            type="button"
            className="notif-panel__mark-all"
            onClick={onMarkAllRead}
            aria-label="Mark all notifications as read"
          >
            <LuCheckCheck size={14} aria-hidden="true" />
            Mark all read
          </button>
        )}
      </div>

      {/* Body */}
      <div className="notif-panel__body">
        {isLoading ? (
          <div className="notif-panel__state">
            <Loader label="Loading notifications..." />
          </div>
        ) : error ? (
          <div className="notif-panel__state notif-panel__state--error">
            <p>{error}</p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="notif-panel__state notif-panel__state--empty">
            <LuBellOff size={28} className="notif-panel__empty-icon" aria-hidden="true" />
            <p>You&apos;re all caught up!</p>
            <span>No notifications yet.</span>
          </div>
        ) : (
          <ul className="notif-panel__list" aria-label="Notification list">
            {notifications.map((n) => (
              <NotificationItem
                key={n.id}
                notification={n}
                onMarkAsRead={onMarkAsRead}
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

NotificationPanel.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  notifications: PropTypes.arrayOf(PropTypes.object).isRequired,
  isLoading: PropTypes.bool.isRequired,
  error: PropTypes.string,
  unreadCount: PropTypes.number.isRequired,
  onClose: PropTypes.func.isRequired,
  onMarkAsRead: PropTypes.func.isRequired,
  onMarkAllRead: PropTypes.func.isRequired,
};

/* ── NotificationItem ──────────────────────────────────────────────── */

function NotificationItem({ notification, onMarkAsRead }) {
  const typeMod = TYPE_MODIFIERS[notification.notificationType] ?? "default";
  const typeLabel = TYPE_LABELS[notification.notificationType] ?? notification.notificationType;

  const handleClick = () => {
    if (!notification.isRead) {
      onMarkAsRead(notification.id);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleClick();
    }
  };

  return (
    <li
      className={`notif-item${notification.isRead ? " notif-item--read" : " notif-item--unread"}`}
      role="button"
      tabIndex={0}
      aria-label={`${notification.isRead ? "Read" : "Unread"}: ${notification.title}`}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      {/* Type indicator dot */}
      <span
        className={`notif-item__dot notif-item__dot--${typeMod}`}
        aria-hidden="true"
      />

      <div className="notif-item__content">
        <div className="notif-item__top">
          <span className="notif-item__title">{notification.title}</span>
          <span className={`notif-item__type notif-item__type--${typeMod}`}>
            {typeLabel}
          </span>
        </div>
        <p className="notif-item__message">{notification.message}</p>
        {notification.actionByUser && (
          <span className="notif-item__meta">
            By {notification.actionByUser}
          </span>
        )}
        <time
          className="notif-item__time"
          dateTime={notification.createdAt}
        >
          {formatDate(notification.createdAt)}
        </time>
      </div>

      {/* Mark as read indicator */}
      {!notification.isRead && (
        <span className="notif-item__unread-dot" aria-hidden="true" />
      )}
      {notification.isRead && (
        <LuCheck
          size={12}
          className="notif-item__read-icon"
          aria-label="Read"
        />
      )}
    </li>
  );
}

NotificationItem.propTypes = {
  notification: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    message: PropTypes.string.isRequired,
    notificationType: PropTypes.string,
    actionByUser: PropTypes.string,
    isRead: PropTypes.bool.isRequired,
    createdAt: PropTypes.string,
  }).isRequired,
  onMarkAsRead: PropTypes.func.isRequired,
};
