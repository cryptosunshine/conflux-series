import { describe, expect, it } from "vitest";
import { createWalletConfig, wagmiConfig } from "./config";

describe("Portal wallet config", () => {
  it("supports an injected wallet on Conflux eSpace testnet by default", () => {
    expect(wagmiConfig.chains.map((chain) => chain.id)).toEqual([71]);
    expect(wagmiConfig.connectors.length).toBeGreaterThan(0);
  });

  it("adds WalletConnect only when a project ID is configured", () => {
    const configWithoutWalletConnect = createWalletConfig();
    const configWithWalletConnect = createWalletConfig({
      walletConnectProjectId: "local-poc-project-id",
    });

    expect(configWithWalletConnect.connectors.length).toBe(
      configWithoutWalletConnect.connectors.length + 1,
    );
  });
});
