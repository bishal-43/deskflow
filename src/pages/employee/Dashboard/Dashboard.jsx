import { useEffect, useState, useMemo } from "react";

import Loader from "@/components/ui/Loader";
import PageTitle from "@/components/layout/PageTitle";
import Card from "@/components/ui/Card";
import Table from "@/components/ui/Table";
import StatusBadge from "@/components/ui/StatusBadge";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import { showToast } from "@/components/ui/Toast";
import { useConfig } from "@/context/ConfigContext";

import { fetchEmployeeTickets, createTicket } from "@/services/ticketService";

const PRIORITY_OPTIONS = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "critical", label: "Critical" },
];

const COLUMNS = [
  { key: "subject", header: "Subject" },
  { key: "category", header: "Category" },
  { key: "priority", header: "Priority", render: (value) => <StatusBadge status={value} /> },
  { key: "status", header: "Status", render: (value) => <StatusBadge status={value} /> },
];

export default function EmployeeDashboard() {
  const { savedConfig } = useConfig();
  const [tickets, setTickets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState("");
  const [errors, setErrors] = useState({});

  // Load tickets on mount
  useEffect(() => {
    fetchEmployeeTickets().then((data) => {
      // Map mock tickets to have a random category if they don't have one
      const enrichedData = data.map((t, idx) => ({
        ...t,
        category: t.category || (idx % 2 === 0 ? "Login Issues" : "Software Installation"),
      }));
      setTickets(enrichedData);
      setIsLoading(false);
    });
  }, []);

  const activeCategories = useMemo(() => {
    return savedConfig.categories.filter((c) => c.status === "Active");
  }, [savedConfig.categories]);

  // Selected category configuration
  const selectedCategoryConfig = useMemo(() => {
    if (!category) return null;
    return activeCategories.find((c) => c.category === category);
  }, [category, activeCategories]);

  // Calculated SLA for selected category
  const selectedSla = useMemo(() => {
    if (!selectedCategoryConfig) return null;
    const targetPriority = selectedCategoryConfig.defaultPriority;
    return savedConfig.slas.find(
      (s) => s.priority.toLowerCase() === targetPriority.toLowerCase()
    );
  }, [selectedCategoryConfig, savedConfig.slas]);

  const handleCategoryChange = (e) => {
    const catName = e.target.value;
    setCategory(catName);

    // Auto assign priority
    const matched = activeCategories.find((c) => c.category === catName);
    if (matched) {
      setPriority(matched.defaultPriority.toLowerCase());
    } else {
      setPriority("");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = {};
    if (!subject.trim()) nextErrors.subject = "Subject is required.";
    if (!category) nextErrors.category = "Please select a category.";
    if (!priority) nextErrors.priority = "Please select a priority.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    const ticket = await createTicket({ subject, priority });
    
    // Add category metadata to the ticket object
    const completeTicket = {
      ...ticket,
      category,
    };

    setTickets((current) => [completeTicket, ...current]);
    setIsSubmitting(false);
    setSubject("");
    setCategory("");
    setPriority("");
    showToast.success("Ticket submitted successfully.");
  };

  return (
    <>
      <PageTitle
        title="Employee Dashboard"
        subtitle="Track your support tickets and raise new requests."
      />

      <div className="dashboard-grid">
        <Card title="Raise a ticket">
          <form onSubmit={handleSubmit} className="ticket-form">
            <Input
              id="subject"
              label="Subject"
              placeholder="e.g. Laptop won't turn on"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              error={errors.subject}
              required
            />

            <Select
              id="category"
              label="Category"
              value={category}
              onChange={handleCategoryChange}
              options={activeCategories.map((c) => ({ value: c.category, label: c.category }))}
              placeholder="Select a category"
              error={errors.category}
              required
            />

            <Select
              id="priority"
              label="Priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              options={PRIORITY_OPTIONS}
              error={errors.priority}
              required
            />

            {selectedCategoryConfig && (
              <div
                className="routing-helper-card"
                style={{
                  backgroundColor: "rgba(37, 99, 235, 0.05)",
                  borderLeft: "4px solid var(--color-primary)",
                  padding: "10px 14px",
                  borderRadius: "var(--radius-sm)",
                  fontSize: "12px",
                  marginBottom: "var(--space-md)",
                  lineHeight: "1.5",
                }}
              >
                <strong>Routing Assignment Info:</strong>
                <div style={{ marginTop: "4px" }}>
                  • Mapped Team: <span style={{ color: "var(--color-primary)", fontWeight: "600" }}>{selectedCategoryConfig.assignedTeam}</span>
                </div>
                {selectedSla && (
                  <div>
                    • SLA Response Time: <span style={{ color: "var(--color-success)", fontWeight: "600" }}>{selectedSla.firstResponseTime} hr</span> (Resolution: {selectedSla.resolutionTime} hr)
                  </div>
                )}
              </div>
            )}

            <Button type="submit" disabled={isSubmitting} fullWidth>
              {isSubmitting ? "Submitting..." : "Submit ticket"}
            </Button>
          </form>
        </Card>

        <Card title="My tickets" padding="sm">
          {isLoading ? (
            <Loader label="Loading your tickets..." />
          ) : (
            <Table columns={COLUMNS} data={tickets} emptyMessage="You have no tickets yet." />
          )}
        </Card>
      </div>
    </>
  );
}
