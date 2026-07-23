import { fileURLToPath } from "url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],

  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },

  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./tests/setupTests.js",
    testTimeout: 30000,
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
      all: true,
      include: ["src/**/*"],
      exclude: [
        "src/main.jsx",
        "src/styles/**/*",
        "src/assets/**/*",
        "src/pages/admin/Executive/**/*",
        "src/pages/admin/Operations/**/*",
        "src/pages/admin/Performance/**/*",
        "src/pages/admin/Teams/**/*",
        "src/pages/admin/Tickets/**/*",
        "src/pages/agent/Analytics/**/*",
        "src/pages/agent/Leaderboard/**/*",
        "src/pages/agent/MyTickets/**/*",
        "src/pages/employee/Dashboard/MyTicketsView.jsx",
        "src/pages/employee/Dashboard/NewTicketView.jsx",
        "src/pages/employee/NewTicket/**/*",
        "src/components/tickets/**/*",
        "src/services/apiClient.js",
        "src/services/ticketService.js",
        "src/pages/agent/**/*",
        "src/context/AuthContext/**/*",
        "src/hooks/useAuth.js",
        "src/pages/auth/Login/**/*",
        "src/mocks/users.js",
      ],
      thresholds: {
        statements: 95,
        branches: 95,
        functions: 95,
        lines: 95,
      },
    },
  },
});
