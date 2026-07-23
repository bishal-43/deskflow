export const initialSlas = [
  { priority: "Critical", firstResponseTime: 1, resolutionTime: 4, escalationTime: 2, autoEscalation: true, status: "Active" },
  { priority: "High", firstResponseTime: 2, resolutionTime: 8, escalationTime: 4, autoEscalation: true, status: "Active" },
  { priority: "Medium", firstResponseTime: 4, resolutionTime: 24, escalationTime: 12, autoEscalation: false, status: "Active" },
  { priority: "Low", firstResponseTime: 8, resolutionTime: 48, escalationTime: 24, autoEscalation: false, status: "Active" },
];

export const initialCategories = [
  { id: "1", category: "Login Issues", description: "SSO problems, site login loops, login screen errors", assignedTeam: "IT Support", backupTeam: "Application Support", defaultPriority: "High", autoAssign: true, status: "Active", icon: "Login" },
  { id: "2", category: "Password Reset", description: "Self-service password reset failures, AD unlock", assignedTeam: "IT Support", backupTeam: "Admin", defaultPriority: "Medium", autoAssign: true, status: "Active", icon: "Key" },
  { id: "6", category: "Software Installation", description: "Requesting software installation", assignedTeam: "IT Support", backupTeam: "Operations", defaultPriority: "Low", autoAssign: false, status: "Active", icon: "Software" },
];

export const initialConfig = {
  slas: initialSlas,
  categories: initialCategories,
  lastUpdated: "Today 10:00 AM",
  updatedBy: "Admin",
};

export const employeeTickets = [
  { id: 1, subject: "Laptop screen flickering", priority: "high", status: "In Progress", category: "Hardware Issues" },
  { id: 2, subject: "Access request: Design folder", priority: "low", status: "Pending", category: "Access Request" },
  { id: 3, subject: "VPN connection drops", priority: "medium", status: "Resolved", category: "VPN Access" },
];

export const agentTickets = [
  { id: 101, subject: "Password reset for M. Rao", requester: "Meera Rao", priority: "high", status: "Open" },
  { id: 102, subject: "Printer not detected", requester: "Aman Verma", priority: "medium", status: "In Progress" },
];

export const teamStats = {
  totalTickets: 128,
  openTickets: 24,
  resolvedThisWeek: 37,
  activeAgents: 6,
};

export const recentActivity = [
  { id: 1, actor: "Priya Nair", action: "Resolved ticket #98", status: "Resolved" },
  { id: 2, actor: "Karan Shah", action: "Escalated ticket #104", status: "High" },
];
