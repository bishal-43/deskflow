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

  server: {
    proxy: {
      // All /api requests proxy through Vite to the deployed backend.
      // This avoids CORS in local development — the browser talks to
      // localhost:5173, Vite forwards to the EC2 server-to-server.
      "/api": {
        target: "http://54.252.173.75:8080",
        changeOrigin: true,
      },
    },
  },
});
