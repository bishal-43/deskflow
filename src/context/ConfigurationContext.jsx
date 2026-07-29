import { createContext, useContext, useState } from "react";
import PropTypes from "prop-types";

const ConfigurationContext = createContext(null);

export function ConfigurationProvider({ children }) {
  const [slaPolicies, setSlaPolicies] = useState([
    {
      id: "sla-urgent",
      priority: "URGENT",
      responseTimeHours: 1,
      resolutionTimeHours: 4,
      escalationTimeHours: 2,
      autoEscalation: true,
    },
    {
      id: "sla-high",
      priority: "HIGH",
      responseTimeHours: 4,
      resolutionTimeHours: 24,
      escalationTimeHours: 12,
      autoEscalation: true,
    },
    {
      id: "sla-medium",
      priority: "MEDIUM",
      responseTimeHours: 8,
      resolutionTimeHours: 72,
      escalationTimeHours: 36,
      autoEscalation: false,
    },
    {
      id: "sla-low",
      priority: "LOW",
      responseTimeHours: 24,
      resolutionTimeHours: 120,
      escalationTimeHours: 60,
      autoEscalation: false,
    },
  ]);

  const [categoryMappings, setCategoryMappings] = useState([
    {
      id: "map-1",
      categoryName: "Account Access / Password Reset",
      assignedTeamId: "team-1",
      backupTeamId: "team-2",
      defaultPriority: "MEDIUM",
      autoAssign: true,
    },
    {
      id: "map-2",
      categoryName: "Desktop Hardware / Printer Errors",
      assignedTeamId: "team-2",
      backupTeamId: "team-1",
      defaultPriority: "HIGH",
      autoAssign: true,
    },
    {
      id: "map-3",
      categoryName: "Software Subscriptions / Licensing",
      assignedTeamId: "team-3",
      backupTeamId: "team-1",
      defaultPriority: "LOW",
      autoAssign: false,
    },
    {
      id: "map-4",
      categoryName: "Network Downtime / WiFi Errors",
      assignedTeamId: "team-1",
      backupTeamId: "team-2",
      defaultPriority: "URGENT",
      autoAssign: true,
    },
  ]);

  return (
    <ConfigurationContext.Provider
      value={{
        slaPolicies,
        setSlaPolicies,
        categoryMappings,
        setCategoryMappings,
      }}
    >
      {children}
    </ConfigurationContext.Provider>
  );
}

ConfigurationProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

// eslint-disable-next-line react-refresh/only-export-components
export function useConfiguration() {
  const context = useContext(ConfigurationContext);
  if (!context) {
    throw new Error("useConfiguration must be used within a ConfigurationProvider");
  }
  return context;
}
