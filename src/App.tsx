import { portalApps } from "./apps";

export function App() {
  return (
    <main className="portal-shell">
      <header className="portal-header">
        <p className="eyebrow">Conflux Ecosystem</p>
        <h1>Integrated Portal</h1>
      </header>

      <div className="portal-content">
        {portalApps.map((app) => (
          <section
            className={`portal-section${
              app.id === "storage-scan" ? " portal-section--wide" : ""
            }`}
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
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </section>
        ))}
      </div>
    </main>
  );
}
