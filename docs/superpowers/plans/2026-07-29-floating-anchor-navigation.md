# Floating Anchor Navigation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a Portal-owned footer and responsive fixed anchor navigation that moves between the three always-mounted iframe sections without switching them.

**Architecture:** The application registry gains navigation labels and remains the single source for both iframe sections and shortcut links. `App` renders semantic header, main, navigation, and footer regions; native hash links and CSS smooth scrolling provide behavior without React state.

**Tech Stack:** React 19, TypeScript 7, CSS, Vitest, Testing Library

---

### Task 1: Add semantic anchor navigation

**Files:**
- Modify: `src/App.test.tsx`
- Modify: `src/apps.ts`
- Modify: `src/App.tsx`

- [x] **Step 1: Write failing navigation tests**

Add `within` to the Testing Library import in `src/App.test.tsx`:

```tsx
import { render, screen, within } from "@testing-library/react";
```

Add these tests:

```tsx
it("links the floating navigation to every application section", () => {
  render(<App />);

  const navigation = screen.getByRole("navigation", {
    name: "Portal sections",
  });
  const targets = [
    ["Online Portal Login", "#online-portal"],
    ["Conflux Scan", "#conflux-scan"],
    ["Storage Scan", "#storage-scan"],
  ] as const;

  for (const [label, href] of targets) {
    expect(within(navigation).getByRole("link", { name: label })).toHaveAttribute(
      "href",
      href,
    );
    expect(document.querySelector(href)).toBeInTheDocument();
  }
});

it("provides a top shortcut and Portal-owned footer", () => {
  render(<App />);

  expect(
    screen.getByRole("link", { name: "Back to Top" }),
  ).toHaveAttribute("href", "#portal-top");
  expect(document.getElementById("portal-top")).toBeInTheDocument();
  expect(screen.getByRole("contentinfo")).toHaveTextContent(
    "Conflux Integrated Portal",
  );
  expect(screen.getByRole("contentinfo")).toHaveTextContent(
    "Connected services remain operated by their respective applications.",
  );
});
```

- [x] **Step 2: Run the tests and verify RED**

Run:

```bash
pnpm test src/App.test.tsx
```

Expected: the two new tests fail because the navigation, anchor targets, and
footer do not exist.

- [x] **Step 3: Add navigation labels to the application registry**

Add these `navLabel` values in `src/apps.ts`:

```tsx
navLabel: "Online Portal Login",
navLabel: "Conflux Scan",
navLabel: "Storage Scan",
```

Each value belongs to its corresponding existing registry entry.

- [x] **Step 4: Render the semantic page shell**

Replace `src/App.tsx` with:

```tsx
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
```

- [x] **Step 5: Run the component tests and verify GREEN**

Run:

```bash
pnpm test src/App.test.tsx
```

Expected: all six `App` tests pass.

### Task 2: Style the fixed navigation and footer

**Files:**
- Modify: `src/styles.css`
- Modify: `README.md`

- [x] **Step 1: Add smooth anchors and desktop spacing**

In `src/styles.css`, set `scroll-behavior: smooth` on `html`, change the
desktop `.portal-content` right padding to `168px`, and add
`scroll-margin-top: 24px` to `.portal-section`.

- [x] **Step 2: Add the fixed desktop navigation**

Add these styles:

```css
.portal-shortcuts {
  position: fixed;
  z-index: 20;
  top: 50%;
  right: 16px;
  width: 128px;
  overflow: hidden;
  color: #ffffff;
  background: #102f28;
  border: 1px solid #35685b;
  border-radius: 8px;
  box-shadow: 0 12px 32px rgba(10, 34, 28, 0.22);
  transform: translateY(-50%);
}

.portal-shortcuts ol {
  display: grid;
  margin: 0;
  padding: 0;
  list-style: none;
}

.portal-shortcuts li + li {
  border-top: 1px solid #35685b;
}

.portal-shortcut {
  display: flex;
  min-height: 70px;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
  padding: 10px 12px;
  color: inherit;
  font-size: 0.76rem;
  font-weight: 650;
  line-height: 1.25;
  text-decoration: none;
}

.portal-shortcut:hover {
  background: #1c4a3f;
}

.portal-shortcut:focus-visible {
  position: relative;
  z-index: 1;
  outline: 3px solid #f1a088;
  outline-offset: -3px;
}

.shortcut-index {
  color: #9bd7c2;
  font-size: 0.68rem;
  letter-spacing: 0.12em;
}
```

- [x] **Step 3: Add the Portal footer**

Add:

```css
.portal-footer {
  padding: 28px 168px 30px 24px;
  color: #d9e8e2;
  background: #102f28;
  border-top: 1px solid #24483f;
}

.portal-footer strong {
  color: #ffffff;
  font-size: 0.95rem;
}

.portal-footer p {
  margin: 6px 0 0;
  color: #9fb8ae;
  font-size: 0.78rem;
}
```

- [x] **Step 4: Add the narrow-screen bottom navigation**

Add a `@media (max-width: 960px)` block:

```css
@media (max-width: 960px) {
  .portal-shell {
    padding-bottom: 66px;
  }

  .portal-content {
    padding-right: 24px;
  }

  .portal-shortcuts {
    top: auto;
    right: 0;
    bottom: 0;
    left: 0;
    width: auto;
    border-right: 0;
    border-bottom: 0;
    border-left: 0;
    border-radius: 0;
    transform: none;
  }

  .portal-shortcuts ol {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .portal-shortcuts li + li {
    border-top: 0;
    border-left: 1px solid #35685b;
  }

  .portal-shortcut {
    min-height: 64px;
    align-items: center;
    padding: 8px 6px;
    text-align: center;
  }

  .portal-footer {
    padding-right: 24px;
  }
}
```

Inside the existing `@media (max-width: 720px)` block, keep the current
single-column grid and add:

```css
.portal-footer {
  padding: 24px 14px;
}
```

Add reduced-motion behavior:

```css
@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }
}
```

- [x] **Step 5: Update the README**

Add this sentence after the layout description:

```markdown
A fixed section navigation links to all three applications and moves to the
bottom edge on narrow screens.
```

- [x] **Step 6: Run automated verification**

Run:

```bash
git diff --check && pnpm test && pnpm build
```

Expected: seven total tests pass and Vite produces a production bundle.

- [x] **Step 7: Verify in a real browser**

At `http://localhost:5173/`, verify:

- The navigation is fixed on the right at 1280px width and does not overlap the
  iframe sections.
- Clicking each link updates the URL hash and scrolls to the matching section.
- The same iframe DOM elements remain mounted after navigation.
- The Portal footer appears after the Storage Scan section.
- At narrow width, the CSS moves navigation to the bottom and preserves the
  single-column layout.

- [x] **Step 8: Commit and push**

Commit the implementation and completed plan, then push
`codex/iframe-poc` to `origin`.
