# Iframe Portal PoC Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build one responsive page that switches among Online Portal, Conflux Scan, and Storage Scan in persistent iframes, with the minimum required embedding security configuration and operator documentation.

**Architecture:** A Vite React application owns a fixed registry of three trusted applications. `App` lazily creates each iframe on first selection, keeps created frames mounted while hidden, and exposes reload/open-in-new-window controls. No parent-to-child API calls, authentication bridge, reverse proxy, or cross-frame messaging are included.

**Tech Stack:** Vite 8.1.5, React 19.2.8, TypeScript 7.0.2, pnpm 9.15.4, Vitest 4.1.10, Testing Library

---

## File map

- `package.json`: scripts, exact dependencies, Node and package-manager constraints.
- `pnpm-lock.yaml`: generated reproducible dependency lock.
- `.gitignore`: generated dependencies, build output, coverage, and macOS metadata.
- `tsconfig.json`: strict browser TypeScript configuration.
- `vite.config.ts`: React plugin and jsdom test environment.
- `index.html`: root element and parent-page `frame-src` CSP.
- `src/vite-env.d.ts`: Vite client types.
- `src/main.tsx`: React entry point.
- `src/apps.ts`: fixed trusted iframe registry and its types.
- `src/App.tsx`: navigation, lazy persistent frames, reload, and new-window behavior.
- `src/styles.css`: single-page responsive layout.
- `src/test/setup.ts`: Testing Library matchers.
- `src/App.test.tsx`: user-visible iframe switching and control tests.
- `README.md`: local commands and the Conflux Scan XFO/CSP deployment change.

### Task 1: Bootstrap the Vite React project

**Files:**
- Create: `package.json`
- Create: `.gitignore`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `index.html`
- Create: `src/vite-env.d.ts`

- [ ] **Step 1: Create package metadata**

Create `package.json`:

```json
{
  "name": "conflux-series",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "packageManager": "pnpm@9.15.4",
  "engines": {
    "node": ">=20.19.0"
  },
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "react": "19.2.8",
    "react-dom": "19.2.8"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "7.0.0",
    "@testing-library/react": "16.3.2",
    "@testing-library/user-event": "14.6.1",
    "@types/react": "19.2.17",
    "@types/react-dom": "19.2.3",
    "@vitejs/plugin-react": "6.0.4",
    "jsdom": "30.0.0",
    "typescript": "7.0.2",
    "vite": "8.1.5",
    "vitest": "4.1.10"
  }
}
```

Create `.gitignore`:

```gitignore
node_modules/
dist/
coverage/
.DS_Store
```

- [ ] **Step 2: Create TypeScript and Vite configuration**

Create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "allowJs": false,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "types": ["vitest/globals", "@testing-library/jest-dom"]
  },
  "include": ["src", "vite.config.ts"]
}
```

Create `vite.config.ts`:

```ts
/// <reference types="vitest/config" />

import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
  },
});
```

Create `src/vite-env.d.ts`:

```ts
/// <reference types="vite/client" />
```

- [ ] **Step 3: Create the HTML entry**

Create `index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta
      http-equiv="Content-Security-Policy"
      content="frame-src https://www.confluxscan.org https://onlineportal-dev.anchorx.org https://conflux-storage-scan.shouhui-sun.workers.dev; object-src 'none'; base-uri 'self'"
    />
    <meta
      name="description"
      content="Unified access to Conflux ecosystem services."
    />
    <title>Conflux Integrated Portal</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 4: Install dependencies**

Run:

```bash
pnpm install
```

Expected: exit 0 and `pnpm-lock.yaml` created.

- [ ] **Step 5: Verify the installed toolchain**

Run:

```bash
pnpm exec vite --version && pnpm exec vitest --version
```

Expected: exit 0 and both tools print their installed versions.

- [ ] **Step 6: Commit the scaffold**

```bash
git add .gitignore package.json pnpm-lock.yaml tsconfig.json vite.config.ts index.html src/vite-env.d.ts
git commit -m "chore: scaffold iframe portal"
```

### Task 2: Implement iframe switching with TDD

