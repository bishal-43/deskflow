import { useState } from "react";
import PageTitle from "@/components/layout/PageTitle";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { useAgents } from "./useAgents";
import AgentTable from "./AgentTable";
import AddAgentModal from "./AddAgentModal";

import "@/pages/employee/Dashboard/Dashboard.css";
import "./Teams.css";

export default function AdminTeams() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { agents, isLoading, isError, error, refetch, createAgent, isCreating } = useAgents();

  return (
    <div className="admin-teams-page">
      <div className="admin-header-row">
        <PageTitle
          title="Teams & Agents"
          subtitle="Manage your agent roster, assignments, and active availability."
        />
        <Button onClick={() => setIsModalOpen(true)} variant="secondary">
          + Add agent
        </Button>
      </div>

      <Card padding="sm">
        <AgentTable
          agents={agents}
          isLoading={isLoading}
          isError={isError}
          error={error}
          onRetry={refetch}
        />
      </Card>

      <AddAgentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAdd={createAgent}
        isSubmitting={isCreating}
      />
    </div>
  );
}
