import type { Address } from "viem";

export interface WalletStateInput {
  readonly address?: Address;
  readonly chainId?: number;
  readonly isConnected: boolean;
}

export type PortalWalletStateMessage =
  | {
      readonly type: "PORTAL_WALLET_STATE";
      readonly version: 1;
      readonly status: "connected";
      readonly address: Address;
      readonly chainId?: number;
    }
  | {
      readonly type: "PORTAL_WALLET_STATE";
      readonly version: 1;
      readonly status: "disconnected";
    };

export function buildWalletStateMessage(
  input: WalletStateInput,
): PortalWalletStateMessage {
  if (input.isConnected && input.address) {
    return {
      type: "PORTAL_WALLET_STATE",
      version: 1,
      status: "connected",
      address: input.address,
      ...(input.chainId === undefined ? {} : { chainId: input.chainId }),
    };
  }

  return {
    type: "PORTAL_WALLET_STATE",
    version: 1,
    status: "disconnected",
  };
}

export function broadcastWalletState(
  frame: HTMLIFrameElement | null,
  targetUrl: string,
  input: WalletStateInput,
): void {
  if (!frame?.contentWindow) {
    return;
  }

  frame.contentWindow.postMessage(
    buildWalletStateMessage(input),
    new URL(targetUrl, window.location.href).origin,
  );
}
