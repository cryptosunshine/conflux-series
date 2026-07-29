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

The development origin is fixed to `http://localhost:5173`.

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
Content-Security-Policy: frame-ancestors 'self' http://localhost:5173;
```

For deployment, replace localhost with the exact HTTPS origin of this Portal.
Apply the rule to all SPA HTML routes and clear the CDN HTML cache.

Iframe navigation does not require CORS. This Portal does not fetch child APIs.
If that changes later, configure API CORS for the exact Portal origin rather than `*`.
