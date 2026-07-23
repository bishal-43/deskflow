import { createContext, useContext, useEffect, useState, useMemo } from "react";
import PropTypes from "prop-types";
import { fetchAdminConfig, saveSlaRules, saveCategoryMappings } from "@/services/adminConfigService";
import { showToast } from "@/components/ui/Toast";

const ConfigContext = createContext(null);

export function ConfigProvider({ children }) {
  const [role, setRoleState] = useState(() => {
    return localStorage.getItem("deskflow-role") || "EMPLOYEE";
  });

  const [savedConfig, setSavedConfig] = useState({ slas: [], categories: [], lastUpdated: "", updatedBy: "" });
  const [draftConfig, setDraftConfig] = useState({ slas: [], categories: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);

  // Set the active role, persist to localStorage
  const setRole = (newRole) => {
    setRoleState(newRole);
    localStorage.setItem("deskflow-role", newRole);
  };

  // Load configuration from API on mount
  const loadConfig = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchAdminConfig();
      setSavedConfig(data);
      setDraftConfig(JSON.parse(JSON.stringify(data)));
    } catch (err) {
      setError("Unable to load configuration. Please try again.");
      showToast.error("Failed to load configuration");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadConfig();
  }, []);

  // Update a single SLA row in the local draft config
  const updateDraftSla = (priorityName, updatedSla) => {
    setDraftConfig((prev) => {
      const updatedSlas = prev.slas.map((s) =>
        s.priority.toLowerCase() === priorityName.toLowerCase() ? { ...s, ...updatedSla } : s
      );
      return { ...prev, slas: updatedSlas };
    });
  };

  // Update a single Category row in the local draft config
  const updateDraftCategory = (categoryId, updatedCategory) => {
    setDraftConfig((prev) => {
      const updatedCategories = prev.categories.map((c) =>
        c.id === categoryId ? { ...c, ...updatedCategory } : c
      );
      return { ...prev, categories: updatedCategories };
    });
  };

  // Save drafts to mock backend API
  const saveActiveConfig = async () => {
    setIsSaving(true);
    try {
      // Save SLAs
      const slaResponse = await saveSlaRules(draftConfig.slas);
      // Save Categories
      const catResponse = await saveCategoryMappings(draftConfig.categories);

      const latestConfig = catResponse.config;
      // Also sync slas from slaResponse just in case
      latestConfig.slas = slaResponse.config.slas;

      setSavedConfig(latestConfig);
      setDraftConfig(JSON.parse(JSON.stringify(latestConfig)));
      showToast.success("Configuration updated successfully.");
      return true;
    } catch (err) {
      showToast.error("Failed to save configuration.");
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  // Discard all unsaved changes
  const resetDraftConfig = () => {
    setDraftConfig(JSON.parse(JSON.stringify(savedConfig)));
    showToast.success("Changes discarded.");
  };

  // Dirty state detection: compare drafts vs saved config
  const isDirty = useMemo(() => {
    if (isLoading) return false;
    const cleanSaved = { slas: savedConfig.slas, categories: savedConfig.categories };
    const cleanDraft = { slas: draftConfig.slas, categories: draftConfig.categories };
    return JSON.stringify(cleanSaved) !== JSON.stringify(cleanDraft);
  }, [savedConfig, draftConfig, isLoading]);

  const value = useMemo(() => ({
    role,
    setRole,
    savedConfig,
    draftConfig,
    isLoading,
    isSaving,
    error,
    isDirty,
    reloadConfig: loadConfig,
    updateDraftSla,
    updateDraftCategory,
    saveActiveConfig,
    resetDraftConfig,
  }), [role, savedConfig, draftConfig, isLoading, isSaving, error, isDirty]);

  return (
    <ConfigContext.Provider value={value}>
      {children}
    </ConfigContext.Provider>
  );
}

ConfigProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export function useConfig() {
  const context = useContext(ConfigContext);
  if (!context) {
    throw new Error("useConfig must be used within a ConfigProvider");
  }
  return context;
}
