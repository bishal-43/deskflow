import { describe, it, expect } from "vitest";
import { render, screen } from "../../test-utils";
import Table from "@/components/ui/Table";

describe("Table Component", () => {
  const columns = [
    { key: "name", header: "Name" },
    { key: "role", header: "Role", render: (val) => <strong>{val}</strong> },
  ];

  const data = [
    { id: 1, name: "Alice", role: "Developer" },
    { id: 2, name: "Bob", role: "Designer" },
  ];

  it("renders headers and table rows correctly", () => {
    render(<Table columns={columns} data={data} />);
    expect(screen.getByText("Name")).toBeInTheDocument();
    expect(screen.getByText("Role")).toBeInTheDocument();
    expect(screen.getByText("Alice")).toBeInTheDocument();
    expect(screen.getByText("Bob")).toBeInTheDocument();
  });

  it("uses column render function if provided", () => {
    render(<Table columns={columns} data={data} />);
    const roleCell = screen.getByText("Developer");
    expect(roleCell.tagName).toBe("STRONG");
  });

  it("shows empty message when data is empty", () => {
    render(<Table columns={columns} data={[]} emptyMessage="Nothing here" />);
    expect(screen.getByText("Nothing here")).toBeInTheDocument();
  });
});
