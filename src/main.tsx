import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { PortalProviders } from "./providers";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PortalProviders>
      <App />
    </PortalProviders>
  </StrictMode>,
);
