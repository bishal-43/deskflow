import { useState, useEffect } from "react";
import { LuClock, LuTag, LuSettings, LuInfo, LuCircleAlert } from "react-icons/lu";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import * as teamService from "@/services/teamService";
import * as categoryService from "@/services/categoryService";
import * as routingService from "@/services/routingService";
import * as slaService from "@/services/slaService";
import { showToast } from "@/components/ui/Toast";
import "./SlaRouting.css";

const SLA_PRIORITY_ORDER = ["LOW", "MEDIUM", "HIGH", "URGENT"];

export default function SlaRouting() {
  const [teams, setTeams] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState("");

  // Category mapping state (for speculative APIs)
  const [teamCategories, setTeamCategories] = useState({});
  const [categoryLoadErrors, setCategoryLoadErrors] = useState({});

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
      // Speculative API call
      await routingService.assignCategoryToTeam(selectedTeam.id, selectedCategory);
      showToast.success(`Category successfully mapped to ${selectedTeam.name}`);
      setIsAssignOpen(false);
      // Immediately refresh affected section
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

    setIsSlaSaving(true);
    try {
      const updatedRules = slaRules.map((rule) => {
        if (rule.id === ruleId) {
          return {
            ...rule,
            responseTimeHours: responseVal,
            resolutionTimeHours: resolutionVal,
          };
        }
        return rule;
      });

      await slaService.updateSlaRules(updatedRules);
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
      <Card title="Category Routing Mapping">
        <p className="sla-routing__desc">
          Map ticket categories to responsible support groups for automatic assignment.
        </p>

        {apiError ? (
          <div className="sla-routing__callout-error">
            <LuCircleAlert />
            <span>{apiError}</span>
          </div>
        ) : isLoading ? (
          <div style={{ textAlign: "center", padding: "var(--space-xl)" }}>Loading routing table...</div>
        ) : teams.length === 0 ? (
          <div style={{ textAlign: "center", padding: "var(--space-xl)", color: "var(--color-text-secondary)" }}>
            No teams configured. Configure support teams first.
          </div>
        ) : (
          <div className="sla-routing__table-wrapper">
            <table className="sla-routing__table">
              <thead>
                <tr>
                  <th>Team</th>
                  <th>Assigned Category</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {teams.map((team) => {
                  const assignedCat = teamCategories[team.id];
                  return (
                    <tr key={team.id}>
                      <td style={{ fontWeight: "600" }}>{team.name}</td>
                      <td>
                        {assignedCat ? (
                          <span className="sla-routing__category-badge">{assignedCat.name || assignedCat}</span>
                        ) : (
                          <span style={{ color: "var(--color-text-secondary)", fontSize: "var(--font-size-sm)" }}>None</span>
                        )}
                      </td>
                      <td style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)" }}>
                        {team.description || "No description"}
                      </td>
                      <td>
                        <span className={`sla-routing__status-badge sla-routing__status-badge--${team.status?.toLowerCase() || "active"}`}>
                          {team.status || "ACTIVE"}
                        </span>
                      </td>
                      <td>
                        <Button size="sm" variant="outline" onClick={() => openAssignModal(team)}>
                          Map Category
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* SLA priority configuration & escalation rules */}
      <div className="sla-routing__grid">
        <Card title="SLA Priority Configuration">
          <p className="sla-routing__desc">
            Setup response and resolution targets in hours per priority tier.
          </p>

          {slaError ? (
            <div className="sla-routing__callout-error sla-routing__margin-bottom-md">
              <LuCircleAlert />
              <span>{slaError}</span>
            </div>
          ) : isSlaLoading ? (
            <div className="sla-routing__text-center sla-routing__padding-lg">Loading SLA rules...</div>
          ) : slaRules.length === 0 ? (
            <div className="sla-routing__text-center sla-routing__padding-lg" style={{ color: "var(--color-text-secondary)" }}>
              No SLA rules found.
            </div>
          ) : (
            <div className="sla-routing__table-wrapper">
              <table className="sla-routing__table">
                <thead>
                  <tr>
                    <th>Priority</th>
                    <th>Response (Hrs)</th>
                    <th>Resolution (Hrs)</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {slaRules.map((rule) => {
                    const isEditing = editingRowId === rule.id;
                    return (
                      <tr key={rule.id}>
                        <td className="sla-routing__bold">{rule.priority}</td>
                        <td>
                          {isEditing ? (
                            <input
                              type="number"
                              min="1"
                              step="1"
                              value={editResponseHours}
                              onChange={(e) => setEditResponseHours(e.target.value)}
                              className="sla-routing__select-input sla-routing__input-number"
                              disabled={isSlaSaving}
                            />
                          ) : (
                            `${rule.responseTimeHours} hrs`
                          )}
                        </td>
                        <td>
                          {isEditing ? (
                            <input
                              type="number"
                              min="1"
                              step="1"
                              value={editResolutionHours}
                              onChange={(e) => setEditResolutionHours(e.target.value)}
                              className="sla-routing__select-input sla-routing__input-number"
                              disabled={isSlaSaving}
                            />
                          ) : (
                            `${rule.resolutionTimeHours} hrs`
                          )}
                        </td>
                        <td>
                          {isEditing ? (
                            <div className="sla-routing__actions">
                              <Button
                                size="sm"
                                variant="primary"
                                onClick={() => handleSaveSla(rule.id)}
                                disabled={isSlaSaving}
                              >
                                {isSlaSaving ? "Saving..." : "Save"}
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={cancelEditing}
                                disabled={isSlaSaving}
                              >
                                Cancel
                              </Button>
                            </div>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => startEditing(rule)}
                              disabled={editingRowId !== null}
                            >
                              Edit
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card title="Escalation Rules">
          <div className="sla-routing__placeholder-box">
            <LuSettings className="sla-routing__placeholder-icon" />
            <h4>Backend API not yet available.</h4>
            <p>Configure auto-escalation pathways and notify stakeholders.</p>
          </div>
        </Card>
      </div>

      {/* MAP CATEGORY MODAL */}
      <Modal
        isOpen={isAssignOpen}
        onClose={() => setIsAssignOpen(false)}
        title={selectedTeam ? `Map Category to ${selectedTeam.name}` : "Map Category"}
      >
        <form onSubmit={handleAssignSubmit} className="sla-routing__form">
          <div>
            <label style={{ display: "block", marginBottom: "var(--space-xs)", fontSize: "var(--font-size-sm)", fontWeight: "500" }}>
              Select Ticket Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="sla-routing__select-input"
              required
            >
              <option value="">-- Choose Category --</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="modal-form-actions">
            <Button variant="outline" onClick={() => setIsAssignOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={isSavingCategory || !selectedCategory}
            >
              {isSavingCategory ? "Saving..." : "Save Mapping"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
