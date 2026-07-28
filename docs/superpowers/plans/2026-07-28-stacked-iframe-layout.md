# Stacked Iframe Layout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace application switching with three full-width iframe sections displayed together in one vertically scrolling page.

**Architecture:** `App` becomes stateless and maps the trusted application registry directly to three sections. Each section has a name, a safe external link, and an always-visible iframe; CSS provides 900px desktop and 760px narrow-screen iframe heights.

**Tech Stack:** React 19, TypeScript 7, CSS, Vitest, Testing Library

---

### Task 1: Replace switching with a stacked page

**Files:**
- Modify: `src/App.test.tsx`
- Modify: `src/App.tsx`
- Modify: `src/styles.css`

- [ ] **Step 1: Replace the switching tests with stacked-layout tests**

Replace `src/App.test.tsx` with:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "./App";
import { portalApps } from "./apps";

describe("App", () => {
  it("renders every application iframe at the same time", () => {
    render(<App />);

    for (const app of portalApps) {
      const frame = screen.getByTitle(app.label);
      expect(frame).toHaveAttribute("src", app.url);
      expect(frame).not.toHaveAttribute("hidden");
    }
  });

  it("does not render application switching buttons", () => {
    render(<App />);

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("provides a safe new-window link and iframe policy for each application", () => {
    render(<App />);

    for (const app of portalApps) {
      const link = screen.getByRole("link", {
        name: `Open ${app.label} in new window`,
      });
      expect(link).toHaveAttribute("href", app.url);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");

      const frame = screen.getByTitle(app.label);
      expect(frame).toHaveAttribute(
        "referrerpolicy",
        "strict-origin-when-cross-origin",
      );
    }
  });
});
```

- [ ] **Step 2: Run the tests and verify they fail**

Run:

```bash
pnpm test
```

Expected: FAIL because Conflux Scan and Storage Scan are not initially rendered, switching buttons still exist, and section links do not exist.

- [ ] **Step 3: Replace the stateful application shell**

Replace `src/App.tsx` with:

```tsx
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
          <section className="portal-section" key={app.id}>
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
```

- [ ] **Step 4: Replace the switching layout styles**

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
  min-height: 100%;
  margin: 0;
}

body {
  background: #e9efec;
}

.portal-shell {
  min-height: 100vh;
  background: #f8faf9;
}

.portal-header {
  padding: 18px 24px;
  color: #f7fbf9;
  background: #102f28;
  border-bottom: 1px solid #24483f;
}

.portal-header h1,
.eyebrow {
  margin: 0;
}

.portal-header h1 {
  font-size: clamp(1.4rem, 2.4vw, 2rem);
  letter-spacing: -0.025em;
}

.eyebrow {
  margin-bottom: 4px;
  color: #9bd7c2;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.13em;
  text-transform: uppercase;
}

.portal-content {
  display: grid;
  gap: 28px;
  padding: 24px 24px 48px;
}

.portal-section {
  min-width: 0;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 0 2px 10px;
}

.section-header h2 {
  margin: 0;
  color: #193a31;
  font-size: clamp(1rem, 1.8vw, 1.25rem);
}

.section-header a {
  color: #a43822;
  font-size: 0.86rem;
  font-weight: 700;
  text-underline-offset: 3px;
}

.section-header a:hover {
  color: #762614;
}

.section-header a:focus-visible {
  outline: 3px solid #f1a088;
  outline-offset: 3px;
}

.portal-section iframe {
  display: block;
  width: 100%;
  height: 900px;
  border: 1px solid #ccd8d3;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 8px 24px rgba(21, 49, 41, 0.1);
}

@media (max-width: 720px) {
  .portal-header {
    padding: 14px;
  }

  .portal-content {
    gap: 20px;
    padding: 14px 8px 28px;
  }

  .section-header {
    padding-inline: 4px;
  }

  .portal-section iframe {
    height: 760px;
    border-radius: 6px;
  }
}
```

- [ ] **Step 5: Run automated verification**

Run:

```bash
pnpm test && pnpm build
```

Expected: 4 tests pass and Vite production build exits 0.

- [ ] **Step 6: Verify the browser layout**

Run:

```bash
pnpm dev
```

At `http://localhost:5173/`, verify:

- All three section headings and iframes exist in DOM order.
- There are no switching buttons.
- Online Portal and Storage Scan render their real pages.
- Conflux Scan shows the known XFO block until its response header is changed.
- The outer document scrolls vertically through three 900px sections.
- At 390×844, the three iframe sections remain full width and use 760px heights.

- [ ] **Step 7: Commit and push**

Run:

```bash
git add src/App.test.tsx src/App.tsx src/styles.css docs/superpowers/plans/2026-07-28-stacked-iframe-layout.md
git commit -m "feat: stack portal iframes on one page"
git push origin codex/iframe-poc
```

Expected: remote branch `codex/iframe-poc` advances to the new commit.