**Files:**
- Create: `src/apps.ts`
- Create: `src/test/setup.ts`
- Create: `src/App.test.tsx`
- Create: `src/App.tsx`
- Create: `src/main.tsx`
- Create: `src/styles.css`

- [ ] **Step 1: Create the test setup**

Create `src/test/setup.ts`:

```ts
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(cleanup);
```

- [ ] **Step 2: Write failing user-flow tests**

Create `src/App.test.tsx`:

```tsx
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
```

- [ ] **Step 3: Add the smallest importable shell**

Create `src/App.tsx`:

```tsx
export function App() {
  return null;
}
```

- [ ] **Step 4: Run the tests and verify they fail**

Run:

```bash
pnpm test
```

Expected: FAIL because the temporary shell has no iframe navigation or controls.

- [ ] **Step 5: Create the trusted application registry**

Create `src/apps.ts`:

```ts
export const portalApps = [
  {
    id: "online-portal",
    label: "Online Portal",
    url: "https://onlineportal-dev.anchorx.org/",
  },
  {
    id: "conflux-scan",
    label: "Conflux Scan",
    url: "https://www.confluxscan.org/",
  },
  {
    id: "storage-scan",
    label: "Storage Scan",
    url: "https://conflux-storage-scan.shouhui-sun.workers.dev/",
  },
] as const;

export type PortalApp = (typeof portalApps)[number];
export type PortalAppId = PortalApp["id"];
```

- [ ] **Step 6: Implement the minimal portal behavior**

Replace `src/App.tsx` with:

```tsx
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
```

- [ ] **Step 7: Add the browser entry point and baseline layout**

Create `src/main.tsx`:

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

Create `src/styles.css`:

```css
html,
body,
#root {
  width: 100%;
  height: 100%;
  margin: 0;
}
```

- [ ] **Step 8: Run tests and verify they pass**

Run:

```bash
pnpm test && pnpm build
```

Expected: 3 tests pass and the production build exits 0.

- [ ] **Step 9: Commit the behavior**

```bash
git add src/apps.ts src/test/setup.ts src/App.test.tsx src/App.tsx src/main.tsx src/styles.css
git commit -m "feat: add persistent iframe switching"
```

### Task 3: Add the responsive presentation and deployment notes

**Files:**
- Modify: `src/styles.css`
- Create: `README.md`

- [ ] **Step 1: Replace the temporary styles**

Replace `src/styles.css` with:

```css
:root {
  color: #12221d;
  background: #e9efec;
  font-family:
    Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI",
    sans-serif;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
}

* {
  box-sizing: border-box;
}

html,
body,
#root {
  width: 100%;
  height: 100%;
  margin: 0;
}

button {
  font: inherit;
}

.portal-shell {
  display: grid;
  grid-template-rows: auto auto minmax(0, 1fr);
  width: 100%;
  height: 100%;
  background: #f8faf9;
}

.portal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 14px 24px;
  color: #f7fbf9;
  background: #102f28;
  border-bottom: 1px solid #24483f;
}

.portal-header h1,
.eyebrow {
  margin: 0;
}

.portal-header h1 {
  font-size: clamp(1.2rem, 2vw, 1.7rem);
  letter-spacing: -0.02em;
}

.eyebrow {
  margin-bottom: 3px;
  color: #9bd7c2;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.13em;
  text-transform: uppercase;
}

.portal-actions,
.app-tabs {
  display: flex;
  align-items: center;
  gap: 8px;
}

.portal-actions button,
.app-tabs button {
  min-height: 38px;
  padding: 8px 14px;
  border: 1px solid transparent;
  border-radius: 8px;
  cursor: pointer;
}

.portal-actions button {
  color: #f7fbf9;
  background: #1c4a3f;
  border-color: #35685b;
}

.portal-actions button:hover {
  background: #285e51;
}

.app-tabs {
  overflow-x: auto;
  padding: 10px 24px;
  background: #ffffff;
  border-bottom: 1px solid #dbe4e0;
}

.app-tabs button {
  flex: 0 0 auto;
  color: #53655f;
  background: #eef3f1;
}

.app-tabs button[aria-pressed="true"] {
  color: #ffffff;
  background: #c4492d;
}

.frame-stage {
  position: relative;
  min-height: 0;
  padding: 12px;
  background: #e9efec;
}

.frame-stage iframe {
  width: 100%;
  height: 100%;
  border: 1px solid #ccd8d3;
  border-radius: 10px;
  background: #ffffff;
  box-shadow: 0 10px 30px rgba(21, 49, 41, 0.1);
}

.frame-stage iframe[hidden] {
  display: none;
}

@media (max-width: 720px) {
  .portal-header {
    align-items: flex-start;
    padding: 12px 14px;
  }

  .portal-actions {
    align-items: stretch;
    flex-direction: column;
  }

  .portal-actions button {
    min-height: 34px;
    padding: 6px 10px;
    font-size: 0.78rem;
  }

  .app-tabs {
    padding: 8px 12px;
  }

  .frame-stage {
    padding: 6px;
  }

  .frame-stage iframe {
    border-radius: 6px;
  }
}
```

