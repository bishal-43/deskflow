import { useEffect, useState } from "react";

import Loader from "@/components/ui/Loader";
import { fetchEmployeeTickets } from "@/services/ticketService";
import MyTicketsView from "./MyTicketsView";

import "./Dashboard.css";

export default function EmployeeDashboard() {
  const [tickets, setTickets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load tickets on mount
  useEffect(() => {
    fetchEmployeeTickets().then((data) => {
      setTickets(data);
      setIsLoading(false);
    });
  }, []);

  if (isLoading) {
    return <Loader label="Refreshing dashboard data..." />;
  }

  return <MyTicketsView tickets={tickets} />;
}
