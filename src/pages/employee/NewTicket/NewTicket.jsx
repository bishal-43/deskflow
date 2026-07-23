import { useNavigate } from "react-router-dom";
import PageTitle from "@/components/layout/PageTitle";
import NewTicketView from "../Dashboard/NewTicketView";
import { createTicket } from "@/services/ticketService";
import { showToast } from "@/components/ui/Toast";

export default function NewTicket() {
  const navigate = useNavigate();

  const handleSubmitTicket = async (ticketData) => {
    try {
      await createTicket(ticketData);
      showToast.success("Your ticket has been submitted successfully.");
      navigate("/employee/dashboard");
    } catch (error) {
      console.error("Error creating ticket:", error);
      showToast.error("Failed to submit the ticket. Please try again.");
    }
  };

  return (
    <>
      <PageTitle
        title="Raise a Ticket"
        subtitle="Create a new support request for our IT team."
      />
      <div style={{ maxWidth: "800px" }}>
        <NewTicketView onSubmit={handleSubmitTicket} />
      </div>
    </>
  );
}
