import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";

describe("App", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("opens Online Portal by default and lazily keeps visited frames mounted", async () => {
    const user = userEvent.setup();
    render(<App />);

    const portalFrame = screen.getByTitle("Online Portal");
    expect(portalFrame).toHaveAttribute(
      "src",
      "https://onlineportal-dev.anchorx.org/",
    );
    expect(screen.queryByTitle("Conflux Scan")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Conflux Scan" }));

    expect(portalFrame).toHaveAttribute("hidden");
    expect(screen.getByTitle("Conflux Scan")).not.toHaveAttribute("hidden");

    await user.click(screen.getByRole("button", { name: "Storage Scan" }));

    expect(screen.getByTitle("Online Portal")).toBeInTheDocument();
    expect(screen.getByTitle("Conflux Scan")).toBeInTheDocument();
    expect(screen.getByTitle("Storage Scan")).not.toHaveAttribute("hidden");
  });

  it("reloads only the active frame", async () => {
    const user = userEvent.setup();
    render(<App />);
    const originalFrame = screen.getByTitle("Online Portal");

    await user.click(screen.getByRole("button", { name: "Refresh" }));

    expect(screen.getByTitle("Online Portal")).not.toBe(originalFrame);
  });

  it("opens the active application in a new window", async () => {
    const user = userEvent.setup();
    const open = vi.spyOn(window, "open").mockImplementation(() => null);
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Conflux Scan" }));
    await user.click(screen.getByRole("button", { name: "Open in new window" }));

    expect(open).toHaveBeenCalledWith(
      "https://www.confluxscan.org/",
      "_blank",
      "noopener,noreferrer",
    );
  });
});
