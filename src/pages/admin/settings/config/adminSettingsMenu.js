import {
  LuClock,
  LuUsers,
  LuSettings,
  LuTrendingUp,
  LuLayoutDashboard,
} from "react-icons/lu";

export const adminSettingsMenu = [
  {
    title: "SLA & Routing",
    icon: LuClock,
    path: "sla-routing",
  },
  {
    title: "Teams & Agents",
    icon: LuUsers,
    path: "teams-agents",
  },
  {
    title: "Support Ops",
    icon: LuSettings,
    path: "support-ops",
  },
  {
    title: "Agent Performance",
    icon: LuTrendingUp,
    path: "agent-performance",
  },
  {
    title: "Executive Summary",
    icon: LuLayoutDashboard,
    path: "executive-summary",
  },
];
