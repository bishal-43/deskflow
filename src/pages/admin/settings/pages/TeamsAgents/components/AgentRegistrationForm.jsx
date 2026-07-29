import PropTypes from "prop-types";
import Modal from "@/components/ui/Modal";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

export default function AgentRegistrationForm({
  isOpen,
  onClose,
  registerForm,
  registerErrors,
  isLoading,
  teams,
  onChange,
  onSubmit,
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !isLoading && onClose()}
      title="Register New Agent"
    >
      <form onSubmit={onSubmit} className="teams-agents__form">
        <Input
          id="agent-first-name"
          label="First Name"
          placeholder="Jane"
          value={registerForm.firstName}
          onChange={(e) => onChange({ ...registerForm, firstName: e.target.value })}
          error={registerErrors.firstName}
          required
          disabled={isLoading}
        />

        <Input
          id="agent-last-name"
          label="Last Name"
          placeholder="Doe"
          value={registerForm.lastName}
          onChange={(e) => onChange({ ...registerForm, lastName: e.target.value })}
          error={registerErrors.lastName}
          required
          disabled={isLoading}
        />

        <Input
          id="agent-email"
          label="Email"
          type="email"
          placeholder="jane.doe@example.com"
          value={registerForm.email}
          onChange={(e) => onChange({ ...registerForm, email: e.target.value })}
          error={registerErrors.email}
          required
          disabled={isLoading}
        />

        <Input
          id="agent-password"
          label="Password"
          type="password"
          placeholder="Min 8 characters"
          value={registerForm.password}
          onChange={(e) => onChange({ ...registerForm, password: e.target.value })}
          error={registerErrors.password}
          required
          disabled={isLoading}
        />

        <Input
          id="agent-code"
          label="Employee Code (Optional)"
          placeholder="e.g. AGENT-001"
          value={registerForm.employeeCode}
          onChange={(e) => onChange({ ...registerForm, employeeCode: e.target.value })}
          disabled={isLoading}
        />

        <div>
          <label style={{ display: "block", marginBottom: "var(--space-xs)", fontSize: "var(--font-size-sm)", fontWeight: "500" }}>
            Initial Team Assignment (Optional)
          </label>
          <select
            value={registerForm.teamId}
            onChange={(e) => onChange({ ...registerForm, teamId: e.target.value })}
            disabled={isLoading}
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
          <Button variant="outline" disabled={isLoading} onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={isLoading}>
            {isLoading ? "Registering..." : "Register Agent"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

AgentRegistrationForm.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  registerForm: PropTypes.object.isRequired,
  registerErrors: PropTypes.object.isRequired,
  isLoading: PropTypes.bool.isRequired,
  teams: PropTypes.array.isRequired,
  onChange: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
};
