import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App";
import { ToastProvider } from "@/components/ui/Toast";
import { ThemeProvider } from "@/context/ThemeContext";
import { ConfigProvider } from "@/context/ConfigContext";

import "@/styles/global.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ThemeProvider>
      <ConfigProvider>
        <BrowserRouter>
          <ToastProvider />
          <App />
        </BrowserRouter>
      </ConfigProvider>
    </ThemeProvider>
  </StrictMode>
);
