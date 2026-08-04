import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useCallback, useEffect, useRef } from "react";
import { useAccount, useChainId } from "wagmi";
import { portalApps } from "./apps";
import type { PortalApp, PortalAppId } from "./apps";
import { broadcastWalletState } from "./wallet/sync";

export function App() {
  const frameRefs = useRef<Partial<Record<PortalAppId, HTMLIFrameElement | null>>>({});
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const syncWalletState = useCallback(
    (app: PortalApp, frame: HTMLIFrameElement | null = frameRefs.current[app.id] ?? null) => {
      broadcastWalletState(frame, app.url, {
        address,
        chainId,
        isConnected,
      });
    },
    [address, chainId, isConnected],
  );

  useEffect(() => {
    for (const app of portalApps) {
      syncWalletState(app);
    }
  }, [syncWalletState]);

  return (
    <div className="portal-shell" id="portal-top">
      <header className="portal-header">
        <div className="portal-header__identity">
          <p className="eyebrow">Conflux Ecosystem</p>
          <h1>Integrated Portal</h1>
        </div>
        <div className="portal-header__wallet" data-testid="wallet-connector">
          <ConnectButton showBalance={false} />
        </div>
      </header>

      <main className="portal-content">
        {portalApps.map((app) => (
          <section
            className={`portal-section${
              app.id === "storage-scan" ? " portal-section--wide" : ""
            }`}
            id={app.id}
            key={app.id}
          >
            <header className="section-header">
              <h2>{app.label}</h2>
              <a
                href={app.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${app.label} in new window`}
              >
                Open in new window
              </a>
            </header>
            <iframe
              title={app.label}
              src={app.url}
              ref={(frame) => {
                frameRefs.current[app.id] = frame;
              }}
              onLoad={(event) => syncWalletState(app, event.currentTarget)}
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </section>
        ))}
      </main>

      <nav className="portal-shortcuts" aria-label="Portal sections">
        <ol>
          {portalApps.map((app, index) => (
            <li key={app.id}>
              <a className="portal-shortcut" href={`#${app.id}`}>
                <span className="shortcut-index" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>{app.navLabel}</span>
              </a>
            </li>
          ))}
          <li>
            <a className="portal-shortcut" href="#portal-top">
              <span className="shortcut-index" aria-hidden="true">
                ↑
              </span>
              <span>Back to Top</span>
            </a>
          </li>
        </ol>
      </nav>

      <footer className="portal-footer">
        <strong>Conflux Integrated Portal</strong>
        <p>
          Connected services remain operated by their respective applications.
        </p>
      </footer>
    </div>
  );
}
