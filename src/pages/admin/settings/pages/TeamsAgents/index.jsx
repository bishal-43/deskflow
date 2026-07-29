import { useState, useEffect, useMemo } from "react";
import {
  LuUsers,
  LuPlus,
  LuCircleAlert,
  LuUserPlus,
  LuUserCheck,
} from "react-icons/lu";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import StatusBadge from "@/components/ui/StatusBadge";
import Table from "@/components/ui/Table";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Modal from "@/components/ui/Modal";
import { showToast } from "@/components/ui/Toast";
import * as teamService from "@/services/teamService";
import * as userService from "@/services/userService";
import "./TeamsAgents.css";

const STATUS_OPTIONS = [
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
];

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
      // Handle error codes (400, 409, etc.)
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
      // Refresh current team members view in case they were registered directly into the active team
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
    // This API is missing, so this method is speculative / disabled in UI
    if (!selectedAgentForAssign || !selectedTeamForAssign) return;
    setAssignmentSaving(true);
    try {
      await userService.assignUserToTeam(selectedAgentForAssign, selectedTeamForAssign);
      showToast.success("Agent assigned successfully.");
      // Refresh the currently active team members list if it matches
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

  const teamColumns = useMemo(
    () => [
      { key: "name", header: "Team Name" },
      {
        key: "status",
        header: "Status",
        render: (value) => <StatusBadge status={value || "ACTIVE"} />,
      },
      {
        key: "id",
        header: "Actions",
        render: (id, row) => (
          <div className="teams-agents__row-actions">
            <Button size="sm" variant="outline" onClick={(e) => openEditModal(row, e)} disabled={isLoading}>
              Edit
            </Button>
            <Button size="sm" variant="danger" onClick={(e) => openDeleteModal(row, e)} disabled={isLoading}>
              Delete
            </Button>
          </div>
        ),
      },
    ],
    [isLoading]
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
        {/* Left Side: Support Teams Card */}
        <div className="teams-agents__col">
          <Card title="Support Teams & Triage Queues">
            <p className="teams-agents__desc">
              Select a team to view assigned members and options.
            </p>

            {isLoading ? (
              renderSkeletonTable(4, 3)
            ) : teams.length === 0 ? (
              <div className="teams-agents__empty-state">
                <div className="teams-agents__empty-illustration">
                  <LuUsers className="teams-agents__empty-icon" />
                </div>
                <h3 className="teams-agents__empty-title">No teams found</h3>
                <p className="teams-agents__empty-text">
                  Define assignment groups and specify default triage priorities.
                </p>
                <Button size="sm" variant="primary" onClick={openCreateModal} className="teams-agents__empty-action">
                  <LuPlus className="btn-icon" /> Create Team
                </Button>
              </div>
            ) : (
              <div className="teams-agents__table-interactive">
                <table className="teams-agents__custom-table">
                  <thead>
                    <tr>
                      <th>Team Name</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {teams.map((team) => (
                      <tr
                        key={team.id}
                        onClick={() => setSelectedTeam(team)}
                        className={`teams-agents__row-clickable ${
                          selectedTeam?.id === team.id ? "teams-agents__row-clickable--active" : ""
                        }`}
                      >
                        <td>
                          <div style={{ fontWeight: "500" }}>{team.name}</div>
                          <div style={{ fontSize: "var(--font-size-xs)", color: "var(--color-text-secondary)" }}>
                            {team.description || "No description"}
                          </div>
                        </td>
                        <td>
                          <StatusBadge status={team.status || "ACTIVE"} />
                        </td>
                        <td>
                          <div className="teams-agents__row-actions" onClick={(e) => e.stopPropagation()}>
                            <Button size="sm" variant="outline" onClick={(e) => openEditModal(team, e)}>
                              Edit
                            </Button>
                            <Button size="sm" variant="danger" onClick={(e) => openDeleteModal(team, e)}>
                              Delete
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>

        {/* Right Side: Team Members & Assignment Panel */}
        <div className="teams-agents__col">
          {selectedTeam ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-lg)" }}>
              {/* Team Members Card */}
              <Card title={`Members: ${selectedTeam.name}`}>
                {membersLoading ? (
                  <div style={{ padding: "var(--space-md)", textAlign: "center" }}>Loading members...</div>
                ) : membersError ? (
                  <div className="teams-agents__callout-info">
                    <LuCircleAlert style={{ marginRight: "var(--space-xs)" }} />
                    <span>{membersError}</span>
                  </div>
                ) : teamMembers.length === 0 ? (
                  <div style={{ padding: "var(--space-lg)", textAlign: "center", color: "var(--color-text-secondary)" }}>
                    No members assigned to this team.
                  </div>
                ) : (
                  <ul className="teams-agents__members-list">
                    {teamMembers.map((member) => (
                      <li key={member.id} className="teams-agents__members-item">
                        <div>
                          <strong>{member.firstName} {member.lastName}</strong>
                          <div style={{ fontSize: "var(--font-size-xs)", color: "var(--color-text-secondary)" }}>{member.email}</div>
                        </div>
                        <StatusBadge status={member.status || "ACTIVE"} />
                      </li>
                    ))}
                  </ul>
                )}
              </Card>

              {/* Agent Assignment Card */}
              <Card title="Assign Agent to Team">
                <form onSubmit={handleAssignAgentSubmit} className="teams-agents__form">
                  <div>
                    <label style={{ display: "block", marginBottom: "var(--space-xs)", fontSize: "var(--font-size-sm)", fontWeight: "500" }}>
                      Select Agent
                    </label>
                    <select
                      value={selectedAgentForAssign}
                      onChange={(e) => setSelectedAgentForAssign(e.target.value)}
                      disabled={agentsLoading || !!agentsError}
                      className="teams-agents__select-input"
                    >
                      <option value="">-- Choose Agent --</option>
                      {agents.map((agent) => (
                        <option key={agent.id} value={agent.id}>
                          {agent.firstName} {agent.lastName} ({agent.email})
                        </option>
                      ))}
                    </select>
                    {agentsError && (
                      <div style={{ fontSize: "var(--font-size-xs)", color: "var(--color-text-secondary)", marginTop: "2px" }}>
                        ({agentsError})
                      </div>
                    )}
                  </div>

                  <div>
                    <label style={{ display: "block", marginBottom: "var(--space-xs)", fontSize: "var(--font-size-sm)", fontWeight: "500" }}>
                      Target Support Team
                    </label>
                    <select
                      value={selectedTeamForAssign}
                      onChange={(e) => setSelectedTeamForAssign(e.target.value)}
                      className="teams-agents__select-input"
                    >
                      <option value="">-- Choose Team --</option>
                      {teams.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "var(--space-xs)" }}>
                    <Button
                      type="submit"
                      variant="primary"
                      disabled={assignmentSaving || !selectedAgentForAssign || !selectedTeamForAssign}
                    >
                      {assignmentSaving ? "Saving..." : "Save Assignment"}
                    </Button>
                  </div>
                </form>
              </Card>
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
      <Modal
        isOpen={isCreateOpen}
        onClose={() => !createLoading && setIsCreateOpen(false)}
        title="Create Support Team"
      >
        <form onSubmit={handleCreateSubmit} className="teams-agents__form">
          <Input
            id="team-name-create"
            label="Team Name"
            placeholder="e.g. Database Administrators"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            error={formErrors.name}
            required
            disabled={createLoading}
          />

          <Input
            id="team-desc-create"
            label="Description"
            placeholder="Provide a summary of team responsibilities"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            error={formErrors.description}
            disabled={createLoading}
          />

          <Select
            id="team-status-create"
            label="Status"
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            options={STATUS_OPTIONS}
            required
            disabled={createLoading}
          />

          <div className="modal-form-actions">
            <Button variant="outline" disabled={createLoading} onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={createLoading}>
              {createLoading ? "Creating..." : "Create Team"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* EDIT TEAM MODAL */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => !updateLoading && setIsEditOpen(false)}
        title="Edit Support Team"
      >
        <form onSubmit={handleEditSubmit} className="teams-agents__form">
          <Input
            id="team-name-edit"
            label="Team Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            error={formErrors.name}
            required
            disabled={updateLoading}
          />

          <Input
            id="team-desc-edit"
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            error={formErrors.description}
            disabled={updateLoading}
          />

          <Select
            id="team-status-edit"
            label="Status"
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            options={STATUS_OPTIONS}
            required
            disabled={updateLoading}
          />

          <div className="modal-form-actions">
            <Button variant="outline" disabled={updateLoading} onClick={() => setIsEditOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={updateLoading}>
              {updateLoading ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* DELETE TEAM MODAL */}
      <Modal
        isOpen={isDeleteOpen}
        onClose={() => !deleteLoading && setIsDeleteOpen(false)}
        title="Delete Support Team"
      >
        <div className="teams-agents__delete-modal-body">
          <p>
            Are you sure you want to delete the support team{" "}
            <strong>{selectedTeam?.name}</strong>?
          </p>
          <p className="teams-agents__delete-warning">
            This operation will disconnect any mapped agents and cannot be undone.
          </p>

          <div className="modal-form-actions">
            <Button variant="outline" disabled={deleteLoading} onClick={() => setIsDeleteOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" disabled={deleteLoading} onClick={handleDeleteConfirm}>
              {deleteLoading ? "Deleting..." : "Delete Team"}
            </Button>
          </div>
        </div>
      </Modal>

      {/* REGISTER NEW AGENT MODAL */}
      <Modal
        isOpen={isRegisterOpen}
        onClose={() => !registerLoading && setIsRegisterOpen(false)}
        title="Register New Agent"
      >
        <form onSubmit={handleRegisterSubmit} className="teams-agents__form">
          <Input
            id="agent-first-name"
            label="First Name"
            placeholder="Jane"
            value={registerForm.firstName}
            onChange={(e) => setRegisterForm({ ...registerForm, firstName: e.target.value })}
            error={registerErrors.firstName}
            required
            disabled={registerLoading}
          />

          <Input
            id="agent-last-name"
            label="Last Name"
            placeholder="Doe"
            value={registerForm.lastName}
            onChange={(e) => setRegisterForm({ ...registerForm, lastName: e.target.value })}
            error={registerErrors.lastName}
            required
            disabled={registerLoading}
          />

          <Input
            id="agent-email"
            label="Email"
            type="email"
            placeholder="jane.doe@example.com"
            value={registerForm.email}
            onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
            error={registerErrors.email}
            required
            disabled={registerLoading}
          />

          <Input
            id="agent-password"
            label="Password"
            type="password"
            placeholder="Min 8 characters"
            value={registerForm.password}
            onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
            error={registerErrors.password}
            required
            disabled={registerLoading}
          />

          <Input
            id="agent-code"
            label="Employee Code (Optional)"
            placeholder="e.g. AGENT-001"
            value={registerForm.employeeCode}
            onChange={(e) => setRegisterForm({ ...registerForm, employeeCode: e.target.value })}
            disabled={registerLoading}
          />

          <div>
            <label style={{ display: "block", marginBottom: "var(--space-xs)", fontSize: "var(--font-size-sm)", fontWeight: "500" }}>
              Initial Team Assignment (Optional)
            </label>
            <select
              value={registerForm.teamId}
              onChange={(e) => setRegisterForm({ ...registerForm, teamId: e.target.value })}
              disabled={registerLoading}
              className="teams-agents__select-input"
            >
              <option value="">-- No Team --</option>
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div className="modal-form-actions">
            <Button variant="outline" disabled={registerLoading} onClick={() => setIsRegisterOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={registerLoading}>
              {registerLoading ? "Registering..." : "Register Agent"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
