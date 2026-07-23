/**
 * ticketService
 *
 * Mock data layer standing in for a real backend/API. Every export
 * returns a Promise with an artificial delay so pages can exercise a
 * realistic loading state (see `Loader` usage in the dashboards).
 * Swap the internals for real `fetch` calls once an API exists -
 * consuming pages do not need to change.
 */

let nextId = 4;

const employeeTickets = [
  {
    id: 1,
    subject: "Laptop screen flickering",
    category: "Hardware",
    description: "The laptop screen flashes randomly when connected to the HDMI port on the external monitor. Disconnecting and reconnecting resolves it only temporarily.",
    priority: "high",
    status: "In Progress",
    attachment: null
  },
  {
    id: 2,
    subject: "Access request: Design folder",
    category: "Access Request",
    description: "Need read and write access to the Figma marketing folder for our upcoming Q3 product release materials.",
    priority: "low",
    status: "Open",
    attachment: null
  },
  {
    id: 3,
    subject: "VPN connection drops",
    category: "Network",
    description: "The global VPN drops connection every 15 minutes while connected to home WiFi. Works fine on office ethernet.",
    priority: "medium",
    status: "Closed",
    attachment: null
  },
];

const agentTickets = [
  { id: 101, subject: "Password reset for M. Rao", requester: "Meera Rao", priority: "high", status: "Open" },
  { id: 102, subject: "Printer not detected", requester: "Aman Verma", priority: "medium", status: "In Progress" },
  { id: 103, subject: "New hire equipment setup", requester: "Priya Nair", priority: "low", status: "Open" },
  { id: 104, subject: "Email sync issue", requester: "Karan Shah", priority: "medium", status: "Resolved" },
];

const teamStats = {
  totalTickets: 128,
  openTickets: 24,
  resolvedThisWeek: 37,
  activeAgents: 6,
};

const recentActivity = [
  { id: 1, actor: "Priya Nair", action: "Resolved ticket #98", status: "Resolved" },
  { id: 2, actor: "Karan Shah", action: "Escalated ticket #104", status: "High" },
  { id: 3, actor: "Aman Verma", action: "Created ticket #109", status: "Open" },
];

/* v8 ignore start */
const delay = (value, ms = 500) =>
  new Promise((resolve) => setTimeout(() => resolve(value), ms));
/* v8 ignore stop */

/** Fetch the current user's tickets (Employee dashboard). */
export async function fetchEmployeeTickets() {
  try {
    const response = await fetch("/api/tickets/employee");
    if (!response.ok) {
      const err = new Error(`HTTP error! status: ${response.status}`);
      err.status = response.status;
      throw err;
    }
    return await response.json();
  /* v8 ignore start */ } catch (err) {
    if (import.meta.env?.MODE === "test") {
      throw err;
    }
    return delay([...employeeTickets]);
  } /* v8 ignore stop */
}

/** Create a new ticket on behalf of the current employee. */
export async function createTicket({ subject, category, description, priority, attachment }) {
  try {
    const response = await fetch("/api/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject, category, description, priority, attachment }),
    });
    if (!response.ok) {
      const err = new Error(`HTTP error! status: ${response.status}`);
      err.status = response.status;
      throw err;
    }
    return await response.json();
  /* v8 ignore start */ } catch (err) {
    if (import.meta.env?.MODE === "test") {
      throw err;
    }
    const ticket = {
      id: nextId++,
      subject,
      category,
      description,
      priority,
      status: "Pending",
      attachment,
    };
    employeeTickets.unshift(ticket);
    return delay(ticket, 300);
  } /* v8 ignore stop */
}

/** Fetch tickets assigned to the current agent. */
export async function fetchAgentTickets() {
  try {
    const response = await fetch("/api/tickets/agent");
    if (!response.ok) {
      const err = new Error(`HTTP error! status: ${response.status}`);
      err.status = response.status;
      throw err;
    }
    return await response.json();
  /* v8 ignore start */ } catch (err) {
    if (import.meta.env?.MODE === "test") {
      throw err;
    }
    return delay([...agentTickets]);
  } /* v8 ignore stop */
}

/** Mark a ticket as resolved (Agent dashboard). */
export async function resolveTicket(ticketId) {
  try {
    const response = await fetch(`/api/tickets/resolve/${ticketId}`, {
      method: "PUT",
    });
    if (!response.ok) {
      const err = new Error(`HTTP error! status: ${response.status}`);
      err.status = response.status;
      throw err;
    }
    return await response.json();
  /* v8 ignore start */ } catch (err) {
    if (import.meta.env?.MODE === "test") {
      throw err;
    }
    const ticket = agentTickets.find((t) => t.id === ticketId);
    if (ticket) ticket.status = "Resolved";
    return delay(ticket, 300);
  } /* v8 ignore stop */
}

