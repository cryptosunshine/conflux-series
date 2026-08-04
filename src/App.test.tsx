import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "./App";
import { portalApps } from "./apps";
import { PortalProviders } from "./providers";

function renderPortal() {
  return render(
    <PortalProviders>
      <App />
    </PortalProviders>,
  );
}

describe("App", () => {
  it("renders every application iframe at the same time", () => {
    renderPortal();

    for (const app of portalApps) {
      const frame = screen.getByTitle(app.label);

      expect(frame).toHaveAttribute("src", app.url);
      expect(frame).not.toHaveAttribute("hidden");
    }
  });

  it("does not render application switching buttons", () => {
    renderPortal();

    expect(screen.getByRole("button", { name: "Connect Wallet" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /switch app/i })).not.toBeInTheDocument();
  });

  it("places Storage Scan in the full-width grid row", () => {
    renderPortal();

    const onlinePortal = screen.getByTitle("Online Portal").closest("section");
    const confluxScan = screen.getByTitle("Conflux Scan").closest("section");
    const storageScan = screen.getByTitle("Storage Scan").closest("section");

    expect(onlinePortal).not.toHaveClass("portal-section--wide");
    expect(confluxScan).not.toHaveClass("portal-section--wide");
    expect(storageScan).toHaveClass("portal-section--wide");
  });

  it("links the floating navigation to every application section", () => {
    renderPortal();

    const navigation = screen.getByRole("navigation", {
      name: "Portal sections",
    });
    const targets = [
      ["Online Portal Login", "#online-portal"],
      ["Conflux Scan", "#conflux-scan"],
      ["Storage Scan", "#storage-scan"],
    ] as const;

    for (const [label, href] of targets) {
      expect(
        within(navigation).getByRole("link", { name: label }),
      ).toHaveAttribute("href", href);
      expect(document.querySelector(href)).toBeInTheDocument();
    }
  });

  it("provides a top shortcut and Portal-owned footer", () => {
    renderPortal();

    expect(screen.getByRole("link", { name: "Back to Top" })).toHaveAttribute(
      "href",
      "#portal-top",
    );
    expect(document.getElementById("portal-top")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toHaveTextContent(
      "Conflux Integrated Portal",
    );
    expect(screen.getByRole("contentinfo")).toHaveTextContent(
      "Connected services remain operated by their respective applications.",
    );
  });

  it("provides a safe new-window link and iframe policy for each application", () => {
    renderPortal();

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

  it("renders the main-page wallet connector", () => {
    renderPortal();

    expect(screen.getByTestId("wallet-connector")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Connect Wallet" }),
    ).toBeInTheDocument();
  });
});
