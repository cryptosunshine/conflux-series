import { useState } from "react";
import { portalApps, type PortalAppId } from "./apps";

const initialReloadVersions: Record<PortalAppId, number> = {
  "online-portal": 0,
  "conflux-scan": 0,
  "storage-scan": 0,
};

export function App() {
  const [activeId, setActiveId] = useState<PortalAppId>("online-portal");
  const [loadedIds, setLoadedIds] = useState<PortalAppId[]>(["online-portal"]);
  const [reloadVersions, setReloadVersions] = useState(initialReloadVersions);

  const activeApp = portalApps.find((app) => app.id === activeId)!;

  function selectApp(id: PortalAppId) {
    setActiveId(id);
    setLoadedIds((current) =>
      current.includes(id) ? current : [...current, id],
    );
  }

  function refreshActiveApp() {
    setReloadVersions((current) => ({
      ...current,
      [activeId]: current[activeId] + 1,
    }));
  }

  function openActiveApp() {
    window.open(activeApp.url, "_blank", "noopener,noreferrer");
  }

  return (
    <main className="portal-shell">
      <header className="portal-header">
        <div>
          <p className="eyebrow">Conflux Ecosystem</p>
          <h1>Integrated Portal</h1>
        </div>
        <div className="portal-actions">
          <button type="button" onClick={refreshActiveApp}>
            Refresh
          </button>
          <button type="button" onClick={openActiveApp}>
            Open in new window
          </button>
        </div>
      </header>

      <nav className="app-tabs" aria-label="Applications">
        {portalApps.map((app) => (
          <button
            type="button"
            key={app.id}
            aria-pressed={activeId === app.id}
            onClick={() => selectApp(app.id)}
          >
            {app.label}
          </button>
        ))}
      </nav>

      <section className="frame-stage" aria-label={`${activeApp.label} view`}>
        {portalApps
          .filter((app) => loadedIds.includes(app.id))
          .map((app) => {
            const isActive = app.id === activeId;
            return (
              <iframe
                key={`${app.id}-${reloadVersions[app.id]}`}
                title={app.label}
                src={app.url}
                hidden={!isActive}
                aria-hidden={!isActive}
                referrerPolicy="strict-origin-when-cross-origin"
              />
            );
          })}
      </section>
    </main>
  );
}