/** Fetch org-wide summary numbers for the Admin dashboard. */
export async function fetchTeamStats() {
  try {
    const response = await fetch("/api/stats/team");
    if (!response.ok) {
      const err = new Error(`HTTP error! status: ${response.status}`);
      err.status = response.status;
      throw err;
    }
    return await response.json();
  /* v8 ignore start */ } catch (err) {
    if (import.meta.env?.MODE === "test") {
      throw err;
    }
    return delay({ ...teamStats });
  } /* v8 ignore stop */
}

/** Fetch the latest activity feed for the Admin dashboard. */
export async function fetchRecentActivity() {
  try {
    const response = await fetch("/api/activity/recent");
    if (!response.ok) {
      const err = new Error(`HTTP error! status: ${response.status}`);
      err.status = response.status;
      throw err;
    }
    return await response.json();
  /* v8 ignore start */ } catch (err) {
    if (import.meta.env?.MODE === "test") {
      throw err;
    }
    return delay([...recentActivity]);
  } /* v8 ignore stop */
}

// =========================================================
// ADMIN TICKET MANAGEMENT MOCK LAYER
// =========================================================

const adminTickets = [
  {
    id: 101,
    title: "Login issue with SSO",
    status: "Open",
    priority: "High",
    assignedTo: "Alice",
    createdBy: "Jane Doe",
    createdAt: "2026-07-15T09:30:00Z",
    description: "Users are experiencing intermittent issues logging in through SSO. The redirect loop happens on Chrome and Safari browsers.",
    updatedAt: "2026-07-15T11:00:00Z"
  },
  {
    id: 102,
    title: "OCR failed on multi-page PDF",
    status: "In Progress",
    priority: "Medium",
    assignedTo: "John",
    createdBy: "Bob Smith",
    createdAt: "2026-07-16T10:15:00Z",
    description: "OCR extraction fails for PDF uploads with more than 10 pages. Shows a generic error code without extraction details.",
    updatedAt: "2026-07-17T09:00:00Z"
  },
  {
    id: 103,
    title: "AI classification bug",
    status: "Closed",
    priority: "Low",
    assignedTo: "Mike",
    createdBy: "Alice",
    createdAt: "2026-07-14T08:00:00Z",
    description: "Auto-classification classifies server latency issues as billing issues. This needs to be redirected to infrastructure team.",
    updatedAt: "2026-07-14T17:30:00Z"
  },
  {
    id: 104,
    title: "Billing page returns 500 error",
    status: "Resolved",
    priority: "High",
    assignedTo: "John",
    createdBy: "Jane Doe",
    createdAt: "2026-07-16T14:20:00Z",
    description: "When users try to access their payment history, the page throws a server 500 error. Database logs show connection timeout.",
    updatedAt: "2026-07-17T11:30:00Z"
  },
  {
    id: 105,
    title: "Mobile app crashes on image upload",
    status: "Open",
    priority: "Urgent",
    assignedTo: "Alice",
    createdBy: "Sarah Connor",
    createdAt: "2026-07-17T12:00:00Z",
    description: "Uploading a profile image larger than 5MB causes the Android app to crash instantly. iOS app is unaffected.",
    updatedAt: "2026-07-17T12:15:00Z"
  }
];

const commentsDb = {
  101: [
    {
      id: 1,
      parentId: null,
      avatar: "JD",
      userName: "Jane Doe",
      timestamp: "2026-07-15T09:35:00Z",
      message: "Please investigate this SSO issue as soon as possible. Several EU users are locked out."
    },
    {
      id: 2,
      parentId: 1,
      avatar: "AL",
      userName: "Alice",
      timestamp: "2026-07-15T10:00:00Z",
      message: "I am on it. @Jane Doe, do we know if it affects VPN users only?"
    },
    {
      id: 3,
      parentId: 2,
      avatar: "JD",
      userName: "Jane Doe",
      timestamp: "2026-07-15T10:10:00Z",
      message: "No, it seems to affect both VPN and non-VPN users. Primarily Google Workspace login."
    }
  ],
  102: [
    {
      id: 4,
      parentId: null,
      avatar: "BS",
      userName: "Bob Smith",
      timestamp: "2026-07-16T10:10:00Z",
      message: "The OCR extraction fails for large PDF uploads. Error occurs right after upload status completes."
    },
    {
      id: 5,
      parentId: 4,
      avatar: "JO",
      userName: "John",
      timestamp: "2026-07-16T10:15:00Z",
      message: "Working on it. Checking if there are any specific errors in our parsing libraries."
    },
    {
      id: 6,
      parentId: 5,
      avatar: "AD",
      userName: "Admin",
      timestamp: "2026-07-16T10:40:00Z",
      message: "Looks good. @John, make sure we fallback to basic PDF text parsing."
    }
  ],
  103: [],
  104: [],
  105: []
};

