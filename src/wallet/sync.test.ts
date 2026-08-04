import { describe, expect, it } from "vitest";
import { buildWalletStateMessage } from "./sync";

describe("Portal wallet state message", () => {
  it("includes the connected account and chain", () => {
    expect(
      buildWalletStateMessage({
        address: "0x0000000000000000000000000000000000000071",
        chainId: 71,
        isConnected: true,
      }),
    ).toEqual({
      type: "PORTAL_WALLET_STATE",
      version: 1,
      status: "connected",
      address: "0x0000000000000000000000000000000000000071",
      chainId: 71,
    });
  });

  it("does not leak a stale account after disconnect", () => {
    expect(
      buildWalletStateMessage({
        address: "0x0000000000000000000000000000000000000071",
        chainId: 71,
        isConnected: false,
      }),
    ).toEqual({
      type: "PORTAL_WALLET_STATE",
      version: 1,
      status: "disconnected",
    });
  });
});
