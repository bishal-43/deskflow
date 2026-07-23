import { useState } from "react";
import { useConfig } from "@/context/ConfigContext";
import PageTitle from "@/components/layout/PageTitle";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Loader from "@/components/ui/Loader";
import Modal from "@/components/ui/Modal";
import SlaRulesTab from "./tabs/SlaRulesTab";
import CategoryMappingTab from "./tabs/CategoryMappingTab";
import PreviewRoutingTab from "./tabs/PreviewRoutingTab";

import "./AdminConfig.css";

const TABS = [
  { id: "sla", label: "SLA Rules" },
  { id: "category", label: "Category Mapping" },
  { id: "preview", label: "Preview Routing" },
  { id: "notifications", label: "Notification Rules", disabled: true },
  { id: "ai", label: "AI Configuration", disabled: true },
  { id: "hours", label: "Business Hours", disabled: true },
];

export default function AdminConfig() {
  const {
    savedConfig,
    isLoading,
    isSaving,
    error,
    isDirty,
    reloadConfig,
    saveActiveConfig,
    resetDraftConfig,
  } = useConfig();

  const [activeTab, setActiveTab] = useState("sla");

  // Modal States
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  const handleSaveConfirm = async () => {
    setIsSaveModalOpen(false);
    await saveActiveConfig();
  };

  const handleResetConfirm = () => {
    setIsResetModalOpen(false);
    resetDraftConfig();
  };

  // Rendering loading state
  if (isLoading) {
    return (
      <div className="admin-config-loading">
        <PageTitle
          title="Admin Configuration"
          subtitle="Manage ticket routing, SLA policies, categories and team assignments."
        />
        <div className="skeleton-container">
          <div className="skeleton-header-bar">
            <div className="skeleton-item skeleton-button" />
            <div className="skeleton-item skeleton-button" />
          </div>
          <div className="skeleton-tabs">
            <div className="skeleton-item skeleton-tab" />
            <div className="skeleton-item skeleton-tab" />
            <div className="skeleton-item skeleton-tab" />
          </div>
          <Card>
            <div className="skeleton-table">
              <div className="skeleton-item skeleton-table-header" />
              <div className="skeleton-item skeleton-table-row" />
              <div className="skeleton-item skeleton-table-row" />
              <div className="skeleton-item skeleton-table-row" />
              <div className="skeleton-item skeleton-table-row" />
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // Rendering API error state
  if (error) {
    return (
      <div className="admin-config-error">
        <PageTitle
          title="Admin Configuration"
          subtitle="Manage ticket routing, SLA policies, categories and team assignments."
        />
        <Card className="error-card">
          <div className="error-card__content">
            <div className="error-card__warning-icon">⚠️</div>
            <h3 className="error-card__title">Unable to load configuration</h3>
            <p className="error-card__message">{error}</p>
            <Button variant="primary" onClick={reloadConfig}>
              Retry Connection
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="admin-config">
      {/* Sticky Header Actions */}
      <div className="admin-config__header-sticky">
        <div className="admin-config__header-content">
          <div className="admin-config__title-area">
            <PageTitle
              title="Admin Configuration"
              subtitle="Manage ticket routing, SLA policies, categories and team assignments."
            />
            {isDirty && (
              <span className="unsaved-badge" aria-label="Unsaved changes present">
                Unsaved Changes
              </span>
            )}
          </div>

          <div className="admin-config__meta-actions">
            <div className="admin-config__meta-info">
              <span className="meta-label">Last Updated:</span>
              <span className="meta-value">{savedConfig.lastUpdated || "Never"}</span>
            </div>

            <div className="admin-config__buttons">
              <Button
                variant="outline"
                onClick={() => setIsResetModalOpen(true)}
                disabled={!isDirty || isSaving}
              >
                Reset
              </Button>
              <Button
                variant="primary"
                onClick={() => setIsSaveModalOpen(true)}
                disabled={!isDirty || isSaving}
              >
                {isSaving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Selector */}
      <div className="admin-config__tabs-wrapper">
        <div className="admin-config__tabs" role="tablist">
          {TABS.map((tab) => {
            const isTabActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={isTabActive}
                disabled={tab.disabled}
                onClick={() => setActiveTab(tab.id)}
                className={`tab-btn ${isTabActive ? "tab-btn--active" : ""} ${
                  tab.disabled ? "tab-btn--disabled" : ""
                }`}
              >
                {tab.label}
                {tab.disabled && <span className="tab-btn__badge">Lock</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Tab Panel */}
      <div className="admin-config__panel">
        <Card padding="md">
          {activeTab === "sla" && <SlaRulesTab />}
          {activeTab === "category" && <CategoryMappingTab />}
          {activeTab === "preview" && <PreviewRoutingTab />}
        </Card>
      </div>

      {/* Save Changes Confirmation Dialog */}
      <Modal
        isOpen={isSaveModalOpen}
        onClose={() => setIsSaveModalOpen(false)}
        title="Save Configuration?"
        message="These changes will immediately affect ticket routing and SLA calculations across the entire application."
        confirmLabel="Save"
        cancelLabel="Cancel"
        onConfirm={handleSaveConfirm}
        variant="primary"
        isLoading={isSaving}
      />

      {/* Reset Confirmation Dialog */}
      <Modal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        title="Discard Unsaved Changes?"
        message="Are you sure you want to revert all unsaved edits? All draft changes to SLA priorities and category mappings will be lost."
        confirmLabel="Discard"
        cancelLabel="Cancel"
        onConfirm={handleResetConfirm}
        variant="danger"
      />
    </div>
  );
}
