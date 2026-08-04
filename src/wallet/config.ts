import {
  type Config,
  type CreateConnectorFn,
  createConfig,
  http,
} from "wagmi";
import { injected, walletConnect } from "wagmi/connectors";
import { confluxESpaceTestnet } from "./chains";

const defaultRpcUrl = "https://evmtestnet.confluxrpc.com";

export interface CreateWalletConfigOptions {
  readonly rpcUrl?: string;
  readonly walletConnectProjectId?: string;
}

export function createWalletConfig(
  options: CreateWalletConfigOptions = {},
): Config {
  const rpcUrl = options.rpcUrl?.trim() || defaultRpcUrl;
  const walletConnectProjectId = options.walletConnectProjectId?.trim();
  const connectors: CreateConnectorFn[] = [
    injected({
      shimDisconnect: true,
    }),
  ];

  if (walletConnectProjectId) {
    connectors.push(
      walletConnect({
        projectId: walletConnectProjectId,
        showQrModal: true,
      }),
    );
  }

  return createConfig({
    chains: [confluxESpaceTestnet],
    connectors,
    multiInjectedProviderDiscovery: true,
    ssr: false,
    transports: {
      [confluxESpaceTestnet.id]: http(rpcUrl),
    },
  });
}

export const wagmiConfig = createWalletConfig({
  rpcUrl: import.meta.env.VITE_CONFLUX_ESPACE_RPC_URL,
  walletConnectProjectId: import.meta.env.VITE_WALLETCONNECT_PROJECT_ID,
});
