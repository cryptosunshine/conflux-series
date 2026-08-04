# Conflux Integrated Portal

Minimal iframe PoC for:

- Online Portal
- Conflux Scan
- Storage Scan

On desktop, Online Portal and Conflux Scan share the first row while Storage
Scan spans the second row. Narrow screens fall back to one column.
A fixed section navigation links to all three applications and moves to the
bottom edge on narrow screens.

## Local development

```bash
pnpm install
pnpm dev
```

The Portal development origin is fixed to `http://localhost:5176` so it does
not conflict with the local Storage Scan at `http://localhost:5173`.

In development mode, the iframe targets are:

- Online Portal: `http://localhost:5174/`
- Conflux Scan: `http://localhost:3000/`
- Storage Scan: `http://localhost:5173/`

These three ports are different origins even though they use `localhost`, so
this configuration tests local iframe integration, not true same-origin
wallet permission sharing. Production builds use the deployed service URLs.
A same-origin test needs one host and port with path-based reverse proxying,
for example `/online/`, `/conflux/`, and `/storage/`.

## Checks

```bash
pnpm test
pnpm build
```

## Conflux Scan embedding requirement

`https://www.confluxscan.org/` currently returns:

```http
X-Frame-Options: SAMEORIGIN
```

For the local PoC, remove that header from Conflux Scan HTML responses and add:

```http
Content-Security-Policy: frame-ancestors 'self' http://localhost:5176;
```

For deployment, replace localhost with the exact HTTPS origin of this Portal.
Apply the rule to all SPA HTML routes and clear the CDN HTML cache.

Iframe navigation does not require CORS. This Portal does not fetch child APIs.
If that changes later, configure API CORS for the exact Portal origin rather than `*`.
