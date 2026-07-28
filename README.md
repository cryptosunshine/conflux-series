# Conflux Integrated Portal

Minimal iframe PoC for:

- Online Portal
- Conflux Scan
- Storage Scan

The three applications are displayed together as full-width sections in one
vertically scrolling page.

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
