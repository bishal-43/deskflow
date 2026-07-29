import { useState, useEffect } from "react";
import {
  LuPlus,
  LuCircleAlert,
  LuUserPlus,
} from "react-icons/lu";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { showToast } from "@/components/ui/Toast";
import * as teamService from "@/services/teamService";
import * as userService from "@/services/userService";
import "./TeamsAgents.css";

// Sub-components
import TeamList from "./components/TeamList";
import TeamForm from "./components/TeamForm";
import AgentRegistrationForm from "./components/AgentRegistrationForm";
import TeamMembersTable from "./components/TeamMembersTable";
import AssignAgentModal from "./components/AssignAgentModal";
import DeleteTeamModal from "./components/DeleteTeamModal";

export default function TeamsAgents() {
  // ==========================================
  // TEAMS STATE
  // ==========================================
  const [teams, setTeams] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState("");

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);

  const [createLoading, setCreateLoading] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [registerLoading, setRegisterLoading] = useState(false);

  const [selectedTeam, setSelectedTeam] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    status: "ACTIVE",
  });
  const [formErrors, setFormErrors] = useState({});

  // Agent Registration Form State
  const [registerForm, setRegisterForm] = useState({
    employeeCode: "",
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    teamId: "",
  });
  const [registerErrors, setRegisterErrors] = useState({});

  // Speculative state for unimplemented APIs
  const [membersLoading, setMembersLoading] = useState(false);
  const [membersError, setMembersError] = useState("");
  const [teamMembers, setTeamMembers] = useState([]);

  const [agentsLoading, setAgentsLoading] = useState(false);
  const [agentsError, setAgentsError] = useState("");
  const [agents, setAgents] = useState([]);
  
  const [assignmentSaving, setAssignmentSaving] = useState(false);
  const [selectedAgentForAssign, setSelectedAgentForAssign] = useState("");
  const [selectedTeamForAssign, setSelectedTeamForAssign] = useState("");

  const loadTeams = async () => {
    setIsLoading(true);
    setApiError("");
    try {
      const data = await teamService.getTeams();
      setTeams(data || []);
      if (data && data.length > 0 && !selectedTeam) {
        setSelectedTeam(data[0]);
      }
    } catch (err) {
      console.error("Failed to load teams:", err);
      setApiError(err.message || "Failed to load support teams from server.");
      showToast.error("Failed to load support teams.");
    } finally {
      setIsLoading(false);
    }
  };

  const loadTeamMembers = async (teamId) => {
    if (!teamId) return;
    setMembersLoading(true);
    setMembersError("");
    setTeamMembers([]);
    try {
      const data = await teamService.getTeamMembers(teamId);
      setTeamMembers(data || []);
    } catch (err) {
      console.error("Failed to load team members:", err);
      setMembersError(err.message || "Failed to load team members.");
    } finally {
      setMembersLoading(false);
    }
  };

  const loadAgents = async () => {
    setAgentsLoading(true);
    setAgentsError("");
    setAgents([]);
    try {
      const data = await userService.getAgents();
      setAgents(data || []);
    } catch (err) {
      console.error("Failed to load agents:", err);
      setAgentsError(err.message || "Failed to load agents.");
    } finally {
      setAgentsLoading(false);
    }
  };

  useEffect(() => {
    loadTeams();
    loadAgents();
  }, []);

  useEffect(() => {
    if (selectedTeam) {
      loadTeamMembers(selectedTeam.id);
    }
  }, [selectedTeam]);

  const validateTeamForm = () => {
    const errors = {};
    if (!formData.name || !formData.name.trim()) {
      errors.name = "Team name is required.";
    } else if (formData.name.trim().length > 100) {
      errors.name = "Team name must be less than 100 characters.";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateRegisterForm = () => {
    const errors = {};
    if (!registerForm.firstName || !registerForm.firstName.trim()) {
      errors.firstName = "First name is required.";
    }
    if (!registerForm.lastName || !registerForm.lastName.trim()) {
      errors.lastName = "Last name is required.";
    }
    if (!registerForm.email || !registerForm.email.trim()) {
      errors.email = "Email is required.";
    }
    if (!registerForm.password || registerForm.password.length < 8) {
      errors.password = "Password must be at least 8 characters.";
    }
    setRegisterErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const openCreateModal = () => {
    setFormData({ name: "", description: "", status: "ACTIVE" });
    setFormErrors({});
    setIsCreateOpen(true);
  };

  const openEditModal = (team, e) => {
    e.stopPropagation();
    setSelectedTeam(team);
    setFormData({
      name: team.name || "",
      description: team.description || "",
      status: team.status || "ACTIVE",
    });
    setFormErrors({});
    setIsEditOpen(true);
  };

  const openDeleteModal = (team, e) => {
    e.stopPropagation();
    setSelectedTeam(team);
    setIsDeleteOpen(true);
  };

  const openRegisterModal = () => {
    setRegisterForm({
      employeeCode: "",
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      teamId: selectedTeam ? selectedTeam.id : "",
    });
    setRegisterErrors({});
    setIsRegisterOpen(true);
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (createLoading) return;
    if (!validateTeamForm()) return;

    setCreateLoading(true);
    try {
      const newTeam = await teamService.createTeam({
        name: formData.name.trim(),
        description: formData.description.trim(),
        status: formData.status,
      });
      showToast.success("Team created successfully.");
      setIsCreateOpen(false);
      setTeams((prev) => [...prev, newTeam]);
      setSelectedTeam(newTeam);
    } catch (err) {
      const msg = err.status === 409 ? "A team with this name already exists." : (err.message || "Failed to create team.");
      showToast.error(msg);
    } finally {
      setCreateLoading(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (updateLoading) return;
    if (!validateTeamForm()) return;

    setUpdateLoading(true);
    try {
      const updated = await teamService.updateTeam(selectedTeam.id, {
        name: formData.name.trim(),
        description: formData.description.trim(),
        status: formData.status,
      });
      showToast.success("Team updated successfully.");
      setIsEditOpen(false);
      setTeams((prev) =>
        prev.map((t) => (t.id === selectedTeam.id ? updated : t))
      );
      setSelectedTeam(updated);
    } catch (err) {
      showToast.error(err.message || "Failed to update team.");
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (deleteLoading) return;
    setDeleteLoading(true);
    try {
      await teamService.deleteTeam(selectedTeam.id);
      showToast.success("Team deleted successfully.");
      setIsDeleteOpen(false);
      const remainingTeams = teams.filter((t) => t.id !== selectedTeam.id);
      setTeams(remainingTeams);
      setSelectedTeam(remainingTeams.length > 0 ? remainingTeams[0] : null);
    } catch (err) {
      showToast.error(err.message || "Failed to delete team.");
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (registerLoading) return;
    if (!validateRegisterForm()) return;

    setRegisterLoading(true);
    try {
      await userService.registerAgent({
        employeeCode: registerForm.employeeCode.trim() || null,
        firstName: registerForm.firstName.trim(),
        lastName: registerForm.lastName.trim(),
        email: registerForm.email.trim(),
        password: registerForm.password,
        teamId: registerForm.teamId || null,
      });
      showToast.success("Agent registered successfully!");
      setIsRegisterOpen(false);
      if (selectedTeam && registerForm.teamId === selectedTeam.id) {
        loadTeamMembers(selectedTeam.id);
      }
    } catch (err) {
      let msg = "Failed to register agent.";
      if (err.status === 409) {
        msg = "Email address is already registered.";
      } else if (err.status === 400 || err.status === 422) {
        msg = err.message || "Invalid registration fields.";
      }
      showToast.error(msg);
    } finally {
      setRegisterLoading(false);
    }
  };

  const handleAssignAgentSubmit = async (e) => {
    e.preventDefault();
    if (!selectedAgentForAssign || !selectedTeamForAssign) return;
    setAssignmentSaving(true);
    try {
      await userService.assignUserToTeam(selectedAgentForAssign, selectedTeamForAssign);
      showToast.success("Agent assigned successfully.");
      if (selectedTeam && selectedTeamForAssign === selectedTeam.id) {
        loadTeamMembers(selectedTeam.id);
      }
    } catch (err) {
      showToast.error(err.message || "Failed to assign agent to team.");
    } finally {
      setAssignmentSaving(false);
    }
  };

  const renderSkeletonTable = (rows = 4, cols = 4) => (
    <div className="teams-agents__skeleton-table" role="status" aria-label="Loading configuration data">
      <div className="teams-agents__skeleton-header">
        {Array.from({ length: cols }).map((_, i) => (
          <div key={i} className="teams-agents__skeleton-cell teams-agents__skeleton-cell--header animate-pulse" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="teams-agents__skeleton-row">
          {Array.from({ length: cols }).map((_, c) => (
            <div key={c} className="teams-agents__skeleton-cell animate-pulse" />
          ))}
        </div>
      ))}
    </div>
  );

  return (
    <div className="teams-agents">
      <div className="teams-agents__header">
        <div className="teams-agents__title-area">
          <h1 className="teams-agents__title">Teams & Agents</h1>
          <p className="teams-agents__subtitle">
            Manage helpdesk support teams, assign triage queues, and monitor agent staffing.
          </p>
        </div>
        <div className="teams-agents__header-buttons">
          <Button size="sm" variant="outline" onClick={openRegisterModal}>
            <LuUserPlus className="btn-icon" /> Register New Agent
          </Button>
          <Button size="sm" variant="primary" onClick={openCreateModal}>
            <LuPlus className="btn-icon" /> Create Team
          </Button>
        </div>
      </div>

      {apiError && (
        <div className="teams-agents__error-banner" role="alert">
          <div className="teams-agents__error-details">
            <LuCircleAlert className="teams-agents__error-icon" />
            <div>
              <h4 className="teams-agents__error-title">Failed to Load Support Teams</h4>
              <p className="teams-agents__error-desc">{apiError}</p>
            </div>
          </div>
          <Button size="sm" variant="outline" onClick={loadTeams} className="teams-agents__error-retry-btn">
            Retry Connection
          </Button>
        </div>
      )}

      <div className="teams-agents__layout-grid">
        <div className="teams-agents__col">
          <TeamList
            teams={teams}
            selectedTeam={selectedTeam}
            isLoading={isLoading}
            onSelectTeam={setSelectedTeam}
            onOpenCreate={openCreateModal}
            onOpenEdit={openEditModal}
            onOpenDelete={openDeleteModal}
            renderSkeletonTable={renderSkeletonTable}
          />
        </div>

        <div className="teams-agents__col">
          {selectedTeam ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-lg)" }}>
              <TeamMembersTable
                teamName={selectedTeam.name}
                members={teamMembers}
                isLoading={membersLoading}
                error={membersError}
              />

              <AssignAgentModal
                agents={agents}
                teams={teams}
                selectedAgent={selectedAgentForAssign}
                selectedTeam={selectedTeamForAssign}
                isLoading={agentsLoading}
                error={agentsError}
                isSaving={assignmentSaving}
                onAgentChange={setSelectedAgentForAssign}
                onTeamChange={setSelectedTeamForAssign}
                onSubmit={handleAssignAgentSubmit}
              />
            </div>
          ) : (
            <Card title="No Team Selected">
              <div style={{ padding: "var(--space-xl)", textAlign: "center", color: "var(--color-text-secondary)" }}>
                Select a team from the left to view details and manage members.
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* CREATE TEAM MODAL */}
      <TeamForm
        isOpen={isCreateOpen}
        onClose={() => !createLoading && setIsCreateOpen(false)}
        title="Create Support Team"
        formData={formData}
        formErrors={formErrors}
        isLoading={createLoading}
        onChange={setFormData}
        onSubmit={handleCreateSubmit}
        submitLabel="Creating"
      />

      {/* EDIT TEAM MODAL */}
      <TeamForm
        isOpen={isEditOpen}
        onClose={() => !updateLoading && setIsEditOpen(false)}
        title="Edit Support Team"
        formData={formData}
        formErrors={formErrors}
        isLoading={updateLoading}
        onChange={setFormData}
        onSubmit={handleEditSubmit}
        submitLabel="Saving"
      />

      {/* DELETE TEAM MODAL */}
      <DeleteTeamModal
        isOpen={isDeleteOpen}
        onClose={() => !deleteLoading && setIsDeleteOpen(false)}
        teamName={selectedTeam?.name}
        isLoading={deleteLoading}
        onConfirm={handleDeleteConfirm}
      />

      {/* REGISTER NEW AGENT MODAL */}
      <AgentRegistrationForm
        isOpen={isRegisterOpen}
        onClose={() => !registerLoading && setIsRegisterOpen(false)}
        registerForm={registerForm}
        registerErrors={registerErrors}
        isLoading={registerLoading}
        teams={teams}
        onChange={setRegisterForm}
        onSubmit={handleRegisterSubmit}
      />
    </div>
  );
}
