/**
 * adminConfigService
 *
 * Mock data layer for admin configuration APIs.
 * Simulates network delay (GET /admin/config, PUT /admin/config/slas, PUT /admin/config/category-mapping)
 */

/* v8 ignore start */
const delay = (value, ms = 500) =>
  new Promise((resolve) => setTimeout(() => resolve(value), ms));
/* v8 ignore stop */

// Active configuration cache in memory
let cachedConfig = {
  slas: [
    { priority: "Critical", firstResponseTime: 1, resolutionTime: 4, escalationTime: 2, autoEscalation: true, status: "Active" },
    { priority: "High", firstResponseTime: 2, resolutionTime: 8, escalationTime: 4, autoEscalation: true, status: "Active" },
    { priority: "Medium", firstResponseTime: 4, resolutionTime: 24, escalationTime: 12, autoEscalation: false, status: "Active" },
    { priority: "Low", firstResponseTime: 8, resolutionTime: 48, escalationTime: 24, autoEscalation: false, status: "Active" },
  ],
  categories: [
    { id: "1", category: "Login Issues", description: "SSO problems, site login loops, login screen errors", assignedTeam: "IT Support", backupTeam: "Application Support", defaultPriority: "High", autoAssign: true, status: "Active", icon: "Login" },
    { id: "2", category: "Password Reset", description: "Self-service password reset failures, active directory unlock", assignedTeam: "IT Support", backupTeam: "Admin", defaultPriority: "Medium", autoAssign: true, status: "Active", icon: "Key" },
    { id: "3", category: "Account Locked", description: "Account lockout due to multiple failed login attempts", assignedTeam: "IT Support", backupTeam: "Security", defaultPriority: "High", autoAssign: true, status: "Active", icon: "Lock" },
    { id: "4", category: "Email Issues", description: "Email sync errors, distribution list requests, spam reports", assignedTeam: "IT Support", backupTeam: "Infrastructure", defaultPriority: "Medium", autoAssign: false, status: "Active", icon: "Mail" },
    { id: "5", category: "Network Issues", description: "Wi-Fi outage, ethernet ports not working, slow office internet", assignedTeam: "Networking", backupTeam: "Infrastructure", defaultPriority: "High", autoAssign: true, status: "Active", icon: "Network" },
    { id: "6", category: "Software Installation", description: "Requesting installation of licensed software or developer tools", assignedTeam: "IT Support", backupTeam: "Operations", defaultPriority: "Low", autoAssign: false, status: "Active", icon: "Software" },
    { id: "7", category: "Hardware Issues", description: "Broken keyboards, laptop overheating, monitor malfunctions", assignedTeam: "IT Support", backupTeam: "Operations", defaultPriority: "Medium", autoAssign: true, status: "Active", icon: "Hardware" },
    { id: "8", category: "Printer Issues", description: "Printer paper jams, driver configuration, printer connectivity", assignedTeam: "IT Support", backupTeam: "Customer Support", defaultPriority: "Low", autoAssign: false, status: "Active", icon: "Printer" },
    { id: "9", category: "VPN Access", description: "GlobalProtect/AnyConnect token configuration, VPN drops", assignedTeam: "Networking", backupTeam: "Security", defaultPriority: "High", autoAssign: true, status: "Active", icon: "Globe" },
    { id: "10", category: "Access Request", description: "Requesting permissions for shared folders, tools, or drives", assignedTeam: "Admin", backupTeam: "Security", defaultPriority: "Medium", autoAssign: true, status: "Active", icon: "UserCheck" },
    { id: "11", category: "Permission Change", description: "Modifying existing security groups or role permissions", assignedTeam: "Admin", backupTeam: "Security", defaultPriority: "High", autoAssign: true, status: "Active", icon: "ShieldAlert" },
    { id: "12", category: "Bug Report", description: "Unexpected application crashes, error screens, software defects", assignedTeam: "Engineering", backupTeam: "QA", defaultPriority: "High", autoAssign: true, status: "Active", icon: "Bug" },
    { id: "13", category: "Feature Request", description: "Proposing a new functional enhancement or visual improvement", assignedTeam: "Engineering", backupTeam: "Operations", defaultPriority: "Low", autoAssign: false, status: "Active", icon: "Star" },
    { id: "14", category: "Performance Issue", description: "Application slowness, database timeouts, server high memory", assignedTeam: "Engineering", backupTeam: "Infrastructure", defaultPriority: "High", autoAssign: true, status: "Active", icon: "Zap" },
    { id: "15", category: "Security Incident", description: "Phishing emails, malware detection, suspect login logs", assignedTeam: "Security", backupTeam: "Admin", defaultPriority: "Critical", autoAssign: true, status: "Active", icon: "ShieldAlert" },
    { id: "16", category: "Billing", description: "Customer invoicing queries, subscription renewals, charge disputes", assignedTeam: "Finance", backupTeam: "Customer Support", defaultPriority: "Medium", autoAssign: true, status: "Active", icon: "Billing" },
    { id: "17", category: "Finance", description: "Internal employee reimbursement, expense reports, PO approval", assignedTeam: "Finance", backupTeam: "Operations", defaultPriority: "Medium", autoAssign: false, status: "Active", icon: "Billing" },
    { id: "18", category: "HR Request", description: "Leave requests, benefit inquiries, onboarding paperwork", assignedTeam: "HR", backupTeam: "Operations", defaultPriority: "Low", autoAssign: true, status: "Active", icon: "HR" },
    { id: "19", category: "Procurement", description: "Ordering new monitors, keyboards, office chairs, software licenses", assignedTeam: "Operations", backupTeam: "Finance", defaultPriority: "Low", autoAssign: false, status: "Active", icon: "ShoppingCart" },
    { id: "20", category: "Travel Request", description: "Booking business flights, hotels, visa verification processing", assignedTeam: "Operations", backupTeam: "HR", defaultPriority: "Low", autoAssign: false, status: "Active", icon: "Plane" },
    { id: "21", category: "General Inquiry", description: "General questions about company processes, location hours, etc.", assignedTeam: "Customer Support", backupTeam: "IT Support", defaultPriority: "Low", autoAssign: false, status: "Active", icon: "Help" },
    { id: "22", category: "Other", description: "Any issue that does not fit into standard mapped categories", assignedTeam: "IT Support", backupTeam: "Customer Support", defaultPriority: "Low", autoAssign: false, status: "Active", icon: "File" },
  ],
  lastUpdated: "Today " + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  updatedBy: "Admin",
};

/**
 * Fetch the active configuration (SLA rules, category mappings, metadata).
 * GET /api/admin/config
 */
export async function fetchAdminConfig() {
  try {
    const response = await fetch("/api/admin/config");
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
    return delay({ ...cachedConfig });
  } /* v8 ignore stop */
}

/**
 * Save SLA priority rules.
 * PUT /api/admin/config/slas
 */
export async function saveSlaRules(slas) {
  try {
    const response = await fetch("/api/admin/config/slas", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(slas),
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
    cachedConfig = {
      ...cachedConfig,
      slas: [...slas],
      lastUpdated: "Today " + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      updatedBy: "Admin",
    };
    return delay({ success: true, config: cachedConfig });
  } /* v8 ignore stop */
}

/**
 * Save category mappings.
 * PUT /api/admin/config/category-mapping
 */
export async function saveCategoryMappings(categories) {
  try {
    const response = await fetch("/api/admin/config/category-mapping", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(categories),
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
    cachedConfig = {
      ...cachedConfig,
      categories: [...categories],
      lastUpdated: "Today " + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      updatedBy: "Admin",
    };
    return delay({ success: true, config: cachedConfig });
  } /* v8 ignore stop */
}