- [ ] **Step 2: Add concise operator documentation**

Create `README.md`:

```markdown
# Conflux Integrated Portal

Minimal iframe PoC for:

- Online Portal
- Conflux Scan
- Storage Scan

## Local development

\`\`\`bash
pnpm install
pnpm dev
\`\`\`

The development origin is fixed to `http://localhost:5173`.

## Checks

\`\`\`bash
pnpm test
pnpm build
\`\`\`

## Conflux Scan embedding requirement

`https://www.confluxscan.org/` currently returns:

\`\`\`http
X-Frame-Options: SAMEORIGIN
\`\`\`

For the local PoC, remove that header from Conflux Scan HTML responses and add:

\`\`\`http
Content-Security-Policy: frame-ancestors 'self' http://localhost:5173;
\`\`\`

For deployment, replace localhost with the exact HTTPS origin of this Portal.
Apply the rule to all SPA HTML routes and clear the CDN HTML cache.

Iframe navigation does not require CORS. This Portal does not fetch child APIs.
If that changes later, configure API CORS for the exact Portal origin rather than `*`.
```

- [ ] **Step 3: Run the full automated checks**

Run:

```bash
pnpm test && pnpm build
```

Expected: 3 tests pass and Vite production build exits 0.

- [ ] **Step 4: Commit presentation and documentation**

```bash
git add src/styles.css README.md index.html
git commit -m "docs: document iframe deployment requirements"
```

### Task 4: Browser smoke test and publish the branch

**Files:**
- Modify only if a verified defect is found.

- [ ] **Step 1: Start the development server**

Run:

```bash
pnpm dev --host 127.0.0.1
```

Expected: Vite reports `http://127.0.0.1:5173/`.

- [ ] **Step 2: Verify the desktop flow**

Open `http://127.0.0.1:5173/` in a browser and verify:

- Online Portal is selected by default and shows its login page.
- Storage Scan loads after selecting its tab.
- Conflux Scan either loads after its response-header change or is visibly blocked by the known `SAMEORIGIN` prerequisite.
- Returning to a previously selected tab preserves that iframe DOM instance.
- Refresh replaces only the active iframe.
- Open in new window targets the active application.

- [ ] **Step 3: Verify the narrow layout**

Set the viewport to 390×844 and verify:

- Header controls remain reachable.
- Tabs scroll horizontally if necessary.
- The visible iframe occupies the remaining height without outer-page overflow.

- [ ] **Step 4: Run final checks**

Run:

```bash
pnpm test && pnpm build && git status --short
```

Expected: 3 tests pass, build exits 0, and only intentional plan progress changes remain.

- [ ] **Step 5: Commit any final verified fixes**

If browser verification required changes:

```bash
git add src/App.tsx src/App.test.tsx src/styles.css
git commit -m "fix: resolve iframe portal smoke findings"
```

If no changes were required, do not create an empty commit.

- [ ] **Step 6: Push the branch**

Run:

```bash
git push -u origin codex/iframe-poc
```

Expected: remote branch `origin/codex/iframe-poc` is created and tracks the local branch.
