import { useState, useEffect } from "react";
import * as teamService from "@/services/teamService";
import * as categoryService from "@/services/categoryService";
import * as routingService from "@/services/routingService";
import * as slaService from "@/services/slaService";
import { showToast } from "@/components/ui/Toast";
import "./SlaRouting.css";

// Sub-components
import SlaTable from "./components/SlaTable";
import CategoryRoutingTable from "./components/CategoryRoutingTable";
import CategoryMappingModal from "./components/CategoryMappingModal";
import EmptyState from "./components/EmptyState";

const SLA_PRIORITY_ORDER = ["LOW", "MEDIUM", "HIGH", "URGENT"];

export default function SlaRouting() {
  const [teams, setTeams] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState("");

  // Category mapping state (for speculative APIs)
  const [teamCategories, setTeamCategories] = useState({});

  // Drawer/modal state for assigning category
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [isSavingCategory, setIsSavingCategory] = useState(false);

  // SLA Rules state
  const [slaRules, setSlaRules] = useState([]);
  const [isSlaLoading, setIsSlaLoading] = useState(true);
  const [isSlaSaving, setIsSlaSaving] = useState(false);
  const [slaError, setSlaError] = useState("");
  const [editingRowId, setEditingRowId] = useState(null);
  const [editResponseHours, setEditResponseHours] = useState("");
  const [editResolutionHours, setEditResolutionHours] = useState("");

  const fetchSlaData = async () => {
    setIsSlaLoading(true);
    setSlaError("");
    try {
      const data = await slaService.fetchSlaRules();
      const sortedSla = (data || []).sort((a, b) => {
        return SLA_PRIORITY_ORDER.indexOf(a.priority) - SLA_PRIORITY_ORDER.indexOf(b.priority);
      });
      setSlaRules(sortedSla);
    } catch (err) {
      console.error("Failed to load SLA rules:", err);
      setSlaError(err.message || "Failed to load SLA rules.");
    } finally {
      setIsSlaLoading(false);
    }
  };

  const loadInitialData = async () => {
    setIsLoading(true);
    setApiError("");
    try {
      const [teamsData, categoriesData] = await Promise.all([
        teamService.getTeams(),
        categoryService.fetchCategories(),
      ]);
      setTeams(teamsData || []);
      setCategories(categoriesData || []);

      const initialMappings = {};
      if (teamsData) {
        teamsData.forEach((team) => {
          if (team.categoryId) {
            initialMappings[team.id] = {
              id: team.categoryId,
              name: team.categoryName,
            };
          }
        });
      }
      setTeamCategories(initialMappings);
    } catch (err) {
      console.error("Failed to load initial data:", err);
      setApiError(err.message || "Failed to load routing configuration.");
    } finally {
      setIsLoading(false);
    }

    await fetchSlaData();
  };

  const loadTeamCategory = async (teamId) => {
    try {
      const data = await routingService.getTeamCategory(teamId);
      setTeamCategories((prev) => ({
        ...prev,
        [teamId]: data && data.categoryId ? {
          id: data.categoryId,
          name: data.categoryName,
        } : null,
      }));
    } catch (err) {
      console.error("Failed to load team category:", err);
      setTeamCategories((prev) => ({
        ...prev,
        [teamId]: null,
      }));
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  const openAssignModal = (team) => {
    setSelectedTeam(team);
    setSelectedCategory(teamCategories[team.id]?.id || "");
    setIsAssignOpen(true);
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!selectedTeam) return;
    setIsSavingCategory(true);
    try {
      await routingService.assignCategoryToTeam(selectedTeam.id, selectedCategory);
      showToast.success(`Category successfully mapped to ${selectedTeam.name}`);
      setIsAssignOpen(false);
      loadTeamCategory(selectedTeam.id);
    } catch (err) {
      showToast.error(err.message || "Failed to assign category to team.");
    } finally {
      setIsSavingCategory(false);
    }
  };

  const startEditing = (rule) => {
    setEditingRowId(rule.id);
    setEditResponseHours(rule.responseTimeHours);
    setEditResolutionHours(rule.resolutionTimeHours);
  };

  const cancelEditing = () => {
    setEditingRowId(null);
    setEditResponseHours("");
    setEditResolutionHours("");
  };

  const handleSaveSla = async (ruleId) => {
    const responseVal = parseInt(editResponseHours, 10);
    const resolutionVal = parseInt(editResolutionHours, 10);

    if (isNaN(responseVal) || responseVal <= 0) {
      showToast.error("First Response Time must be a positive integer.");
      return;
    }
    if (isNaN(resolutionVal) || resolutionVal <= 0) {
      showToast.error("Resolution Time must be a positive integer.");
      return;
    }
    if (resolutionVal < responseVal) {
      showToast.error("Resolution Time must be greater than or equal to Response Time.");
      return;
    }

    const ruleToUpdate = slaRules.find((rule) => rule.id === ruleId);
    if (!ruleToUpdate) return;

    setIsSlaSaving(true);
    try {
      await slaService.updateSlaRule(ruleToUpdate.priority, {
        responseTimeHours: responseVal,
        resolutionTimeHours: resolutionVal,
      });
      showToast.success("SLA rules updated successfully.");
      cancelEditing();
      await fetchSlaData();
    } catch (err) {
      showToast.error(err.message || "Failed to update SLA rules.");
    } finally {
      setIsSlaSaving(false);
    }
  };

  return (
    <div className="sla-routing">
      <div className="sla-routing__header">
        <h1 className="sla-routing__title">SLA & Routing Rules</h1>
        <p className="sla-routing__subtitle">
          Configure response targets, auto-escalation timings, and ticket category mappings.
        </p>
      </div>

      {/* Category Routing Section */}
      <CategoryRoutingTable
        teams={teams}
        teamCategories={teamCategories}
        isLoading={isLoading}
        apiError={apiError}
        onOpenAssignModal={openAssignModal}
      />

      {/* SLA priority configuration & escalation rules */}
      <div className="sla-routing__grid">
        <SlaTable
          slaRules={slaRules}
          slaError={slaError}
          isSlaLoading={isSlaLoading}
          isSlaSaving={isSlaSaving}
          editingRowId={editingRowId}
          editResponseHours={editResponseHours}
          editResolutionHours={editResolutionHours}
          onStartEditing={startEditing}
          onCancelEditing={cancelEditing}
          onSave={handleSaveSla}
          onResponseHoursChange={setEditResponseHours}
          onResolutionHoursChange={setEditResolutionHours}
        />

        <EmptyState
          title="Escalation Rules"
          subtitle="Configure auto-escalation pathways and notify stakeholders."
        />
      </div>

      {/* MAP CATEGORY MODAL */}
      <CategoryMappingModal
        isOpen={isAssignOpen}
        onClose={() => setIsAssignOpen(false)}
        teamName={selectedTeam?.name}
        categories={categories}
        selectedCategory={selectedCategory}
        isSaving={isSavingCategory}
        onCategoryChange={setSelectedCategory}
        onSubmit={handleAssignSubmit}
      />
    </div>
  );
}
