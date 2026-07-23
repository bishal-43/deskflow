import { useState } from "react";
import { LuInfo } from "react-icons/lu";

import PageTitle from "@/components/layout/PageTitle";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { showToast } from "@/components/ui/Toast";import "@/pages/employee/Dashboard/Dashboard.css";
import "./Dashboard.css";

const CATEGORY_ROUTING = [
  { category: "Technical", team: "Platform Team" },
  { category: "Billing", team: "Finance Support" },
  { category: "Account Access", team: "Identity Team" },
  { category: "Feature Request", team: "Product Ops" },
  { category: "General", team: "General Support" },
];

export default function AdminDashboard() {
  const [slaHours, setSlaHours] = useState([
    { id: "urgent", label: "Urgent", response: "1h", resolution: "4h", color: "#dc2626" },
    { id: "high", label: "High", response: "4h", resolution: "1d", color: "#f59e0b" },
    { id: "medium", label: "Medium", response: "8h", resolution: "3d", color: "#16a34a" },
    { id: "low", label: "Low", response: "1d", resolution: "5d", color: "#64748b" },
  ]);

  const handleSlaChange = (id, field, value) => {
    setSlaHours((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleSave = () => {
    showToast.success("SLA & Routing settings saved successfully.");
  };

  return (
    <div className="admin-sla-dashboard">
      {/* Header with PageTitle and Save button */}
      <div className="admin-header-row">
        <PageTitle
          title="SLA & Routing"
          subtitle="Changes apply immediately to new and in-flight tickets"
        />
        <Button onClick={handleSave} variant="secondary">
          Save changes
        </Button>
      </div>

      {/* SLA Advisor Alert Box */}
      <div className="sla-alert-box">
        <LuInfo className="sla-alert-icon" />
        <p className="sla-alert-text">
          Editing SLA hours re-times every open ticket at that priority — breach warnings recalculate on save.
        </p>
      </div>

      {/* Settings Grid */}
      <div className="dashboard-grid">
        {/* SLA Hours Card */}
        <Card title="SLA HOURS BY PRIORITY" padding="sm">
          <div className="table-wrapper">
            <table className="table sla-table">
              <thead>
                <tr>
                  <th>PRIORITY</th>
                  <th>RESPONSE</th>
                  <th>RESOLUTION</th>
                </tr>
              </thead>
              <tbody>
                {slaHours.map((item) => (
                  <tr key={item.id} className="sla-row-default">
                    <td>
                      <div className="sla-priority-container">
                        <span
                          className="sla-priority-dot"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="sla-priority-label">{item.label}</span>
                      </div>
                    </td>
                    <td>
                      <input
                        type="text"
                        className="input sla-hours-input"
                        value={item.response}
                        onChange={(e) => handleSlaChange(item.id, "response", e.target.value)}
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        className="input sla-hours-input"
                        value={item.resolution}
                        onChange={(e) => handleSlaChange(item.id, "resolution", e.target.value)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Category routing Card */}
        <Card title="CATEGORY → TEAM ROUTING" padding="sm">
          <div className="table-wrapper">
            <table className="table sla-table">
              <thead>
                <tr>
                  <th>CATEGORY</th>
                  <th>ROUTES TO</th>
                </tr>
              </thead>
              <tbody>
                {CATEGORY_ROUTING.map((item) => (
                  <tr key={item.category} className="sla-row-default">
                    <td className="sla-category-name">{item.category}</td>
                    <td>
                      <span className="routing-badge">{item.team}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
