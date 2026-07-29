# Portal 2+1 Grid Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Display Online Portal and Conflux Scan side by side above a full-width Storage Scan section, with a single-column mobile fallback.

**Architecture:** `App` keeps rendering the trusted registry and adds one explicit modifier class to Storage Scan by stable application ID. CSS Grid owns the two-column desktop placement and resets to one column at the existing `720px` breakpoint.

**Tech Stack:** React 19, TypeScript 7, CSS Grid, Vitest, Testing Library

---

### Task 1: Implement the 2+1 grid

**Files:**
- Modify: `src/App.test.tsx`
- Modify: `src/App.tsx`
- Modify: `src/styles.css`
- Modify: `README.md`

- [ ] **Step 1: Write the failing layout test**

Add this test to `src/App.test.tsx`:

```tsx
it("places Storage Scan in the full-width grid row", () => {
  render(<App />);

  const onlinePortal = screen.getByTitle("Online Portal").closest("section");
  const confluxScan = screen.getByTitle("Conflux Scan").closest("section");
  const storageScan = screen.getByTitle("Storage Scan").closest("section");

  expect(onlinePortal).not.toHaveClass("portal-section--wide");
  expect(confluxScan).not.toHaveClass("portal-section--wide");
  expect(storageScan).toHaveClass("portal-section--wide");
});
```

- [ ] **Step 2: Run the test and verify RED**

Run:

```bash
pnpm test src/App.test.tsx
```

Expected: the new test fails because Storage Scan does not yet have
`portal-section--wide`.

- [ ] **Step 3: Add the explicit Storage Scan modifier**

Change the section opening tag in `src/App.tsx` to:

```tsx
<section
  className={`portal-section${
    app.id === "storage-scan" ? " portal-section--wide" : ""
  }`}
  key={app.id}
>
```

- [ ] **Step 4: Implement the responsive CSS Grid**

Add the desktop grid columns to `.portal-content` in `src/styles.css`:

```css
grid-template-columns: repeat(2, minmax(0, 1fr));
```

Add `min-width: 0` to `.portal-section`, then add:

```css
.portal-section--wide {
  grid-column: 1 / -1;
}
```

Inside the existing `@media (max-width: 720px)` block, update
`.portal-content` and reset the wide section:

```css
.portal-content {
  grid-template-columns: minmax(0, 1fr);
  gap: 18px;
  padding: 14px 8px 28px;
}

.portal-section--wide {
  grid-column: auto;
}
```

- [ ] **Step 5: Update the README layout description**

Replace the current layout sentence in `README.md` with:

```markdown
On desktop, Online Portal and Conflux Scan share the first row while Storage
Scan spans the second row. Narrow screens fall back to one column.
```

- [ ] **Step 6: Run automated verification**

Run:

```bash
git diff --check && pnpm test && pnpm build
```

Expected: 5 tests pass, TypeScript exits successfully, and Vite builds the
production bundle.

- [ ] **Step 7: Verify the layout in a real browser**

At `http://localhost:5173/`, verify:

- Online Portal and Conflux Scan have equal widths and equal top coordinates.
- Storage Scan begins below them and spans the full content width.
- The parent page contains no buttons.
- Online Portal and Storage Scan render their external pages.
- Conflux Scan shows the known XFO block until its CDN or origin header changes.

- [ ] **Step 8: Commit and push**

Commit the implementation and completed plan, then push
`codex/iframe-poc` to `origin`.
