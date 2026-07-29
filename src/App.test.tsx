import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "./App";
import { portalApps } from "./apps";

describe("App", () => {
  it("renders every application iframe at the same time", () => {
    render(<App />);

    for (const app of portalApps) {
      const frame = screen.getByTitle(app.label);

      expect(frame).toHaveAttribute("src", app.url);
      expect(frame).not.toHaveAttribute("hidden");
    }
  });

  it("does not render application switching buttons", () => {
    render(<App />);

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("places Storage Scan in the full-width grid row", () => {
    render(<App />);

    const onlinePortal = screen.getByTitle("Online Portal").closest("section");
    const confluxScan = screen.getByTitle("Conflux Scan").closest("section");
    const storageScan = screen.getByTitle("Storage Scan").closest("section");

    expect(onlinePortal).not.toHaveClass("portal-section--wide");
    expect(confluxScan).not.toHaveClass("portal-section--wide");
    expect(storageScan).toHaveClass("portal-section--wide");
  });

  it("provides a safe new-window link and iframe policy for each application", () => {
    render(<App />);

    for (const app of portalApps) {
      const link = screen.getByRole("link", {
        name: `Open ${app.label} in new window`,
      });
      const frame = screen.getByTitle(app.label);

      expect(link).toHaveAttribute("href", app.url);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
      expect(frame).toHaveAttribute(
        "referrerpolicy",
        "strict-origin-when-cross-origin",
      );
    }
  });
});
