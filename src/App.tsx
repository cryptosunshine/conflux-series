import { portalApps } from "./apps";

export function App() {
  return (
    <div className="portal-shell" id="portal-top">
      <header className="portal-header">
        <p className="eyebrow">Conflux Ecosystem</p>
        <h1>Integrated Portal</h1>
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