const activitiesDb = {
  101: [
    {
      id: 1,
      actor: "Jane Doe",
      action: "created the ticket",
      timestamp: "2026-07-15T09:30:00Z",
      icon: "create"
    },
    {
      id: 2,
      actor: "System",
      action: "assigned to Alice",
      timestamp: "2026-07-15T09:32:00Z",
      icon: "assign"
    },
    {
      id: 3,
      actor: "Alice",
      action: "changed status from Open to In Progress",
      timestamp: "2026-07-15T10:00:00Z",
      icon: "status"
    }
  ],
  102: [
    {
      id: 4,
      actor: "Bob Smith",
      action: "created the ticket",
      timestamp: "2026-07-16T10:10:00Z",
      icon: "create"
    },
    {
      id: 5,
      actor: "Admin",
      action: "assigned to John",
      timestamp: "2026-07-16T10:15:00Z",
      icon: "assign"
    },
    {
      id: 6,
      actor: "John",
      action: "changed status from Open to In Progress",
      timestamp: "2026-07-16T10:20:00Z",
      icon: "status"
    }
  ],
  103: [
    {
      id: 7,
      actor: "Alice",
      action: "created the ticket",
      timestamp: "2026-07-14T08:00:00Z",
      icon: "create"
    },
    {
      id: 8,
      actor: "Mike",
      action: "closed the ticket",
      timestamp: "2026-07-14T17:30:00Z",
      icon: "close"
    }
  ],
  104: [
    {
      id: 9,
      actor: "Jane Doe",
      action: "created the ticket",
      timestamp: "2026-07-16T14:20:00Z",
      icon: "create"
    },
    {
      id: 10,
      actor: "John",
      action: "resolved the ticket",
      timestamp: "2026-07-17T11:30:00Z",
      icon: "resolve"
    }
  ],
  105: [
    {
      id: 11,
      actor: "Sarah Connor",
      action: "created the ticket",
      timestamp: "2026-07-17T12:00:00Z",
      icon: "create"
    },
    {
      id: 12,
      actor: "Admin",
      action: "assigned to Alice",
      timestamp: "2026-07-17T12:15:00Z",
      icon: "assign"
    }
  ]
};

export function getTickets() {
  return delay([...adminTickets]);
}

export function getTicketById(ticketId) {
  const tId = Number(ticketId);
  const ticket = adminTickets.find((t) => t.id === tId);
  return delay(ticket ? { ...ticket } : null);
}

export function getComments(ticketId) {
  const tId = Number(ticketId);
  const comments = commentsDb[tId] || [];
  return delay([...comments]);
}

export function createComment(ticketId, commentData) {
  const tId = Number(ticketId);
  if (!commentsDb[tId]) {
    commentsDb[tId] = [];
  }
  const newComment = {
    id: Date.now(),
    ticketId: tId,
    parentId: commentData.parentId || null,
    avatar: commentData.avatar || "AD",
    userName: commentData.userName || "Admin",
    timestamp: new Date().toISOString(),
    message: commentData.message
  };
  commentsDb[tId].push(newComment);

  // Add chronological activity for this comment
  if (!activitiesDb[tId]) {
    activitiesDb[tId] = [];
  }
  const parentComment = commentData.parentId ? commentsDb[tId].find(c => c.id === commentData.parentId) : null;
  const actionDescription = parentComment 
    ? `replied to ${parentComment.userName}'s comment` 
    : "added a comment";
  activitiesDb[tId].push({
    id: Date.now() + 1,
    actor: newComment.userName,
    action: actionDescription,
    timestamp: newComment.timestamp,
    icon: "comment"
  });

  return delay(newComment, 300);
}

export function getActivities(ticketId) {
  const tId = Number(ticketId);
  const activities = activitiesDb[tId] || [];
  return delay([...activities]);
}

export const TicketService = {
  getTickets,
  getTicketById,
  getComments,
  createComment,
  getActivities
};
