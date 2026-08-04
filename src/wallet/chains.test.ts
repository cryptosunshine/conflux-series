import { describe, expect, it } from "vitest";
import { confluxESpaceTestnet } from "./chains";

describe("Conflux eSpace testnet", () => {
  it("uses the chain and RPC metadata required by the local apps", () => {
    expect(confluxESpaceTestnet.id).toBe(71);
    expect(confluxESpaceTestnet.nativeCurrency.symbol).toBe("CFX");
    expect(confluxESpaceTestnet.rpcUrls.default.http).toContain(
      "https://evmtestnet.confluxrpc.com",
    );
    expect(confluxESpaceTestnet.blockExplorers?.default.url).toBe(
      "https://evmtestnet.confluxscan.org",
    );
  });
});
