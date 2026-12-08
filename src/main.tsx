import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { registerSW } from "virtual:pwa-register";

import "@fontsource/jetbrains-mono/600.css";

import App from "./app/index.js";
import "./index.scss";

registerSW({ immediate: true });

async function bootstrap(): Promise<void> {
  if (import.meta.env.VITE_E2E === "true") {
    const { installE2eFakes } = await import(
      "./shared/services/e2e/installE2eFakes.js"
    );
    installE2eFakes();
  }

  const root = document.getElementById("root");
  if (!root) {
    throw new Error("Root element #root not found");
  }

  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void bootstrap();
