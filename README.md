# Base44 App — TanStack Start

A full-stack Base44 app: [TanStack Start](https://tanstack.com/start) (React 19, plain JavaScript) with file-based routes, server functions and server routes, server-rendered and hosted by Base44.

## What is in the starter

| Route | File |
| --- | --- |
| `/` | `src/routes/index.jsx` — a placeholder home page, replaced by the app's own |

## Run locally

```bash
npm ci
base44 login   # one-time per machine
base44 link    # one-time per clone
base44 dev     # local backend + app together
```

## Build and publish

```bash
npm run build         # -> dist/client (assets) + dist/server (the Worker)
base44 deploy         # or publish from the Base44 builder
```

There is no `index.html`: the HTML document is rendered on the server from `src/routes/__root.jsx`. The build runs through the [Cloudflare Vite plugin](https://developers.cloudflare.com/workers/vite-plugin/), so dev and build both execute server code in `workerd`.

## Test checkout without a real charge

1. Confirm that **Base44 Payments is in test mode** before submitting a payment. If you can’t confirm it, stop at the payment step.
2. Sign in with a test buyer account, open a published space with a paid asset, and select **Buy** to open checkout.
3. Use `4111 1111 1111 1111` for an **approved** test payment. After checkout, confirm the purchase is marked paid and the asset appears in the test buyer’s **Library**.
4. Start a separate checkout for an asset the test buyer doesn’t own and use `4000 0000 0000 0002` for a **declined** test payment. Confirm the app does not grant access or add the asset to the Library.

Use the **Testing Agent** to check the storefront flow up to the payment step without submitting payment. To exercise payment confirmation and asset access, complete the test-mode checkout manually. See [Base44 Payments test mode](https://docs.base44.com/api-reference/switch-wix-payments-test-mode).

## Meridian Supply layout prototype

In Studio, open **Try layout** on Meridian Supply. The prototype saves one layout per listing revision, browser and account. It does not amend the listing or publish. Without compiled bindings it runs in explicitly labeled local preview mode.

To enable FormaRust, build the upstream browser bindings from FormaRust commit `0afaac9fdaeaa5d9506420458e1425f3cecbd756` using [its browser build instructions](https://github.com/Mapped-Assembly/FormaRust/blob/0afaac9fdaeaa5d9506420458e1425f3cecbd756/docs/browser-runtime.md). Copy the generated `forma_wasm.js` and `forma_wasm_bg.wasm` together from `bindings/browser/pkg/` into `src/vendor/forma/`, then restart the dev server or build the app again. The prototype uses the editor binding only, not the MuJoCo package. Meridian's renderer supplies the visuals; FormaRust receives a flat portable layout with product metadata and commits revision-checked placements.

## How the pieces fit

- **Pages** are files in `src/routes/`. A route's `loader` runs on the server for a document request and in the browser for a client navigation; `Route.useLoaderData()` gives the component the resolved data.
- **Server functions** (in `src/lib/server-fns.js`, created with the first one) are RPCs created with `createServerFn`. `src/start.js` runs every one of them through `authMiddleware`, which sends the visitor's token along, so `context.getBase44()` returns a client acting as that visitor and entity access rules apply. `context.getBase44().asServiceRole` bypasses them, so use it only after authenticating the caller (`.middleware([requireUser])`) and checking they may access the records involved: server functions and server routes are public endpoints anyone can call with any input. See **Server Security** in `AGENTS.md`. Call it only in handlers that need Base44: it reads the platform headers, and a handler that never calls it works without them.
- **Secrets** are read in server code with `import { secrets } from "base44:runtime"` → `secrets.get("NAME")`, inside a handler. Never `process.env`.
- **Server routes** (`src/routes/api/*.js`) are raw HTTP endpoints for URLs something other than the app's own code requests (webhooks, downloads, feeds); the app's pages call server functions. Routes for callers without a Base44 login go under `src/routes/api/public-routes/`, the only prefix a Private app leaves open; one whose caller can prove itself (webhook, signed link) checks it with `verifyCaller` from `src/lib/auth-middleware.js`. `src/start.js` runs every request through `base44RequestMiddleware`, so their `server.handlers` receive the same `context.getBase44()` (`({ request, params, context }) => …`).
- **Server-only code** lives in `*.server.js` files (TanStack refuses to bundle them for the browser).
- **Auth** is resolved client-side after hydration (`useAuth()`); the server is anonymous on a document request, so give per-user pages `ssr: false`.
- **Sign-in and gated pages** are not wired in the starter: `src/components/auth/` holds the pages (login, register, password reset, MCP consent) and a login gate for `src/routes/_authed/`, to add when the app needs them. See **Adding Authentication** in `AGENTS.md`.
- **AI**: TanStack AI is installed and runs on the Base44 AI gateway, with no API key and usage billed to the app's AI credits. `gatewayModel(context.getBase44())` in `src/lib/ai.server.js` builds the adapter; `AGENTS.md` has a streaming chat example (a server function plus `useChat`).
- **Caching**: the platform caches only what a route opts into via `headers()` (`Cache-Control: public, s-maxage=…`). Everything else is served fresh.
