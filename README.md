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

## Wallet connector

The Portal header uses Wagmi + RainbowKit and starts with Conflux eSpace
Testnet (chain ID `71`). Injected browser wallets such as MetaMask and Fluent
are enabled by default.

Optional environment variables:

```bash
VITE_CONFLUX_ESPACE_RPC_URL=https://evmtestnet.confluxrpc.com
VITE_WALLETCONNECT_PROJECT_ID=your-walletconnect-project-id
```

The WalletConnect connector is only added when
`VITE_WALLETCONNECT_PROJECT_ID` is set. This PoC connects the main Portal only;
it does not modify the iframe applications or guarantee that their own wallet
buttons become connected. That behavior must be tested in a browser with a
wallet extension and depends on the iframe origin and each child application.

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
