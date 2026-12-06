# Nearbuy — Technical Codebase Analysis and Viva Preparation

**For:** third-semester CSE / Data Science project evaluation.  
**Inspected:** 31 October 2026, repository `C:\Users\sidha\Downloads\nearby-stock-finder`, commit `721df97`.  
**Scope:** educational, read-only investigation. No application scripts, tests, build, services, deployment commands, environment changes or production queries were run for this investigation. The only new document is this file, outside the repository. Aggregate counts were read from the committed seed snapshot using SQLite `mode=ro&immutable=1`; no account identifiers, passwords, hashes or tokens are reproduced.

## How to use this guide tonight

1. Read the opening explanation and Sections 1–3 to understand the system.
2. Learn the examples in Sections 4–8; explain them aloud in your own words.
3. Practise the 60 questions in Section 9, particularly database and architecture questions.
4. Rehearse Section 10 with your website already open. Use Section 11 immediately before the viva.
5. If time is short, master the 20 answers in Section 12 first.

**The most important sentence:** “Nearbuy is a data-driven, full-stack local electronics discovery and price-comparison application. It uses structured relational data and deterministic algorithms; it does not currently train or run a machine-learning model.”

### Evidence and confidence

- **Verified in source:** the code/configuration explicitly implements the behavior.
- **Verified snapshot:** aggregate information read from `local/seed.sqlite`; not a live production count.
- **Inferred:** an expected consequence of code/configuration, not observed in a live browser during this study.
- **Not verified:** current Vercel settings, deployed environment variables, production database contents, current cloud quotas and live browser behavior.

Historical documentation is useful for provenance but may describe older versions. Current source and the stated commit take precedence. Earlier sessions reported 105 passing tests and one gated cloud test skipped; **those tests were not rerun during this read-only educational investigation**.

### Source-reference index

References below are relative to the repository root. A function name is provided where one dense source line contains a large amount of code.

| Ref | Actual file / anchor | What it establishes |
|---|---|---|
| S1 | `package.json`, `vercel.json`, `scripts/start-local.mjs` | Runtime, commands, dependencies and Vercel configuration. |
| S2 | `local/server.mjs:23`, `applicationHandler` at line 111, `handleApi`, `startLocalServer` | Startup, routes, HTTP validation, HTML, sessions and local listening. |
| S3 | `local/database.mjs:11`, `:40`, `:82`, `:89`, `:95`; `local/db-utils.mjs` | SQLite/Turso adapters, provider selection and transactions. |
| S4 | `local/schema.sql`; `local/migrations/001_sourced_shops.up.sql` through `005_catalog_admin.up.sql`; `local/migrate.mjs` | Final schema is the base schema plus all five migrations. |
| S5 | `web/index.html`; `web/app.js`, especially `init`, `api`, `render`, `compressed` and input handlers | Browser startup, request handling, UI and image preprocessing. |
| S6 | `web/catalog-ui.mjs:12`, `mountCatalogue`; `local/catalog-read.mjs:5`, `:10`, `:41`, `:47` | Current grouped search, product pages, offers and archived products. |
| S7 | `web/variant-selection.mjs:1`, `:11`, `:19` | Valid variant selection, URL initialization and Best price logic. |
| S8 | `lib/rules.ts:7`, `:23`, `:24`, `:33`, `:35`; `lib/config.ts`; `local/discovery.mjs` | Legacy stock freshness, Haversine, ranking and fuzzy product matching. |
| S9 | `local/catalog-model.mjs:14`, `:35`, `:68`, `:79`, `:91` | Grouping, option axes, stable IDs, migration and integrity checks. |
| S10 | `local/shop-management.mjs`; `local/shop-offers.mjs`; `web/shop-model-ui.mjs`; `web/shop-workspace-view.mjs`; `web/shop-status.mjs` | Ownership, preapproval management, offers, CSV/history, owner UI. |
| S11 | `local/admin-auth.mjs:6`, `:8`, `adminIdentity`, `adminAuthRoutes` | Argon2id, separate admin identity, lockout and database sessions. |
| S12 | `local/admin-api.mjs:13`, `:16`; `local/catalog-admin.mjs:28`, `:39`, `:45`; `web/admin.mjs`; `web/catalog-admin-ui.mjs` | Moderation, catalogue management, metrics, assignments and admin tabs. |
| S13 | `local/image-storage.mjs:12`, `:52`; `local/server.mjs`, upload and `/uploads/` branches | Local and Cloudinary image adapters. |
| S14 | `local/replace-catalogue.mjs:4`, `:6`, `:28`; `scripts/replace-catalogue.mjs`; `local/import-products.mjs`; `local/import-shops.mjs`; `local/csv.mjs` | Dataset validation, conversion, imports, provenance and duplicate checks. |
| S15 | `local/catalog-seed.mjs`, `seededStock`, `seedCatalog`, `wipeCatalogSeed`; `web/shop-pricing.mjs`; `web/shop-pricing-config.mjs` | Seeded demonstration stock and deterministic price estimates. |
| S16 | `docs/DATA-SOURCES.md`; `docs/CATALOGUE-RESTRUCTURE.md`; `docs/PROGRESS.md`; research CSV/JSON files; `lib/seed.ts` | Historical data origin and the distinction between researched, supplied and synthetic data. |
| S17 | `api/index.mjs`; `api/[...path].mjs`; `local/vercel-handler.mjs` | Vercel entrypoints and request/response bridge. |
| S18 | `scripts/build-local.mjs`; `scripts/build-smoke-env.mjs`; `web/sw.js`; `web/theme.js`; `web/tokens.css` | Build, isolated smoke environment, caching, appearance. |
| S19 | `tests/rules.test.ts`, `tests/catalog-buyer.test.mjs`, `tests/shop-lifecycle.test.mjs`, `tests/admin.test.mjs`, `tests/database-adapter.test.mjs`, `tests/cloud-integration.test.mjs` | Test cases exist for these behaviors; presence alone is not a fresh test result. |
| S20 | `app/page.tsx`, `db/index.ts`, `db/schema.ts`, `next.config.ts`, `vite.config.ts` | Retained React/Next/Cloudflare/Drizzle scaffold, not the active application entrypoint. |

---

# 1. Complete project discovery

## 1.1 What exactly is Nearbuy?

Nearbuy is a **dynamic full-stack web application** for finding electronics in nearby physical shops, comparing an exact product configuration across shops, and viewing reported availability. The initial geographical focus is Jammu. Buyers do not need an account; owners and administrators have separate sign-in flows. [S2, S5, S6, S10–S12]

“Full-stack” means there is a browser interface, server-side business logic and a database. “Dynamic” means the displayed shops, offers and status information come from data and can change without rewriting the page source.

It is not an online purchasing system: there is no implemented cart, checkout, payment, order fulfilment or delivery workflow. Its output is information that helps a person contact or visit a shop. [S5–S6, route inventory in S2]

## 1.2 Beginner vocabulary

| Term | Simple explanation | Nearbuy example |
|---|---|---|
| Browser | The program that displays websites and executes client JavaScript. | Chrome displays a product and handles a storage-selector click. |
| HTML | A document language describing page structure and meaning. | Headings, forms, buttons and the `#app` container. |
| CSS | Rules controlling visual appearance and layout. | Mobile grids, dark mode, spacing and stock badges. |
| JavaScript | A programming language providing behavior. | Calling an API and updating the list of offers. |
| TypeScript | JavaScript with additional type annotations for development. | `Listing`, `Report` and typed ranking functions in `lib/rules.ts`. |
| Frontend | The portion presented and executed in the browser. | `web/app.js` and `web/catalog-ui.mjs`. |
| Backend | Trusted code that validates actions and accesses stored data. | `local/server.mjs`, owner checks and admin handlers. |
| Node.js | A runtime that executes JavaScript outside a browser. | Runs Nearbuy’s backend and can listen for HTTP requests locally. |
| Server | Software receiving requests and returning responses; also commonly the machine hosting it. | The Node HTTP server locally, or an invoked Vercel Function remotely. |
| HTTP | The request/response protocol used by browsers and servers. | `GET /api/models?q=iphone`. |
| API | A defined interface through which software requests data or actions. | `POST /api/shop/offer` saves an owner’s offer. |
| Database | Organized stored information that can be queried and updated. | Relational tables linking a shop to a variant and price. |
| Framework | A toolkit imposing conventions/structure for application development. | Next.js exists in the unused scaffold; the active server uses Node directly. |
| Library | Reusable functionality called by application code. | `@libsql/client/web` communicates with Turso. |
| JSON | A text representation of objects, arrays and primitive values. | An API response containing `models`, `facets` and `total`. |
| CDN | A network that can serve/cache assets near visitors. | Vercel serves copied files from `public/`. |
| Serverless | A hosting model where the provider invokes functions for requests. | The backend need not keep an HTTP listener running on Vercel. |

## 1.3 The actual stack — not merely the dependency list

| Technology | Category | Purpose | Actual use / importance | Evidence |
|---|---|---|---|---|
| HTML | Frontend markup | Page shell and semantic controls | Template plus JavaScript-generated markup. | S5 |
| Plain CSS / CSS variables | Frontend styling | Layout, theme, responsive UI | `tokens.css`, `styles.css`, buyer/workspace/admin/component stylesheets. This active UI is not principally Tailwind. | S5, S18 |
| JavaScript ES modules | Frontend/backend language | Events, rendering, API and domain logic | `.js` and `.mjs`; `package.json` sets `type: module`. | S1–S2, S5–S15 |
| TypeScript | Shared typed source | Rules/configuration | Active `lib/config.ts`, `lib/rules.ts`, `lib/seed.ts`; other TS/TSX belongs to scaffold/tooling. | S8, S16, S18, S20 |
| Node.js 24.x | Backend runtime | HTTP, crypto, files, local SQLite | Built-in `node:http`, `node:crypto`, `node:fs`, `node:sqlite`; no Express server is used in this path. | S1–S3 |
| `@libsql/client` | Essential runtime dependency | Hosted SQLite-compatible SQL access | Imported as `@libsql/client/web` by the Turso adapter. | S3 |
| SQLite / `node:sqlite` | Local relational database | Local persistent file and tests | `DatabaseSync` wrapped behind an async-shaped adapter. It is not an npm dependency. | S3 |
| Turso / libSQL | External database service | Shared persistent hosted data | The remote adapter and credentials are implemented; live deployment provider selection is **Not verified** here. | S3 |
| Cloudinary | External image service | Signed uploads, metadata/image reads, deletion adapter | Calls made with native `fetch`, not a required Cloudinary npm SDK. | S13 |
| Web APIs | Browser/platform interfaces | Requests, forms and image handling | Fetch, FormData, URLSearchParams, Blob, Canvas, storage and AbortController/timeouts. | S5–S7, S13 |
| Lucide icon snapshot | UI assets/library data | Consistent SVG icons | `web/icons.mjs` reads the checked-in icon-node snapshot. `lucide-react` being installed does not mean the active UI uses React icons. | `web/icons.mjs`, `web/vendor/lucide/` |
| Node test runner / assertions | Test tooling | Automated unit/integration tests | `node:test` and `node:assert/strict`; not Jest in the active suite. | S1, S19 |
| ESLint | Development tooling | Static code checks | Listed dev dependency and lint configuration. | S1, `eslint.config.mjs` |
| Git / GitHub | Version control / repository service | Changes, branches and source hosting | Git repository and GitHub deployment history; Git itself does not run the website. | repository metadata, S1 |
| Vercel Functions / static hosting | Deployment | Invoke backend and distribute assets | `framework: null`, Node Function files, rewrites and caching headers. | S1, S17–S18 |
| React, Next.js, Tailwind, Drizzle, Cloudflare D1/Vinext | Retained scaffold/tooling | Separate unfinished implementation | Files and dependencies exist; they are not evidence that these power the active Vercel Node application. `app/page.tsx` references `./ui`; active startup uses `local/server.mjs`. | S20 |

**Essential dependency answer:** the active hosted SQL path directly depends on `@libsql/client`; much of the remaining runtime functionality uses Node/Web built-ins and checked-in frontend assets. The repository’s much larger dependency list includes scaffold dependencies. Do not claim every installed package is essential to the running site.

## 1.4 Directory map and important files

```text
nearby-stock-finder/
  api/                 Vercel Function entrypoints
  local/               Active backend, SQL adapters, domain handlers, seed snapshot
    migrations/        Five schema migrations
  web/                 Authoritative active browser source, CSS, images and fonts
  public/              Static files copied from web/ for Vercel/CDN delivery
  lib/                 Shared active rules/config/seed plus unrelated scaffold helpers
  scripts/             Startup/build/import/backup tools; some scripts mutate data
  tests/               Automated tests and isolated test helpers
  docs/                Historical research, design, import and migration reports
  app/, components/,
  db/, build/          Separate retained React/Next/Cloudflare scaffold/tooling
  .local/              Ignored local database/uploads/runtime files
  backups/             Ignored database backups; never presentation material
  package.json         Scripts, dependencies and Node version
  vercel.json          Deployment routing, assets and Function configuration
```

The top files to open in front of an examiner are `local/server.mjs`, `web/app.js`, `local/catalog-read.mjs`, `web/variant-selection.mjs`, `local/database.mjs`, the SQL migrations, `local/shop-offers.mjs`, `local/admin-auth.mjs` and `lib/rules.ts`.

## 1.5 Architecture classification

It is best described as a **single application with modular backend code**, deployed using **serverless Function entrypoints plus static assets**. These descriptions do not conflict: “monolithic/modular” describes how application logic is organized; “serverless” describes execution/hosting. It is not a collection of independently deployed business microservices. Locally the same handler can run behind a persistent Node HTTP server. [S2, S17]

---

# 2. How the website works internally

## 2.1 Architecture diagram

```text
Browser opens a Nearbuy URL over HTTPS
                 |
                 v
Vercel routing / static asset delivery
  |                             |
  | assets                      | page/API request
  v                             v
public/ CSS, JS, images    api/index.mjs or api/[...path].mjs
  |                             |
  |                             v
  |                     local/vercel-handler.mjs
  |                             |
  |                             v
  |                     applicationHandler(req, res)
  |                     in local/server.mjs
  |                             |
  |              auth + validation + domain handler
  |                             |
  |                             v
  |                   asynchronous database interface
  |                    /                       \
  |          local SQLite file          remote Turso/libSQL
  |                             |
  |                       rows -> JSON / HTML
  |                             |
  +-------- browser fetch <-----+
               |
        JavaScript renders/updates the DOM

Image upload: browser -> /api/upload -> Cloudinary adapter
Image read:   browser -> /uploads/<opaque-id>.jpg -> image adapter

Local alternative: Node HTTP listener -> same applicationHandler
```

This shows the configured design. Actual production credentials and provider selection were not inspected.

## 2.2 Homepage and initial rendering

1. A browser requests `/`. Vercel configuration routes the root page to `api/index.mjs`; local use goes directly to the HTTP handler. [S1–S2, S17]
2. `applicationHandler` checks the request and reads the HTML template from `web/index.html` through `getHtmlTemplate`.
3. It replaces title/description/template placeholders and includes runtime metadata as a **non-executable** `application/json` script element. Some product/shop content and SEO metadata are generated server-side; the home interface is largely built by browser JavaScript. This is manual templating, not React SSR. [S2]
4. The browser loads CSS and module JavaScript. `theme.js` runs before the styles to apply saved light/dark attributes. CSS variables define shared colors/spacing. [S5, S18]
5. `web/app.js:init()` parses the runtime JSON, checks session/catalogue data, and chooses the appropriate UI module. The current runtime block includes hardcoded counts; do not treat displayed counters as independently verified database statistics. [S2, S5]
6. `fetch` obtains JSON for models, shops and the current session. `render`/page modules turn that data into DOM markup. Session storage may supply an earlier catalogue during initial loading; fresh requests still occur. [S5]

## 2.3 Product search

The current grouped path is `web/catalog-ui.mjs -> GET /api/models?... -> listModels()`.

`listModels` reads approved active model/variant records, categories and eligible shop offers. It groups offers in memory by product, matches query text against the model and child variant information, applies filters, calculates starting prices/shop counts, sorts by price and optionally paginates. It sends `{models, facets, total, ...}` as JSON. The browser displays one card per model. [S6]

An older, separately retained path is `GET /api/search -> discover()`. It works with flat `products` and `listings`, stock confirmation freshness, location/radius and legacy ranking. **Do not explain this as if it is identical to the current grouped offer search.** [S2, S8]

## 2.4 Opening a model and choosing a variant

1. A model page calls `GET /api/models/<id-or-slug>`.
2. `getModel` reads its parent, approved child variants, offers and optional selected-shop context. [S6]
3. `initialSelection` uses URL options or the configured default variant. The default is ordinarily the cheapest base-price variant unless locked by an admin. [S7, S9, S12]
4. The browser already has the relevant variants/offers. A selector click calls `selectVariant`; it resolves to an existing configuration and updates the price, image, specs and offer list without a page reload. [S6–S7]
5. URL query parameters preserve/share the selection. This is URL state, not a new database record.
6. `compareOffers` puts available/low-stock offers first, sorts by price and flags one first eligible offer as Best price. [S7]

**Example:** a fictional teaching model has 128 GB/Black and 256 GB/Blue configurations. Selecting 256 GB cannot invent a 256 GB/Black record; the matching logic selects an existing record according to its compatibility/scoring rules.

## 2.5 Shop registration and approval

1. Owner submits email/password to `POST /api/auth/signup`; backend validates, salts/hashes the password and creates the account and a session. [S2]
2. The owner immediately accesses the dashboard. Account access is not the same as public shop approval. [S10]
3. `POST /api/shops` calls `shopDetails` to validate editable fields, then `createShop` stores the shop as `pending` and associates the signed-in owner. Visitor suggestions can also create pending, unassigned shops. [S2, S10]
4. Owner can prepare details/inventory while pending. Only editable shop states are allowed; ownership is checked server-side. [S10]
5. Admin signs in separately and submits `POST /api/admin/shop-status` with shop ID and a valid decision. Rejection requires a reason. An audit record is saved with the change. [S11–S12]
6. Public queries require active/approved, nonarchived shops. Approval therefore changes eligibility without deleting/recreating inventory. Owner status refresh sees the updated state. Public caching can delay a previously cached directory response; no instant real-time push guarantee exists. [S6, S10, S12]

## 2.6 Adding/updating inventory

Owner selects an approved model, retrieves its variants through `/api/shop/variants`, then posts a shop ID, variant ID, positive price, allowed stock status and optional genuine HTTPS product URL to `/api/shop/offer`.

The backend verifies account/ownership, checks that the shop can be edited and that the variant exists, then uses a transaction to upsert the offer and append price/history/audit entries. A shop edit changes `source` to `shop` and `is_seed` to zero so seed maintenance will not overwrite it. CSV imports validate all rows and apply them atomically. [S10, S15]

## 2.7 Image workflow

`web/app.js:compressed()` uses `createImageBitmap` and Canvas to resize images to a maximum dimension of 1200 pixels and produce a JPEG data URL. The browser posts it to `/api/upload`. The server requires owner authentication, checks JPEG/base64 input and a 650,000-byte decoded limit, then generates an opaque filename. [S2, S5]

The configured adapter either writes a local test file or performs a signed multipart upload to Cloudinary. The application returns `/uploads/<UUID>.jpg`; a later image request resolves that ID through the adapter. Cloudinary reads first retrieve authenticated asset metadata and then image bytes. Signed deletion is implemented in the adapter, but a general user-facing image-deletion endpoint is **not verified**. Uploaded photos and checked-in catalogue pictures are different storage paths. [S13]

## 2.8 Errors

Frontend validation gives quick feedback; backend validation is authoritative. The dispatcher checks method/origin/JSON/body size, domain functions reject invalid operations, transactions roll back failed writes, and JSON errors carry HTTP status codes. Unexpected errors are generally returned as a generic retry message while server logs contain diagnostic information. Client modules show errors, empty states, loading indicators and re-enable buttons. Initial module/database-startup failures can prevent the handler from becoming ready; they are not automatically healed by a UI error message. [S2–S3, S5–S6, S10–S13]

---

# 3. Dataset and database analysis

## 3A. Database fundamentals

**SQLite is relational:** information is divided into related tables. **SQL** is the language used to create, query and update them. Locally the implementation uses Node’s SQLite file connection. The hosted adapter uses Turso/libSQL, which supports SQLite-compatible SQL. Exact deployed database URL/provider is **Not verified** because no secrets/environment/production records were accessed. [S3]

A **schema** is the structure/rules of a database. A **table** groups one kind of record; a **row/record** is one entry; a **column** is one attribute. `offers` is a table, one shop–variant offer is a row, and `price` is a column.

A **primary key** uniquely identifies a row. A **foreign key** points to a row in another table. `offers.id` is a primary key, while `offers.variant_id` references `catalog_variants.id`. `UNIQUE(variant_id, shop_id)` prevents duplicate offers for the same pair. [S4]

The final database is **not just `schema.sql`**: startup applies five versioned migrations. `schema_migrations` records which versions were applied. Migrations add the new catalogue and change older columns/constraints. [S4]

Each warm application module opens/reuses a database adapter; there is no explicit application-wide connection pool. Remote transactions use a Turso write transaction; local transactions use `BEGIN IMMEDIATE`, commit and rollback. The local API shape is asynchronous, but its underlying `DatabaseSync` operations still execute synchronously. [S3]

Persistence means saved changes outlive a request/process. Local SQLite persists in its file. Shared remote Turso storage is intended to outlive Vercel instances/redeployments. Vercel temporary disk is not shared durable storage; explicit SQLite/mock overrides still exist and should not be presented as durable hosting. [S2–S3]

## 3B. Actual tables — all 26 relevant tables

Types: `TEXT` stores strings, IDs, ISO dates and JSON text; `INTEGER` stores counts/flags; `REAL` stores prices/coordinates. SQLite uses type affinities rather than the strict type system of some other databases. `NULL` represents a missing value, not zero. JSON validation/check constraints are present on several new catalogue columns. [S4]

All examples below are descriptions of record types, not disclosures of stored user data. Unless stated otherwise, the primary key is `id TEXT`.

| Table | Purpose / important columns and types | Declared relationships / constraints |
|---|---|---|
| `users` | Owner/shop accounts: email/password hash/role/created/deleted timestamps `TEXT`; migration adds account `status TEXT`. | Unique email; status constrained to pending/active/suspended. Buyer login not required. |
| `sessions` | Owner sessions: hashed token ID, `user_id TEXT`, `expires_at TEXT`. | FK to `users`; session ID is the hashed token, not a password. |
| `admins` | Separate administrator accounts; email/hash/timestamps `TEXT`, failed-attempt count `INTEGER`, lock/disable timestamps. | Unique email; independent of shop ownership. |
| `admin_sessions` | Admin session ID, admin ID, created/last-seen/expiry dates `TEXT`. | FK to `admins`. |
| `categories` | Category ID/name `TEXT`, optional archive timestamp. | Referenced by products and models. |
| `shops` | Name/address/area/city/contact/maps/hours/photos/categories/status/evidence `TEXT`; coordinates `REAL`; sample flag `INTEGER`; owner ID and timestamps. | FK owner to `users`; approval status CHECK. Migration makes missing address/contact/coordinates/hours representable. Categories/photos/hours also use JSON text; shop categories are not a separate normalized join table. |
| `products` | Legacy flat catalogue: brand/model/name/category/aliases/specs `TEXT`; launch year `INTEGER`; reference price `REAL`; provenance and archival fields. | FK to categories; includes canonical/archive mapping fields. Historical and source records remain here. |
| `catalog_products` | Current parent model: unique slug/group key, brand/model/category, option axes/specs/images JSON text, release year, default variant, approval and timestamps. | FKs category and default variant; migration adds self-referencing redirect target and integer default lock. |
| `catalog_variants` | Child configuration: parent ID, legacy-product ID, unique slug, options/specs/images JSON, base price `REAL`, currency/approval/timestamps. | FKs to parent and legacy `products`; unique legacy link; positive-or-null base-price CHECK. |
| `catalog_legacy_map` | Old ID/slug to new model/variant mapping. | PK legacy ID; FKs to legacy product, variant and parent; unique variant and legacy slug. |
| `offers` | Current variant–shop offer: price `REAL`, stock/currency/source/update `TEXT`, in-stock/seed flags `INTEGER`, optional URL and seed-run link. | FKs variant/shop/seed run; unique variant–shop pair; price, stock, approval/source and flag CHECKs. |
| `offer_history` | Historical offer price/status, actor ID, seed flag and date. | FK offer with ON DELETE CASCADE; actor ID is a logical reference, not a declared FK. |
| `listings` | Legacy confirmed stock tied to a flat product and shop: min/max price `REAL`, currency/status/confirmation date/by `TEXT`, quantity/negotiable/sample flags. | FKs shop/product. Distinct from the new offers table. |
| `listing_events` | Legacy listing create/edit/confirmation events with before/after JSON and actor/date. | `listing_id` and `actor_id` are stored IDs but do not have declared FKs in the base schema. |
| `reports` | Customer reports: listing ID, kind, hashed device/network identifiers, created/resolved dates. | FK listing; duplicate voting is additionally controlled by application checks. |
| `reviews` | Stored ratings: shop/user IDs, integer rating, text and dates. | FK shop; `user_id` is not a declared FK. Ranking reads ratings, but a complete public review-submission feature was not verified. |
| `search_logs` | Query, integer result count/zero-result flag, event kind, optional shop ID and date. | No declared user/shop FK; supports aggregate analytics. |
| `shop_counts` | Daily integer counts of views/direction events. | Composite PK `(shop_id,day,kind)`; FK shop. |
| `admin_actions` | Audit actor/kind/target/details/date, before/after JSON and reversal fields. | Actor and target are polymorphic logical IDs; no declared FK to every entity. |
| `import_batches` | Import type/source/hash/report, total/inserted/duplicate/error counts, dry-run flag and actor/date. | Independent audit/provenance record. |
| `source_checks` | Entity type/ID, source URL, date, result and notes. | Logical polymorphic entity reference, not a declared FK. |
| `rate_limits` | Bucket ID, request count `INTEGER`, expiry `TEXT`. | PK bucket ID; requests increment via upsert. |
| `catalog_requests` | Owner requests: user/shop IDs, product/variant kind, JSON payload, review status/note/date, seed metadata. | FKs user/shop/seed run and, after migration 005, resulting model/variant; deleting user sets user link null. |
| `catalog_seed_runs` | Seed string, stock distribution JSON, created/wiped dates and report. | Referenced by generated offers/effects/requests. |
| `catalog_seed_effects` | Queue/target and before/after statuses for a seed run. | FK seed run; target is a logical ID so a wipe can selectively restore seed-made approvals. |
| `schema_migrations` | Applied version `INTEGER PRIMARY KEY`, application date `TEXT`. | Prevents reapplying completed schema versions. |

**Constraints versus application logic:** many structural links are genuine foreign keys, but not every ID-looking column is a foreign key. Duplicate configuration detection, valid defaults, ownership and approval permissions also require application checks. JSON validity does not by itself guarantee meaningful specifications. [S4, S9–S12]

### Relationship diagram

```text
categories 1 ---- many catalog_products 1 ---- many catalog_variants
                         |                         |
                         | default_variant_id      | 1
                         +-------------------------+ |
                                                   many
users 1 ---- many shops 1 ------------------------ offers
                   |                               |
                   |                               +--- many offer_history
                   +--- many listings --- products (legacy flat records)
                                |
                                +--- reports / listing_events

admins --- admin_sessions       users --- sessions
admin_actions audits many kinds of entities
catalog_legacy_map connects preserved old products to current variants/models
```

An offer is the **junction record** implementing the many-to-many relationship between shops and variants. Price belongs to this relationship: a variant has one reference/base price, but each shop may list a different offer price. Stock is stored on offers (new flow) and listings (legacy flow), not in a single universal `stock` table.

There is no dedicated “approvals” table. Shop approval is `shops.status`; catalogue/offer approval is an `approval_status`; requested additions have `catalog_requests.status`. Legacy confirmations are recorded through listing timestamps/by fields and listing events. [S2, S4, S10, S12]

## 3C. Dataset origins and verified counts

The data is **mixed**, not a single fully verified live retail feed:

1. `lib/seed.ts:sampleData()` defines synthetic sample products, sample shops and fabricated demonstration listings. These have sample flags. It is application seed generation, not an external factual stock feed.
2. Shop CSVs/JSON manifests and `docs/DATA-SOURCES.md` document researched listings and source checks. A shop’s appearance in a directory does not establish inventory. These source pages were not revalidated online during this study.
3. `replaceCatalogue` accepts a user-supplied product JSON dataset, validates it, stores provenance/hash and marks imported products `user_supplied_unverified`. The original dataset’s ultimate author/licence/collection methodology is **Not verified** from the supplied file metadata alone.
4. Research importers/manifests contain manufacturer model/specification sources; many older records are archived. They do not automatically create genuine shop stock.
5. `seedCatalog` creates deterministic demonstration shop–variant offers with indicative prices and `is_seed=1`. Owner updates create/promote shop-entered offers separately. [S14–S16]

Files/formats present include CSV shop lists/templates, JSON research manifests, SQL schemas/migrations, a committed SQLite seed snapshot and runtime-generated JSON metadata. Database content is dynamic when owners/admins update it; source manifests and checked-in seed files are versioned snapshots.

### Verified committed seed snapshot — not production totals

| Quantity | Count | Interpretation |
|---|---:|---|
| Active categories | 11 | Category records in `local/seed.sqlite`. |
| Legacy flat `products` total | 1,353 | Includes archived historical rows. |
| Active canonical flat product rows | 922 | These are configuration/source rows, not 922 distinct model pages. |
| Archived flat products | 431 | Preserved historical records. |
| Current parent models | 165 | All nonarchived in this snapshot. |
| Current variants | 922 | All nonarchived in this snapshot. |
| Shop records total | 54 | Includes archived/sample records. |
| Nonarchived approved, nonsample shops | 32 | Public-directory eligibility in this snapshot. |
| Shop sample flags across all records | 20 sample; 34 nonsample | These totals include archived entries and must not be confused with public shop count. |
| Offers total | 29,505 | All stored offers, not necessarily all publicly visible. |
| Seed offers | 29,504 | 922 × 32 generated pairs. |
| Shop-entered offers | 1 | Indicates provenance, not independent verification of a market quote. |
| Offer status counts | 16,369 available; 5,866 low stock; 4,446 out of stock; 2,824 unavailable | Stored labels, mostly generated demonstration data. |
| Legacy listings | 241 total; 0 nonarchived | Explains why a confirmed-stock query can be empty despite thousands of offers. |
| Legacy mappings | 922 | Preserved old IDs/slugs. |
| Catalogue requests / offer history | 0 / 1 | Counts in this snapshot, not promised live queue sizes. |
| Source checks / import batches / schema versions | 383 / 15 / 5 | Provenance and migration records. |

Of the 922 active flat rows, 918 are explicitly tagged `user_supplied_unverified`; four have no catalogue-status tag. Absence of that tag does not prove verification.

Older documentation correctly records an earlier stage of **164 models, 918 variants and 29,376 offers**. Later changes produced the snapshot above. Always identify the snapshot/date rather than presenting an old report or hardcoded homepage counter as a current production query. [S16]

### Where indicative prices came from

The JSON import code stores an example conversion rate of **94.9245 INR per USD, dated 2026-10-16**, and rounds converted estimates to the nearest INR 100. This is a stored historical transformation constant, **not a current exchange-rate lookup or live Indian shop price**. `getShopPrices` then applies seeded shop factors/category jitter to generate varied demonstration offers. Genuine owner-entered values follow a separate path. [S14–S15]

## 3D. Data operations and three real code examples

| Operation | Actual implementation |
|---|---|
| Create | Owner signup/shop submission, admin `create-product`, `addVariant`, `writeOffer`, CSV/import insert operations. |
| Retrieve | Prepared `SELECT` queries through `.get()` or `.all()`; `listModels`, `getModel`, owner catalogue and admin dashboard. |
| Update | `UPDATE` for shop moderation/details; offer upsert for one variant–shop pair; audit/history writes. |
| Delete | Soft archival using `deleted_at` for many business records; actual session deletion on logout/expiry; restricted seed cleanup and image adapter deletion. No general public `DELETE` API was verified. |
| Search | `matchProduct`, `listModels` and legacy `discover`. |
| Filter | Category/brand/spec/price in grouped search; area/radius/freshness in legacy discovery; assignment/status filters in admin. |
| Sort | Model starting price; offer availability tier then price; legacy stock rank/distance/freshness. |
| Compare | Join eligible offers to the exact variant and mark the cheapest eligible row. |
| Validate | API field checks, allowed roles/statuses, positive prices, SQL constraints, JSON checks and CSV validation. |
| Prevent duplicates | UNIQUE IDs/slugs/pair keys, normalized group keys, Set/Map checks and idempotent imports/migrations. |

**Example 1 — ownership query, actual SQL from `ownerShop` (S10):**

```sql
SELECT s.* FROM shops s JOIN users u ON u.id=s.owner_id
WHERE s.id=? AND s.owner_id=? AND s.deleted_at IS NULL
AND u.deleted_at IS NULL AND u.status='active'
AND u.role IN ('owner','shop')
```

- `SELECT s.*` returns fields from the shop alias `s`.
- `JOIN users` links the shop owner to an account.
- The two `?` placeholders receive the requested shop ID and authenticated user ID separately from SQL text.
- `deleted_at IS NULL` excludes archived records; active account/allowed-role conditions enforce access.
- A later application check decides whether the shop’s approval state allows editing. Ownership and approval are different tests.

**Example 2 — exact-variant offer identity, actual constraint (S4):**

```sql
UNIQUE(variant_id,shop_id)
```

This allows the same shop to sell many variants and the same variant to be sold by many shops, but forbids duplicate current offers for one pair. A `price` field is deliberately not part of the unique identity: updating a price should update the same offer.

**Example 3 — Best price, actual code from `compareOffers` (S7):**

```js
const active=o=>['available','low_stock'].includes(o.stock_status);
rows.sort((a,b)=>Number(!active(a))-Number(!active(b))||a.price-b.price||a.shop_id.localeCompare(b.shop_id));
const best=rows.find(active);if(best)best.isBestPrice=true;return rows;
```

- `active` defines which statuses are eligible.
- The sort puts eligible rows first; if their group is equal it compares numeric price; if tied it compares shop IDs deterministically.
- `find(active)` chooses just the first eligible row. If all shops are out/unavailable, no Best price is awarded.
- This is deterministic comparison logic, not an AI prediction.

## 3E. Data science relevance

This is a **data-driven application** because functionality depends on collecting, validating, relating, filtering and analysing structured records. Product features form attributes; prices/statuses are observations with provenance. The same stored data can answer business questions without changing page code.

Implemented processing includes Unicode/case/whitespace normalization, category mapping, duplicate detection, valid-value checks, missing-value handling, model grouping, varying-axis detection, price transformation, deterministic seed generation, joins, ranking, sorting and aggregate counts. [S8–S16]

Missing contact/coordinates can remain NULL. UI fallbacks say information is unavailable; invalid prices/ranges are rejected. Null base prices are handled as missing and generally sorted after valid prices when selecting a default. The product import does not make missing values true by guessing them.

Existing admin analytics include search/zero-result counts, shop approval counts, direction taps, stale listings and owner confirmations. Possible additional analyses—**not claims of currently implemented dashboards**—include price spread by model/category, request demand, source freshness and stock-change rates. [S12]

Limitations: mixed provenance, mostly synthetic offer statuses/prices, sparse shop-entered history, archived legacy confirmations, small/local coverage and missing values. There is no representative labelled training dataset or validated prediction accuracy. Any future ML experiment must separate synthetic and real observations and prevent data leakage.

---

# 4. Algorithms and programming logic

An **algorithm** is a sequence of steps; a **database query** is a request for records/updates; a **business rule** expresses a policy such as “pending shops are hidden”; an **ML model** learns parameters from training data. A SQL query or a weighted formula is not automatically ML.

## 4.1 Product matching and fuzzy search [S8]

Input: product name/brand/model/aliases and a query. Output: match score 100, 60, 1 for empty query, or zero.

```text
Normalize text to lowercase alphanumeric strings.
Require numeric query tokens to match numeric/model-size words exactly.
If normalized query is a substring of a known field, return 100.
Otherwise require every token to match a field or an allowed edit-distance typo.
Return 60 for that fuzzy match, otherwise 0.
```

Levenshtein/edit distance counts insertions, deletions and substitutions needed to transform one string into another. It uses dynamic programming with a one-dimensional row. One distance computation is O(mn) time and O(n) auxiliary memory for word lengths m,n. Full search also loops over records/tokens, so it is not simply O(log N). “iphn 15” can tolerate a word typo while numeric safeguards help avoid substituting iPhone 14 for 15.

## 4.2 Suggestions [S5]

Input: text typed in the homepage product-search box. Output: up to seven matching catalogue suggestions. Pseudocode: lowercase query -> filter cached catalogue `_search` strings with `includes` -> take first seven -> render escaped buttons -> support keyboard arrows/Enter/Escape. This is a simple substring filter, not learned autocomplete. It applies to that retained homepage widget; the grouped search form uses its own controls. Cost is roughly linear in loaded catalogue text scanned.

## 4.3 Category/brand/price/spec filters [S6, S8]

Input: URL parameters. Output: matching models/listings and facets. Pseudocode: validate price range -> discard parents outside category/brand -> retain variants matching requested specs/text -> collect eligible offers -> compute price bounds -> sort/paginate. Example: laptops, selected brand, storage 512 GB and a maximum INR amount. Filtering is deterministic and performed with SQL retrieval plus JavaScript filtering; there is no verified full-text/vector search engine.

## 4.4 Grouping and detecting configuration axes [S9]

```text
Read active canonical nonsample flat products.
Normalize (category, brand, model) and group using a Map.
For each group, find spec keys with different values.
Keep constant keys as common specs.
If two keys map one-to-one across records, combine into Configuration.
Create stable IDs/mappings and choose cheapest valid base-price default.
Report duplicates/missing values/inconsistent years before applying.
```

Input: flat product records. Output: parent models, child variants, option axes and a quality report. Example: constant processor remains a specification; varying storage becomes a selector. RAM/storage that always occur in fixed pairs can become one Configuration selector. The base grouping scan is linear in records; axis comparisons add work depending on spec-key count. Do not claim the entire migration is always O(N).

## 4.5 Variant resolution [S7]

Input: existing variants, requested options and the most recently changed axis. Output: one valid existing variant.

```text
Honor a direct valid variant ID if provided.
Prefer candidates matching the changed axis.
Score candidates by number of requested axis matches.
Break ties by lower base price, then ID.
Return the best existing candidate; never generate a new combination.
```

Example: selecting a storage option may adjust colour to a combination that exists. With V variants and A axes, scoring/sorting performs roughly O(V A + V log V A) work in this implementation because the comparator can calculate scores repeatedly. For the small model-specific lists, this is practical.

## 4.6 Price comparison and ordering [S6–S7]

Input: offers for the selected variant. Output: ordered offer rows and at most one Best price flag. Eligible statuses are available/low stock. Sort by eligibility, ascending price and stable shop ID; choose first eligible offer. Typical comparison-sort cost is O(S log S) for S shops. Example: a cheaper out-of-stock offer stays visible but cannot beat an available offer for the badge. No ML is involved.

## 4.7 Deterministic estimated prices and stock [S15]

Input: base price, category, product ID, shop IDs and seed/configuration. Output: repeatable illustrative prices and stock labels.

```text
Hash seed/product/shop identifiers into repeatable pseudo-random values.
Select a shop factor, category-scaled jitter and optional daily drift.
Multiply base price, round to the shop's ending style, clamp to 85–115%.
Nudge duplicate prices within bounds; sort eligible estimates.
Assign stock from configured cumulative probabilities.
Ensure the seeded variant has an available shop if possible.
```

The pricing generator uses FNV-1a/Mulberry32-style mixing; stock seeding uses a SHA-256-derived unit value. Default stock probabilities are 55% available, 20% low, 15% out, 10% unavailable. These are **simulation rules**, not measurements. Same seed/input gives stable values. Tie resolution can add repeated searches, so do not claim a simple fixed linear runtime for all cases.

## 4.8 Legacy stock freshness and ranking [S8]

Input: legacy listing timestamp/status, customer reports, distance and review aggregates. Output: freshness/dispute label and rank.

```text
Find age since owner confirmation.
After 48 h show caution; after 7 days label stale; after 30 days hide by default.
Deduplicate recent negative reports by device OR network hash.
Two independent eligible negative reports can dispute availability.
Compute a manual weighted score; sort availability tier before score.
```

Distance uses the Haversine formula over latitude/longitude; it estimates straight-line Earth-surface distance, not driving distance. The score weights are distance 40, freshness 35, Bayesian-smoothed rating 15 and availability 10. Rating smoothing uses a prior mean 3.8 and prior weight 20, preventing two perfect reviews from automatically dominating many established reviews. This is a basic statistical/heuristic method, not a trained recommender. The grouped offers page primarily compares price and stock, not this entire legacy ranking.

## 4.9 Shop approval and permissions [S10–S12]

Input: authenticated account, target shop and requested action. Output: allowed update or HTTP error. Pseudocode: authenticate -> check role -> check shop ownership for owner routes -> check editable state -> validate fields -> transaction -> audit. Owner-editable listing states are pending/active/rejected. Held/deactivated shops cannot self-reactivate. Only admin moderation makes a listing public. This is a business rule enforced with SQL and conditions.

## 4.10 Duplicate prevention and validation [S4, S9, S14]

Input: imported/submitted records. Output: accepted unique records or validation errors. Normalize identities, track IDs/titles in Sets, use stable grouping keys, enforce SQL UNIQUE constraints and reject duplicate option signatures. Dry-run import reports errors before an apply step. Repeated import of identical source data is designed to avoid duplicate insertion (idempotency). Checks include positive finite prices, bounded strings, permitted statuses and valid coordinate pairs.

## 4.11 Authentication algorithm [S2, S11]

```text
Signup: validate email/password -> generate random salt -> password hash -> user row.
Login: locate account -> recompute password hash -> timing-safe comparison.
Generate 32 random bytes for an opaque session token.
Store SHA-256(token) with account/expiry; send token in HttpOnly cookie.
Later request: hash cookie token -> find unexpired allowed session/account.
Admin additionally checks inactivity and disabled status.
Logout/expiry: delete session; do not reconstruct it from a signed cookie.
```

Owner passwords use scrypt; administrator passwords use Argon2id. These expensive password-hashing functions are different from fast SHA-256 token hashing. None of this requires guessing or printing a password.

---

# 5. AI/ML honesty check

**No active machine-learning training, prediction/inference pipeline or AI-provider API integration was found in the inspected application paths.** The active frontend/backend/shared modules do not establish use of Pandas, NumPy, scikit-learn, TensorFlow or PyTorch. There are no verified learned weights, model artefacts, training metrics, train/test split or inference endpoint. AI coding assistance is a development method; it does not make the deployed application an AI system.

Real implemented data-science-adjacent work: structured data, normalization, joins, validation, data quality, statistical smoothing, rankings, price aggregation, provenance and analytic counts. Describe it as a **data-processing and comparison application with scope for ML**. [S8–S16]

| Future feature — not implemented | Required additional data / responsible evaluation |
|---|---|
| Fair-price estimation / price prediction | Genuine dated transactions or verified quotes, model/variant/condition, region, shop, promotions and sufficient price history. Use time-aware train/test splits, compare with simple median baselines, report MAE; exclude seeded target prices. |
| Personalized product recommendations | Consented clicks/saves/preferences and meaningful product features, with anonymous-user/privacy handling. Start with content-based similarity; evaluate ranking relevance and avoid claiming current price-sort cards are personalized. |
| Demand forecasting | Actual sales or enquiry counts over many dates, seasonality, promotions and stock-outs. Search logs alone indicate interest, not confirmed purchases. Evaluate against historical-average/seasonal baselines. |

For the viva: “My current contribution is the data foundation. A valid ML extension requires real observations and evaluation; training on synthetic prices and claiming retail prediction accuracy would be misleading.”

---

# 6. Frontend, backend and API reference

The frontend uses DOM updates, template strings, event delegation and Fetch, rather than active React components. Shared `UI` helpers create reusable button/input/select/badge/table/skeleton markup. The backend receives requests through Node’s HTTP handler or the Vercel bridge and dispatches by URL/method. Communication uses same-origin JSON requests and responses. [S2, S5–S7, S10–S13, S17]

**GET** reads data; **POST** submits an action/create/update in this app. **PUT** generally replaces a resource, **PATCH** partially updates it, and **DELETE** requests deletion; these meanings are HTTP concepts, but the active Nearbuy API does not generally implement those three methods. It uses action-oriented POST routes such as `shop-details` and `shop-status`. Call it a JSON HTTP API or REST-style API, not strict textbook REST throughout.

| Actual endpoint | Method / access | Important input | Output / action |
|---|---|---|---|
| `/healthz` | GET / public | None | Database read check and `ok` when healthy. |
| `/api/runtime` | GET / public | None | Feature metadata. |
| `/api/session` | GET / cookie-aware | Owner cookie if present | Current owner identity/config or null user. |
| `/api/models`, `/api/products` | GET / public | q, category, brand, min/max, `spec.<key>`, shop, page/limit | Parent-model cards, facets and totals. |
| `/api/models/<id-or-slug>` | GET / public | Identifier; optional shop | Model, variants, offers and selected-shop context, or archive information. |
| `/api/catalog-shops/<id>` | GET / public approved shop | Optional category | Shop details, category counts and grouped products. |
| `/api/shops` | GET / public | None | Approved public shop directory. |
| `/api/shops/<id>` | GET / public approved shop | Shop ID | Legacy shop/details/listing payload. |
| `/api/catalogue` | GET / public | None | Active canonical flat product records. |
| `/api/search` | GET / public | q/product/category, currency, coordinates, radius, area, stock/open/negotiable, price/sort | Legacy products, visible confirmed listings and unconfirmed shop candidates. |
| `/api/products/<id>` | GET / public | Legacy ID | Legacy product and visible listings. |
| `/api/simulation`, `/api/catalogue-assignments` | GET / public | Query/category/shop/pagination filters | Retained indicative-assignment view data; distinct from owner-confirmed stock. |
| `/api/auth/signup`, `/api/auth/login` | POST | Email/password, same-origin JSON | Owner authentication, session cookie and identity. |
| `/api/auth/logout` | POST | Cookie | Deletes owner session and expires cookie. |
| `/api/shops` | POST / owner or visitor | Valid shop details | Pending shop; owner attached if authenticated. |
| `/api/shop-details` | POST / own editable shop | shop_id and editable fields | Validated update; cannot set approval/ownership. |
| `/api/shop-resubmit` | POST / own rejected shop | shop_id | Pending re-review state. |
| `/api/owner` | GET / owner | Cookie | Retained owner workspace payload. |
| `/api/shop/catalog` | GET / owner | Cookie | Own shops/offers, categories and approved model choices. |
| `/api/shop/status` | GET / owner | `shop` | Current owned shop status/details. |
| `/api/shop/variants` | GET / owner | `shop`, `product` | Approved variants for adding inventory. |
| `/api/shop/offer` | POST / own editable shop | shop_id, variant_id, price, stock_status, optional URL | Upsert, history and audit. |
| `/api/shop/history` | GET / owner | `offer` | Owned offer’s price history. |
| `/api/shop/offers.csv` | GET / owner | `shop` | CSV export. |
| `/api/shop/import` | POST / owner | shop_id, CSV text | Validated atomic bulk updates. |
| `/api/shop/request` | POST / owner | shop_id, kind, bounded payload | Pending catalogue addition request. |
| `/api/listings`, `/api/listing-edit`, `/api/confirm` | POST / owner | Legacy listing/shop fields | Legacy stock creation, edits or confirmations. |
| `/api/upload`; `/uploads/<id>.jpg` | POST owner; GET image | JPEG data URL; opaque image ID | Upload or image delivery via adapter. |
| `/api/reports` | POST / public with limits | listing_id, report kind | Deduplicated legacy listing report. |
| `/api/shop-view`, `/api/direction-tap` | POST / public with limits | shop_id | Aggregate daily event counters. |
| `/api/admin/session`, `/api/admin/dashboard`, `/api/admin/shops`, `/api/admin/data` | GET / admin except setup-aware session check | Filters/page/search as appropriate | Admin identity, metrics and management records. |
| `/api/admin/setup`, `/api/admin/login`, `/api/admin/logout`, `/api/admin/password` | POST | Setup credentials/token or authenticated password fields | Admin account/session lifecycle; no default password. |
| `/api/admin/shop-status`, `shop-edit`, `shop-delete`, `shop-verify`, `request-changes`, `undo` | POST / admin | Shop/action ID and validated decision/details/evidence | Moderation, soft archive, evidence or supported reversal. Prefix `/api/admin/` applies to every name. |
| `/api/admin/catalog/data` | GET / admin | None | Models/variants/users/shops/requests/quality data. |
| `/api/admin/catalog/create-product`, `save-product`, `add-variant`, `save-variant`, `merge`, `split`, `move-variant` | POST / admin | Appropriate catalogue IDs/specs/options | Transactional catalogue management. Same `/api/admin/catalog/` prefix for each action. |
| `/api/admin/catalog/create-shop-user`, `link-shop-user`, `unlink-shop-user`, `user-status`, `review-request` | POST / admin | Account/shop/request and decision data | Assignment, access status or request review. |
| `/api/admin/import`, `/api/admin/export` | POST / GET admin | CSV/import options; export type | Dry-run/apply report or CSV. |
| `/api/admin/field-shop`, `field-stock`, `report-resolve`, `parse-location`, `product-save`, `product-merge`, `remove-samples` | POST / admin | Action-specific validated fields | Retained field/legacy/moderation utilities. |

Inputs are summaries, not a claim that every combination is valid. Most modifying requests require `Content-Type: application/json` and matching Origin. JSON response shape is endpoint-specific, not one universal object. The server rejects unsupported methods and malformed/oversized payloads. [S2, S10–S12]

**Frontend validation** improves convenience (`required`, input type, min/max, form messages). **Backend validation** protects data when someone bypasses the UI. A disabled button is not authorization. Database constraints are a third layer. [S4, S10–S12]

---

# 7. Running and deployment — commands explained, not executed

Required locally: Node.js **24.x**, npm and a checkout with its dependencies. Git is needed for normal repository/version-control operations. A browser is needed for UI use. No Python backend, Python virtual environment or separate local PostgreSQL server is required by this active runtime. [S1–S3]

```powershell
cd C:\Users\sidha\Downloads\nearby-stock-finder
npm ci          # install the lockfile dependencies; not executed in this study
npm run dev     # Node local/server.mjs
npm start       # scripts/start-local.mjs -> startLocalServer
npm run build   # scripts/build-local.mjs
npm test        # node:test suite; not executed in this study
```

These are supported commands, **not instructions to run migrations or change data tonight**. Startup itself creates/applies schema and can seed, so it is not an innocuous read-only inspection command.

Default local host is `127.0.0.1`, default port is **3000**, overridden by `HOST`/`PORT`. The normal local URL is `http://127.0.0.1:3000/`. `npm start` starts the local Node listener; it is not a Vercel deployment command. The generated `dist/local` package also has a startup script. The `*:hosted` commands belong to the retained framework/Cloudflare route and should not be confused with current Vercel deployment. [S1–S2, S18, S20]

| Variable name only | Purpose / configuration meaning |
|---|---|
| `PORT`, `HOST` | Local listener location. |
| `LOCAL_DATA_DIR` | Local SQLite/uploads directory; default `.local`. |
| `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` | Remote database endpoint and private authorization. Never expose values to frontend/chat/Git. |
| `NEARBY_DATABASE` | Explicit provider selection; normally Turso on deployment. SQLite override still exists. |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Cloud image service configuration; private server-side values. |
| `CLOUDINARY_PUBLIC_ID_PREFIX` | Asset namespace. |
| `IMAGE_STORAGE` | Cloudinary or explicit mock/local selection. |
| `COOKIE_SECURE` | Secure-cookie option; Vercel also forces Secure in current code. |
| `ADMIN_SETUP_TOKEN` | Controlled first-administrator bootstrap. No default login credentials. |
| `SEED_SAMPLE_DATA` | `0`/`false` suppress initial sample generation; current code still seeds if unset on an empty catalogue. |
| `ALLOWED_HOSTS`, `VERCEL_URL`, `VERCEL` | Host/deployment handling; Vercel provides system variables. |
| `OWNER_AUTO_APPROVAL` | Legacy compatibility; current creation keeps new shops pending and local start forces this off. |
| `NEARBY_RUN_CLOUD_INTEGRATION`, `NEARBY_CLOUD_TEST_CONFIRM` | Explicit opt-in for a test that writes isolated cloud fixtures. Not ordinary application requirements; do not run it during this read-only study. |

Local use can use SQLite and local images without remote credentials if no cloud-provider environment forces them. Properly persistent hosted use needs both external database and image credentials. Their current live values are **Not verified**.

`vercel.json` sets `framework: null` (Other), `npm run build`, Node Functions and rewrites; it does not require a `.next` directory. Build strips TypeScript syntax for the local artifact, checks generated JavaScript syntax, copies browser assets to `public/` and runs isolated local smoke checks. That command writes generated files and starts a temporary process, which is why it was not run here. [S1, S18]

With a configured GitHub–Vercel integration, a push can trigger a build/deployment according to the project’s selected branches/settings. The user reports such integration; exact current dashboard settings/production commit are **Not verified** here. A Git push is not by itself proof that deployment succeeded. External services are connected at runtime through environment variables; credentials do not belong in browser code.

If the database cannot be opened during module startup, the Function may fail to initialize; if a later query fails, request handling may return a server error. There is no verified offline database retry queue guaranteeing owner writes. The service worker caches a shell/assets, deliberately excludes `/api/` and `/uploads/`, and cannot turn offline UI into current stock data. [S2–S3, S18]

---

# 8. Security and software-engineering fundamentals

| Concept | Implemented mechanism | Honest limitation |
|---|---|---|
| Authentication | Owner scrypt/admin Argon2id password verification and opaque random session cookies. | Email verification, password recovery and MFA are not verified/implemented in the visible owner flow. |
| Authorization | Separate admin sessions/handlers; owner ID and account-state checks; editable shop-state rules. | Must be enforced server-side; hiding `/control` navigation is not the security boundary. |
| Password hashing | Random salts; slow scrypt/Argon2id; timing-safe verification. | Hashing is one-way, not reversible encryption. Seeded account hashes remain a sensitive repository concern. |
| Sessions | Only token digest stored; HttpOnly cookies, expiry and logout deletion. Owner lifetime seven days; admin maximum twelve hours plus thirty-minute inactivity. | Cross-instance durability relies on shared storage. Existing database sessions are authoritative. |
| Login throttling | Rate buckets, administrator failed-attempt counters and temporary lockout. | Network-identity handling behind a proxy was not audited end-to-end here. |
| SQL injection defence | Bound `?` parameters; fixed/allowlisted sort/update fields. | Not every dynamically constructed SQL string is automatically safe; schema/table names are controlled by code. |
| XSS defence | HTML escaping of displayed values, restricted URLs/image IDs and CSP. | Extensive template-string/innerHTML use still warrants careful escaping review. No claim of zero XSS risk. |
| Origin/body validation | Same-origin check on POST, JSON checks, request-size limit and method validation. | This is a concrete control, not a claim of a separately implemented CSRF-token system. |
| Validation and integrity | CHECK/UNIQUE/FK rules plus application validation and transactions. | Some relationships are logical IDs, not enforced FKs; the deployed libSQL connection’s foreign-key setting was not freshly verified. |
| Secrets | Environment-based Turso/Cloudinary/admin setup configuration. | Never share actual keys, tokens, account records or `.env` files in a presentation. |
| Auditability | Admin actions, offer history, listing events, import/source logs. | Logging a change does not prove the underlying stock observation was genuine. |
| Testing | Node unit/integration, lifecycle/permissions/UI-handler and adapter tests are present. | Current study did not execute them or certify the live deployment. |
| Version control | Git records commits/branches; GitHub stores the repository. | GitHub is not the database host; deployment is an additional integration. |

## The five prior review issues — current at 721df97

1. **Password-hash session signing:** previous code treated a stored password hash as a session-signing secret. If the seed database was available, that was dangerous. The current code uses random opaque tokens and only accepts database-backed sessions, removing that fallback. A committed seed with account hashes still needs privacy/security attention; do not demonstrate or expose those records. [S2, S11]
2. **Expired admin sessions reviving:** previous fallback could recreate a deleted expired session. Current `adminIdentity` returns null/deletes the expired session and does not reconstruct it. Explain expiry as “the remembered login is no longer valid.” [S11]
3. **Ephemeral storage fallback:** current defaults enforce remote credentials on Vercel, but explicit SQLite/mock overrides remain. Such overrides are suitable only for deliberate isolated testing, not a claim of persistent production storage. A classroom form submission followed by a page refresh does not prove redeployment durability. [S2–S3]
4. **CSP conflict:** executable inline runtime script conflicted with `script-src 'self'`. Current markup uses an `application/json` element and existing JavaScript parses its text. Data is not directly executed as a new script. Browser behavior was not freshly tested here. [S2, S5]
5. **Sample-data toggle:** current startup honors `0` and `false`, but still seeds when the toggle is unset. Therefore say “configurable sample seeding,” not “production can never create sample data.” [S2, S16]

**Nothing was fixed in this investigation.** These descriptions distinguish the older reported bugs from the current partial/full resolutions.

Additional source-level caveats: a Vercel-only hardcoded ownership repair block appears before the `one`/`run` const helpers initialize and catches errors silently; it should not be relied on as a verified repair mechanism. Runtime counters are hardcoded. The site still carries historical scaffold code and duplicated static copies. These are discussion limitations, not changes made for the viva.

If asked whether the application is “fully secure,” answer: “It has several concrete security controls and tests, but I would not claim perfect security. I can explain known limitations and the recent fixes, and a production deployment still needs configuration and security verification.”

---

# 9. Sixty realistic viva questions and answers

The short answers below are speaking guides. Learn the concepts rather than memorizing exact wording. Source labels refer to the index above; the follow-up is something to practise after the main answer.

## A. Project idea and problem statement — 10 questions

### Q1. What is Nearbuy?
**Short answer:** Nearbuy is a local electronics discovery and price-comparison website. A visitor searches a product model, selects an exact configuration and compares nearby shops’ listed prices and availability. Owners maintain their offers, while administrators review shops and manage the shared catalogue.

**Detailed explanation:** Its deliverable is useful product/shop information. It connects a customer’s requirement with physical retailers rather than taking payment or processing an order.

**Codebase evidence:** S2 `handleApi`; S6 `mountCatalogue`, `listModels`; S10–S12 owner/admin modules.  
**Possible follow-up:** Why is price comparison meaningful only when the configuration matches?

### Q2. Which problem does it solve?
**Short answer:** Local stock and prices are often difficult to discover before visiting a store. Nearbuy puts product configurations, shop information and offers in one interface, reducing the number of calls or visits needed to identify a suitable shop.

**Detailed explanation:** It addresses an information-discovery problem. It cannot guarantee physical availability; an update label and a telephone call remain useful before travelling.

**Codebase evidence:** S5 home/availability content; S6 comparison and shop pages.  
**Possible follow-up:** How would you measure whether it actually reduces wasted trips?

### Q3. Who are the users?
**Short answer:** There are three roles: public buyers, shop owners and administrators. Buyers browse without login. Owners sign in to manage only assigned shops. Administrators have a separate login and control approval, ownership assignments and catalogue structure.

**Detailed explanation:** The roles have different permissions, not just different menus. Backend identity and ownership checks protect modifying endpoints.

**Codebase evidence:** S2 `current`, `user`; S10 `ownerShop`; S11 `requireAdmin`.  
**Possible follow-up:** What prevents an owner from manually calling an admin URL?

### Q4. Is Nearbuy an e-commerce website?
**Short answer:** It has catalogue and comparison features familiar from e-commerce, but it is not a purchasing platform. The implemented system has no cart, checkout, payment processing or orders. Customers use it to choose, contact or visit a shop.

**Detailed explanation:** A catalogue alone does not imply a transaction system. The existing Go to shop action opens an internal shop catalogue, with an optional external link only when supplied.

**Codebase evidence:** S6 `offerRow`, `shopPage`; S2 endpoint inventory.  
**Possible follow-up:** What additional components would online payments require?

### Q5. Explain a buyer’s complete journey.
**Short answer:** The buyer searches a model, applies useful filters, opens one model page and selects its variant. Nearbuy shows eligible shop offers for that variant. The buyer compares price and stock information, then opens the shop page for contact details and directions.

**Detailed explanation:** Each step narrows the decision: a model identifies the family, a variant identifies the configuration, and an offer identifies the shop-specific price/status.

**Codebase evidence:** S6 search/product/shop views; S7 selection and comparison.  
**Possible follow-up:** What happens when the selected configuration has no available offer?

### Q6. Why separate owner registration from shop approval?
**Short answer:** Account registration lets an owner begin working immediately. Public approval is a separate moderation decision. A pending owner can prepare shop details and inventory, but public database queries exclude the shop until an administrator approves it.

**Detailed explanation:** Waiting for approval should not block preparation. Conversely, having a valid login does not prove a public business listing should be published.

**Codebase evidence:** S2 `createShop`; S10 `ownerShop`, `shopCanEdit`; S6 active-shop queries.  
**Possible follow-up:** Does approval also make the shop evidence-verified?

### Q7. Why show one result per model instead of per variant?
**Short answer:** Separate results for every storage, RAM and colour combination clutter search. Grouping gives one understandable model card, while selectors retain configuration detail. It also makes the price comparison fair because offers are compared for the chosen child variant.

**Detailed explanation:** The parent/child structure reduces display duplication without deleting the variant records needed for accurate inventory.

**Codebase evidence:** S9 `planCatalog`, `deriveAxes`; S6 model cards.  
**Possible follow-up:** How do you decide which specifications should become selectors?

### Q8. Why focus on a local area such as Jammu?
**Short answer:** Local discovery needs meaningful location and retailer data. Starting with Jammu limits the initial coverage and makes the prototype manageable. The configuration, shop areas, pincodes and map links reflect that focus; it is not a verified nationwide inventory network.

**Detailed explanation:** A narrow scope is reasonable for a student project. Expanding geography also requires better data collection and validation, not merely changing a heading.

**Codebase evidence:** S8 `lib/config.ts`; S16 shop source files; S6 shop facts.  
**Possible follow-up:** What data would be needed to expand to another city?

### Q9. Are all the displayed prices and stock genuine?
**Short answer:** No. The dataset mixes sourced product information, user-supplied specifications, seeded indicative offers and shop-entered offers. Seeded prices/statuses are demonstration data and must remain distinguishable. A model existing online does not prove a Jammu shop has it.

**Detailed explanation:** `source` and `is_seed` preserve provenance. Those fields are more informative than an unqualified Available badge.

**Codebase evidence:** S4 `offers` schema; S15 `seedCatalog`; S6 offer labels; snapshot in Section 3C.  
**Possible follow-up:** How would you collect trustworthy real stock information?

### Q10. What was your contribution if AI coding tools helped?
**Short answer:** I used AI coding tools to assist implementation while developing the project’s requirements and workflows. I should acknowledge that assistance honestly. For this evaluation, I am learning and explaining the actual architecture, data model and algorithms rather than claiming I wrote every line independently.

**Detailed explanation:** Be specific about what you personally understand and tested. Tool assistance is different from the website itself having an AI feature.

**Codebase evidence:** User-described development process; actual implementation evidence is S1–S19. Authorship of individual lines is not independently verified.  
**Possible follow-up:** Can you explain one important function without relying on the tool?

## B. Programming languages and technology stack — 10 questions

### Q11. Which programming languages are used?
**Short answer:** The active application uses JavaScript for frontend/backend behavior, TypeScript for shared typed rules and configuration, SQL for relational data operations, HTML for structure and CSS for presentation. JavaScript runs in both the browser and Node.js, but with different available APIs.

**Detailed explanation:** HTML and CSS are markup/style languages rather than general-purpose programming languages. There is no verified Python runtime serving the website.

**Codebase evidence:** S2, S4–S5, S8, S18.  
**Possible follow-up:** Which browser APIs cannot be used directly in Node server code?

### Q12. How is TypeScript different from JavaScript here?
**Short answer:** TypeScript adds type annotations, such as the shape of a Listing, to JavaScript-style code. Those annotations aid development but are not runtime data validation. The local build strips TypeScript syntax; backend validation still has to check incoming values.

**Detailed explanation:** A browser request can send an invalid price regardless of a source-code type. Types and API validation solve different problems.

**Codebase evidence:** S8 `Listing`, `Report`; S18 `stripTypeScriptTypes`; S10 price validation.  
**Possible follow-up:** Does stripping types prove that static type checking passed?

### Q13. What is Node.js and why is it used?
**Short answer:** Node.js runs JavaScript outside the browser. Nearbuy uses it to receive HTTP requests, access files/databases, validate permissions and perform cryptographic password/session operations. This lets the project use JavaScript for both client behavior and server-side logic.

**Detailed explanation:** Node is a runtime, not a frontend framework. Its built-in modules provide the HTTP server, crypto utilities and local SQLite support.

**Codebase evidence:** S1 Node 24.x; S2 `node:http`; S3 `node:sqlite`; S11 `node:crypto`.  
**Possible follow-up:** Does using Node require using Express?

### Q14. Is the website implemented in Next.js?
**Short answer:** The active deployment path is a custom Node application with plain browser modules. Next.js/React files and dependencies remain from a separate scaffold, but the current build and Vercel Function entrypoints do not run that scaffold as the application.

**Detailed explanation:** Dependency presence is not proof of execution. The current configuration says Other and invokes `scripts/build-local.mjs`, not `next build`.

**Codebase evidence:** S1 `framework: null`; S17 imports `local/server.mjs`; S20 scaffold.  
**Possible follow-up:** Why did Vercel previously complain about a missing `.next` folder?

### Q15. How is the frontend built without React?
**Short answer:** Browser JavaScript listens for events, calls APIs and updates DOM markup using template strings. The application is split into modules for buyer pages, owner management, admin management and shared UI helpers. A frontend framework is useful but not required for interactivity.

**Detailed explanation:** The DOM is the browser’s object representation of the page. Changing a section’s markup updates what is displayed.

**Codebase evidence:** S5 `render`, event handlers; S6 `mountCatalogue`; S10–S12 UI modules.  
**Possible follow-up:** What trade-offs come with direct `innerHTML` rendering?

### Q16. What is the difference between a framework and a library?
**Short answer:** A library supplies functionality that application code calls; a framework usually provides a larger structure and conventions around application execution. Nearbuy actively calls the libSQL client library, while its active server routing is hand-written rather than an Express/Next framework router.

**Detailed explanation:** The distinction is architectural, not a measure of project quality. Here it helps avoid listing scaffold frameworks as if they power the working website.

**Codebase evidence:** S3 libSQL imports; S2 explicit route dispatch; S20 retained scaffold.  
**Possible follow-up:** Which file decides how an incoming URL is handled?

### Q17. Which external library is most important to the active backend?
**Short answer:** The external SQL dependency is `@libsql/client`, imported through its web entrypoint. It lets the asynchronous database adapter execute SQLite-compatible SQL remotely against Turso. Many other active capabilities use Node or Web built-in APIs rather than separate npm libraries.

**Detailed explanation:** Installing many dependencies does not mean every package participates in a request. Explain an actual import and its role.

**Codebase evidence:** S3 `createClient`, `openTursoDatabase`; S1 dependencies.  
**Possible follow-up:** Which parts can still work locally without Turso credentials?

### Q18. Are you using an ORM?
**Short answer:** The active backend uses prepared SQL directly through its adapter, not a full ORM. Drizzle is present in a separate Cloudflare/D1 scaffold. I would not describe that scaffold’s schema wrapper as the active application’s database-access layer.

**Detailed explanation:** An ORM maps application objects to database records. Nearbuy’s active functions explicitly write SELECT, JOIN, INSERT and UPDATE statements.

**Codebase evidence:** S3; S6/S10/S12 SQL; S20 `db/index.ts`.  
**Possible follow-up:** What are the advantages and disadvantages of direct SQL?

### Q19. Why are async and await used?
**Short answer:** Remote database and HTTP operations take time. Async functions return Promises, and await lets code sequence dependent operations without blocking on network I/O in the same way as synchronous calls. Nearbuy exposes a common async interface for local and remote data access.

**Detailed explanation:** The local adapter still wraps synchronous SQLite work, so adding await does not magically make that work nonblocking. It mainly unifies the interface.

**Codebase evidence:** S3 adapter methods; S6 `listModels`; S13 native fetch.  
**Possible follow-up:** When does `Promise.all` help, and when is ordering required?

### Q20. How are styling, themes and icons implemented?
**Short answer:** The active pages use plain CSS with shared CSS-variable tokens and responsive media queries. A browser script applies saved light/dark attributes. Icons are SVG markup generated from a checked-in Lucide snapshot; the active UI does not require React components for those icons.

**Detailed explanation:** Tokens centralize values used by many pages. The theme choice is browser preference data, not an authenticated server session.

**Codebase evidence:** S18 `theme.js`, `tokens.css`; `web/icons.mjs`; S5 page stylesheets.  
**Possible follow-up:** Why apply theme attributes before loading the main interface?

## C. Database, datasets, SQL and processing — 15 questions

### Q21. Which database does Nearbuy use?
**Short answer:** It uses a relational SQLite-compatible data model. Locally a Node SQLite connection accesses a file. A separate asynchronous libSQL adapter supports hosted Turso. The source proves these configurations exist; the live production provider and credentials were not inspected in this study.

**Detailed explanation:** Do not say MongoDB or PostgreSQL merely because they were considered elsewhere. The active SQL/schema supports the SQLite/libSQL explanation.

**Codebase evidence:** S3; S4 SQL migrations.  
**Possible follow-up:** What happens to writes if Vercel uses temporary local SQLite instead?

### Q22. What is a database schema?
**Short answer:** A schema defines tables, columns and rules about stored information. Nearbuy’s effective schema is the original SQL schema plus five migrations, which add administrator records, provenance, grouped models, variants and offers. Migration versions prevent those changes being reapplied unnecessarily.

**Detailed explanation:** A schema is not the same as the dataset: one describes structure; the other contains actual rows following that structure.

**Codebase evidence:** S4 base schema, migrations and `migrateAsync`.  
**Possible follow-up:** Why is reading only the original schema file misleading here?

### Q23. Explain primary and foreign keys using Nearbuy.
**Short answer:** A primary key uniquely identifies a record, such as a variant ID. A foreign key connects a record to an existing parent, such as an offer’s variant ID referencing that variant. They help preserve identity and relationships when many tables are involved.

**Detailed explanation:** Not every field ending `_id` is constrained. Audit actors/targets are examples of logical references handled by application conventions.

**Codebase evidence:** S4 `offers`, `catalog_variants`, `admin_actions`; Section 3B.  
**Possible follow-up:** What is referential integrity, and how can orphan records occur?

### Q24. How are shops and products related?
**Short answer:** A shop can sell many variants, and the same variant can be sold by many shops. The `offers` table connects them. Each pair stores the shop-specific price, stock status and update time, with a unique constraint preventing duplicate current offers for one pair.

**Detailed explanation:** This is a many-to-many relationship implemented by a junction table. It is more flexible than putting one shop ID directly on a product.

**Codebase evidence:** S4 `offers` FKs and `UNIQUE(variant_id,shop_id)`.  
**Possible follow-up:** Why does price belong to the offer rather than only to the model?

### Q25. What is the difference between a model and a variant?
**Short answer:** A model is the shared product identity, while a variant is an exact configuration of that model. Storage or colour can distinguish variants. The model appears once in search, but shops attach prices and stock to the appropriate variant.

**Detailed explanation:** Common specifications remain on the parent; varying specification keys become selector axes. Variants are real stored records, not every imagined combination of options.

**Codebase evidence:** S9 `deriveAxes`, `planCatalog`; S4 parent/variant tables.  
**Possible follow-up:** What happens when RAM and storage always vary together?

### Q26. Why keep both a base price and an offer price?
**Short answer:** A variant’s base price is a reference value. An offer price is what a particular shop lists for that variant. Keeping them separate allows realistic comparisons and preserves the original reference even when a shop changes its quote or a seed generates an estimate.

**Detailed explanation:** The source of a price matters. A converted historical USD estimate is not automatically a current local retail quote.

**Codebase evidence:** S4 `base_price`, `offers.price`; S14 conversion; S15 estimator.  
**Possible follow-up:** How would you calculate the price spread across shops?

### Q27. Why are both products/listings and catalogue/offers tables present?
**Short answer:** The project evolved from flat product listings to grouped model pages. Older `products` and `listings` records were retained, while parent models, variants and offers were added. Mapping tables preserve old links, and the legacy confirmation system remains separate from current offer comparison.

**Detailed explanation:** Preserving old data avoids destructive replacement. It also means two different stock flows must not be described as one identical mechanism.

**Codebase evidence:** S4 migration 004; S9 mappings; S6 grouped reads; S8 legacy discovery.  
**Possible follow-up:** Why can confirmed-stock search be empty while price comparison has offers?

### Q28. How many products and shops are in your project?
**Short answer:** In the inspected committed seed snapshot there are 165 model pages, 922 variants, 11 categories and 32 public-eligible shops. There are 29,505 total offers, mostly seeded. These are snapshot counts, not a claim about the live production database.

**Detailed explanation:** Total shop records are 54 including archived/sample entries. A model count and a variant count answer different questions; older documents describe earlier counts.

**Codebase evidence:** Read-only aggregate inspection described in Section 3C; S4 data model.  
**Possible follow-up:** Why should you not use a hardcoded homepage counter as evidence?

### Q29. Where did your dataset come from?
**Short answer:** It combines synthetic initial samples, researched shop/product source manifests, a user-supplied product JSON import and seeded demonstration offers. Import metadata records sources and hashes. I cannot claim all records were independently verified or that all displayed stock comes directly from a retailer.

**Detailed explanation:** Data provenance explains where a record originated. A source URL documents a source; it does not prove that today’s stock or price is accurate.

**Codebase evidence:** S14 import metadata; S15 seed generation; S16 source documentation.  
**Possible follow-up:** What are the licensing and quality limitations of user-supplied data?

### Q30. What data cleaning does Nearbuy perform?
**Short answer:** It normalizes case and whitespace for identities, maps category names to consistent IDs, checks required and bounded fields, detects duplicate IDs/titles/options and rejects invalid prices or coordinates. The grouping step separates constant specifications from changing variant specifications.

**Detailed explanation:** Cleaning makes records comparable and prevents inconsistent identifiers. It does not establish whether an unverified specification is factually true.

**Codebase evidence:** S9 `normalize`, `deriveAxes`; S14 `validateCatalogue`, importers.  
**Possible follow-up:** What is the difference between structural validity and factual accuracy?

### Q31. How are duplicate records prevented?
**Short answer:** Application code uses normalized grouping keys, Sets/Maps and duplicate checks, while the database enforces unique IDs, slugs and shop–variant pairs. Imports and migrations also support idempotent behavior, so repeating the same operation need not create another copy of each record.

**Detailed explanation:** Application checks improve error messages, but SQL constraints remain important because concurrent or direct requests can bypass a prior UI check.

**Codebase evidence:** S4 UNIQUE constraints; S9 group/option checks; S14 imports.  
**Possible follow-up:** What happens when two requests try to insert the same offer simultaneously?

### Q32. What is a SQL JOIN and where is it used?
**Short answer:** A JOIN combines related table rows through a matching key. Nearbuy joins offers to variants and shops so a comparison row can contain the correct configuration, shop name, price and stock information instead of storing repeated shop details inside every offer.

**Detailed explanation:** Joins turn stored relationships into useful responses. The query also filters inactive shops and unapproved offers before returning public comparisons.

**Codebase evidence:** S6 `modelOffers`, `listModels`; S10 ownership query.  
**Possible follow-up:** How do INNER JOIN and LEFT JOIN differ?

### Q33. What is a transaction and why is it important?
**Short answer:** A transaction groups database changes so they succeed together or are rolled back together. Saving an offer can require its current row, history and audit record to agree. If one step fails, the transaction prevents a partially applied management operation.

**Detailed explanation:** Atomicity means all-or-nothing. It is especially useful for multirow CSV updates and catalogue moves that affect relationships.

**Codebase evidence:** S3 `withTransaction`, adapter transaction methods; S10 `writeOffer`; S12 catalogue operations.  
**Possible follow-up:** What do COMMIT and ROLLBACK mean?

### Q34. How are missing or invalid values handled?
**Short answer:** Missing information can remain NULL or an explicitly empty optional field, and the interface shows a fallback such as Not available. Invalid prices, ranges, categories and coordinate pairs are rejected. Missing data should not be replaced by invented factual details.

**Detailed explanation:** NULL is not the same as zero: unknown price and free price mean different things. Some JSON fields have empty-object/array defaults instead.

**Codebase evidence:** S4 nullable migrated columns; S10 `shopDetails`; S14 validation; S6 UI fallbacks.  
**Possible follow-up:** Why is `IS NULL` used instead of `= NULL` in SQL?

### Q35. Does the project delete data permanently?
**Short answer:** Many business records use soft deletion through a `deleted_at` timestamp, preserving history while excluding them from active queries. Sessions are actually deleted on logout/expiry. Dedicated seed-cleanup and image-adapter deletion operations also exist, so it is not correct to say nothing is ever physically deleted.

**Detailed explanation:** Archiving and permanent deletion have different recovery and relationship implications. The exact operation matters.

**Codebase evidence:** S4 archive fields; S11 session deletion; S12 shop archive; S15 seed wipe; S13 adapter delete.  
**Possible follow-up:** How can a foreign-key constraint affect deletion?

## D. Frontend, backend, APIs and architecture — 10 questions

### Q36. What happens when I enter the website URL?
**Short answer:** The browser requests HTML. Vercel routes a page request to the Node Function handler while static assets can come from the CDN. The browser loads CSS and JavaScript, then the frontend requests JSON data and renders the appropriate buyer, owner or admin interface.

**Detailed explanation:** This includes both server-produced HTML/template metadata and client rendering. It is not purely a collection of static HTML pages.

**Codebase evidence:** S1 rewrites; S17 entrypoints; S2 `applicationHandler`; S5 `init`.  
**Possible follow-up:** Which changes require a full page request and which only update a section?

### Q37. What is an API and why use JSON?
**Short answer:** An API defines how the frontend requests information or actions from the backend. JSON is a text format for structured objects and arrays. Nearbuy uses it so the server can return model/offer records that browser JavaScript can process without receiving a complete replacement HTML document each time.

**Detailed explanation:** `fetch` makes the HTTP request; `response.json()` parses the response. JSON syntax is not the same as a live JavaScript object until parsed.

**Codebase evidence:** S5 `api`; S2 `json`; S6 API responses.  
**Possible follow-up:** What is the difference between an HTTP status and a JSON field?

### Q38. Which HTTP methods does Nearbuy use?
**Short answer:** It mainly uses GET for reading data and POST for account or management actions. PUT, PATCH and DELETE have standard meanings, but this application generally expresses changes as named POST actions. I would call it a JSON HTTP or REST-style API, not perfectly textbook REST.

**Detailed explanation:** HTTP method names alone do not enforce permissions. The backend must authenticate and validate even a seemingly simple POST update.

**Codebase evidence:** S2 method dispatch; S10–S12 route checks.  
**Possible follow-up:** Is a GET request suitable for changing a shop’s approval state?

### Q39. Give examples of real API endpoints.
**Short answer:** `GET /api/models` returns grouped model results; `GET /api/models/<id>` returns variants and offers; `POST /api/shop/offer` saves an owner’s price and stock; and `POST /api/admin/shop-status` changes a shop’s publication status after admin authorization.

**Detailed explanation:** These endpoints connect to different domain modules rather than containing every operation in one frontend file. Their input/output shapes are documented in Section 6.

**Codebase evidence:** S2 `handleApi`; S6 `getModel`; S10 `shopOfferApi`; S12 `adminApi`.  
**Possible follow-up:** What input should an offer-saving request contain?

### Q40. Why do variant changes appear instantly?
**Short answer:** The product response already includes its relevant variants and offers. A selector click resolves an existing variant in browser JavaScript and rerenders the corresponding details and comparison rows. It also updates URL state, so it does not need a full page reload for each choice.

**Detailed explanation:** This is client-side computation over fetched data. It does not imply that every shop price is being fetched live on every click.

**Codebase evidence:** S6 `update`, `productPage`; S7 `selectVariant`.  
**Possible follow-up:** How could long-open pages receive newly changed prices?

### Q41. What is frontend versus backend validation?
**Short answer:** Frontend validation helps a user correct a form quickly. Backend validation protects the system because someone can send requests without using that form. Nearbuy also has database constraints, giving three complementary layers rather than trusting a disabled button or input type.

**Detailed explanation:** A numeric HTML input is not proof of a valid finite positive price. The server repeats the important checks before writing.

**Codebase evidence:** S10 forms, `normalizedOffer`, `shopDetails`; S4 CHECK/UNIQUE constraints.  
**Possible follow-up:** Could someone change their own approval status using browser developer tools?

### Q42. How is a pending shop hidden from buyers?
**Short answer:** Public shop and offer queries require an active, nonarchived shop. The owner’s private dashboard uses ownership-based access and can still return pending shops. This enforces the distinction in the backend instead of merely hiding a card in the browser.

**Detailed explanation:** Admin approval changes the stored status; inventory remains intact. Cached public responses may take time to reflect a moderation change.

**Codebase evidence:** S6 active-shop SQL; S8 legacy discovery; S10 owner queries; S12 moderation.  
**Possible follow-up:** Why is cache invalidation relevant after rejecting a shop?

### Q43. What is the difference between authentication and authorization?
**Short answer:** Authentication establishes who the account is, usually by verifying a password and session. Authorization decides what that identity may do. An authenticated owner is still unauthorized to edit another shop or call administrator functions.

**Detailed explanation:** Role checks and ownership checks are distinct. A user role of owner does not imply ownership of every row in `shops`.

**Codebase evidence:** S2 `current`, `user`; S10 `ownerShop`; S11 `requireAdmin`.  
**Possible follow-up:** Why use separate admin and owner session cookies?

### Q44. How are uploaded images handled?
**Short answer:** The browser resizes an image and creates a JPEG data URL, then an authenticated upload endpoint validates its type/size. An adapter stores it locally for development or uploads it with a server-side signature to Cloudinary. The application returns an opaque `/uploads/` URL.

**Detailed explanation:** Catalogue pictures checked into `web/images` are separate static assets. Provider credentials stay on the server; deletion support in an adapter is not proof of a user-facing delete button.

**Codebase evidence:** S5 `compressed`; S2 upload route; S13 adapters.  
**Possible follow-up:** Why should an image API secret never be embedded in browser JavaScript?

### Q45. How do errors and caching affect the UI?
**Short answer:** The backend sends validation/authentication errors with suitable HTTP statuses and generally hides unexpected implementation details from users. Frontend modules show error/loading/empty states. Static and some public responses are cached, but private session APIs use no-store and offline cached UI is not proof of current stock.

**Detailed explanation:** Cache improves repeat loading but can show stale data. A database startup failure can prevent normal request handling altogether.

**Codebase evidence:** S2 `json`, error catch; S5 `api`; S18 service worker; S1 cache headers.  
**Possible follow-up:** What do status codes 400, 401, 403, 404 and 500 mean?

## E. Algorithms, data science and machine learning — 10 questions

### Q46. Does Nearbuy use machine learning?
**Short answer:** No trained machine-learning model or prediction pipeline was found in the active implementation. It is data-driven and uses deterministic search, comparison and ranking algorithms. AI coding assistance helped development, but that does not mean the deployed application performs AI inference.

**Detailed explanation:** A model would need evidence such as training data/code, learned parameters, inference calls and evaluation. Those are not established by the current code.

**Codebase evidence:** S8 deterministic functions; S15 seeded rules; inspected dependencies/source; Section 5.  
**Possible follow-up:** What would you need before honestly claiming price prediction?

### Q47. How is it relevant to Data Science?
**Short answer:** It demonstrates structured data collection and provenance, validation/cleaning, relational modelling, joins, filtering, aggregation, ranking and basic statistical smoothing. These are useful foundations for a data-science workflow, even though no trained ML model is currently implemented.

**Detailed explanation:** A useful dataset must be understood before training a model. Here synthetic statuses and sparse history are important reasons not to overstate ML readiness.

**Codebase evidence:** S9 grouping; S12 metrics; S14 provenance/validation; S8 smoothing.  
**Possible follow-up:** Which steps would an exploratory data analysis cover first?

### Q48. What algorithm handles spelling mistakes?
**Short answer:** The product matcher combines normalization and substring checks with Levenshtein edit distance for suitable nonnumeric words. Edit distance measures how many insertions, deletions or substitutions transform one word into another. It is dynamic programming, not a learned language model.

**Detailed explanation:** One pair of words of lengths m and n takes O(mn) work with the implemented row-based dynamic-programming approach. The overall search also scans records/tokens.

**Codebase evidence:** S8 `editDistance`, `matchProduct`.  
**Possible follow-up:** What happens if the typo threshold is too generous?

### Q49. Why treat numbers carefully in search?
**Short answer:** Product numbers often identify different generations rather than spelling variations. Nearbuy requires numeric tokens to match product/size words rather than freely fuzzy-matching them. This helps prevent a query for one numbered phone or laptop generation from being answered by a different generation.

**Detailed explanation:** Semantic importance is encoded as a domain rule. It is better to miss a doubtful result than confidently compare the wrong configuration.

**Codebase evidence:** S8 `numTokens` checks in `matchProduct`; S19 research/rules tests.  
**Possible follow-up:** How is a screen-size token such as 14-inch handled?

### Q50. How does variant matching work?
**Short answer:** It only chooses among stored variants. It prefers the newly selected axis, scores agreement with the other requested options and breaks ties by base price and ID. When a requested combination does not exist, other options can adjust to a valid stored configuration.

**Detailed explanation:** It is constrained selection, not generation. URL options are initialized with the same logic so refreshed/shared links resolve consistently.

**Codebase evidence:** S7 `selectVariant`, `initialSelection`; S9 option-axis generation.  
**Possible follow-up:** Why merge correlated RAM/storage fields into one selector?

### Q51. How is Best price selected?
**Short answer:** The application compares offers for the same selected variant. Available and low-stock offers are eligible; out-of-stock and unavailable rows are placed below them. Sorting by price and a stable shop-ID tie-breaker lets it mark only the first eligible offer as Best price.

**Detailed explanation:** If no eligible offer exists, no badge should be shown. A lower price for a different storage/RAM configuration is not a fair comparison.

**Codebase evidence:** S7 `compareOffers`; S6 selected-variant offer filter.  
**Possible follow-up:** What is the typical complexity of sorting S shop offers?

### Q52. How does the ranking/statistical formula work?
**Short answer:** In the legacy confirmed-stock path, the ranking uses manually chosen weights for distance, freshness, rating and availability, with availability tiers ordered first. Ratings use Bayesian-style smoothing toward a prior average, preventing a tiny number of perfect reviews from being overvalued.

**Detailed explanation:** The weights are configuration, not learned parameters. The main grouped comparison uses price/stock ordering, so I would not claim every visible result uses this legacy formula.

**Codebase evidence:** S8 `rank`, `compareBest`, `config.weights`, `config.bayesian`.  
**Possible follow-up:** Why is a prior useful when a shop has few reviews?

### Q53. How is distance calculated?
**Short answer:** The legacy location-aware search uses the Haversine formula with shop and user latitude/longitude. It estimates straight-line distance along the Earth’s surface. It is not road distance or journey time, and shops with missing coordinates cannot receive a verified computed distance.

**Detailed explanation:** Navigation links hand over directions to Google Maps. A link to Maps does not mean Nearbuy runs a route-planning engine.

**Codebase evidence:** S8 `distanceKm`; `web/maps.mjs`; legacy `discover`.  
**Possible follow-up:** Why are latitude and longitude validated as a pair?

### Q54. Why use seeded randomness for demonstration offers?
**Short answer:** A seed makes generated values reproducible. Combining a seed with product/shop identifiers produces stable illustrative prices and statuses, so refreshing does not randomly change them. These outputs are clearly demonstration data, not evidence collected from physical stock or a trained prediction model.

**Detailed explanation:** Determinism supports repeatable testing. The configured distribution and price bounds are policies, while genuine owner values must be preserved separately.

**Codebase evidence:** S15 `seededStock`, `getShopPrices`, `SHOP_PRICING_CONFIG`.  
**Possible follow-up:** Why would training a price model on these generated targets be misleading?

### Q55. What ML features could be added in the future?
**Short answer:** Possible extensions are fair-price estimation, product recommendations and demand forecasting. They require genuine historical quotes/sales, meaningful product features and consented interaction data. I would first establish baselines and time-aware evaluation, excluding seeded demonstration observations from claims about real-world predictive accuracy.

**Detailed explanation:** Data availability determines feasibility. Search counts are an interest signal, not a substitute for verified purchases or sales demand.

**Codebase evidence:** Existing features/history/log tables in S4; Section 5 explicitly labels proposals as future work.  
**Possible follow-up:** Which metric would you use to evaluate a numeric price predictor?

## F. Deployment, security, limitations and future scope — 5 questions

### Q56. How is the application deployed, and why no `.next` output?
**Short answer:** The active configuration uses Vercel’s Other framework preset with Node Function entrypoints and copied static assets. Its build is custom and outputs a local runtime package, not a Next.js app. Therefore expecting `.next` was a framework/deployment mismatch, not proof that the custom build failed.

**Detailed explanation:** The same application handler is reused locally and in Functions. Current live Vercel settings are not independently verified by this source study.

**Codebase evidence:** S1 `vercel.json`; S17 entrypoints; S18 build script.  
**Possible follow-up:** Why can’t a persistent local SQLite file simply be moved to serverless temporary disk?

### Q57. How would you run it locally?
**Short answer:** With Node 24.x and dependencies installed, `npm run dev` or `npm start` runs the active Node server, normally at `http://127.0.0.1:3000`. `npm run build` creates/checks the local artifact and copies deployment assets. Those commands can write data or start processes, so they were not executed for this read-only study.

**Detailed explanation:** `npm ci` uses the lockfile for installation; it is different from starting the website. Some environment variables can force cloud providers even during local use.

**Codebase evidence:** S1 scripts; S2 default port; S18 build/start scripts.  
**Possible follow-up:** What does `LOCAL_DATA_DIR` change?

### Q58. How are passwords and sessions protected?
**Short answer:** Owner passwords use salted scrypt and admin passwords use Argon2id. Login creates a random opaque token; only its SHA-256 digest is stored in the session table. Cookies use HttpOnly and appropriate SameSite/Secure settings, while protected actions still check role, ownership and expiry.

**Detailed explanation:** Password hashes are not plaintext and are not decrypted at login. Fast token hashing serves a different purpose from slow password hashing.

**Codebase evidence:** S2 owner auth/cookie; S11 admin auth; S10 authorization.  
**Possible follow-up:** Why did the earlier password-hash-based signing fallback create a security problem?

### Q59. What are the project’s main limitations?
**Short answer:** Most snapshot offers are seeded rather than verified retail observations. Production configuration and live persistence need verification; explicit temporary-storage overrides remain. Email recovery/MFA are incomplete, some old scaffold/legacy paths remain, and existing tests cannot prove every browser or security condition is correct.

**Detailed explanation:** A college demonstration can show a useful working system while honestly identifying what separates it from a fully hardened commercial service.

**Codebase evidence:** S13–S16 provenance; S2–S3 provider rules; S5 auth copy; Section 8.  
**Possible follow-up:** Which limitation would you prioritize before accepting real shop/customer data?

### Q60. What would you improve and how would you evaluate it?
**Short answer:** I would prioritize real data collection/provenance, strict durable-storage configuration, security regression coverage and fresh live workflow checks. I would measure search relevance, response time, data completeness and stock freshness before adding ML, then evaluate any model against a simple baseline using genuine held-out observations.

**Detailed explanation:** Improving the data and verification process is more defensible than adding an AI label. Future features should have measurable benefits and clear privacy safeguards.

**Codebase evidence:** S4/S12 metrics/provenance tables; S19 tests; verified limitations in Sections 5 and 8.  
**Possible follow-up:** What evidence would convince you that the system is ready beyond a classroom demo?

---

# 10. An 8–10 minute technical presentation script

**Delivery:** Speak at a steady pace. The spoken text plus the suggested navigation pauses is designed for roughly 8–10 minutes; rehearse with a timer. Do not read source paths aloud unless asked. Use a buyer demonstration first. Only show owner/admin screens if you have authorized access already arranged; never project passwords, secret setup URLs, `.env` files or database account tables.

## 0:00–0:45 — Introduction

“Good morning. My project is Nearbuy, a local electronics discovery and price-comparison website focused initially on Jammu.

The problem I am addressing is that local retail information is scattered. A customer may know which phone or laptop they want, but not which nearby shop lists that exact configuration, what price it has entered or when availability was updated.

Nearbuy brings those pieces of information together. The customer searches, selects a configuration and compares shops before contacting or visiting one. The site does not handle online payments or delivery.”

## 0:45–1:35 — Users and proposed solution

“There are three sides to the system: buyers, shop owners and administrators.

Buyers browse without creating an account. Shop owners sign in to manage their own listings and inventory. Administrators review public shop listings, manage owner assignments and maintain the shared catalogue.

An important design decision is that creating an account does not automatically approve the shop publicly. A new owner can prepare details and stock while the listing is pending. Buyers see it only after an administrator approves it. This separates preparation from publication.”

## 1:35–2:45 — Buyer demonstration

“I will first search for a product model. The results show one card per model, instead of repeating every storage or colour configuration as a separate card.

On the model page, I can choose the available configuration. A variant means a specific version of the product, such as a storage-and-colour combination. Changing it updates the specifications and shop comparison without reloading the entire page.

The comparison shows the shop, price, availability label and update information. Available and low-stock offers are eligible for the Best price badge; out-of-stock and unavailable offers remain visible below them. This prevents a cheap unavailable item from being presented as the best available option.

The shop page provides available contact information, categories and map directions. Some offers are seeded demonstration records and indicative prices. I distinguish them from shop-entered offers and do not claim they are independently verified physical stock.”

**Demo pause:** Search one known model, change one option, point to a badge, open one shop. If a query is empty, explain its filters/provenance instead of inventing availability.

## 2:45–3:40 — Technology stack

“Technically, Nearbuy is a full-stack application. The frontend is the browser interface, and the backend is trusted server code that validates requests and communicates with storage.

The active frontend uses HTML, plain CSS and JavaScript modules. Shared TypeScript files define rules and configuration. The backend uses Node.js 24, which lets JavaScript run outside the browser.

The repository also contains a React/Next.js scaffold, but that is not the active application path. I verified the startup scripts and deployment entrypoints rather than identifying the stack only from the dependency list.

Local storage uses SQLite. An asynchronous libSQL adapter supports hosted Turso, while uploaded-image storage can use Cloudinary.”

## 3:40–4:40 — Architecture and requests

“The flow is browser, HTTP request, backend handler, database, response and interface update.

HTTP is the protocol used for those requests. An API is a defined interface between the browser and backend. For example, the browser requests `/api/models`, and the backend returns JSON, a text format for structured objects and arrays.

The server uses SQL queries and business rules to select eligible models and offers. It sends the result back, and JavaScript renders it in the page.

Locally the handler runs behind a Node HTTP listener. On Vercel the configured Function entrypoints invoke the same handler, while static assets can be delivered separately. Serverless here describes how the backend runs; it does not mean there is no server-side code or database.”

## 4:40–5:55 — Database and dataset

“The core database design separates models, variants, shops and offers.

A model has many variants. A shop can sell many variants, and a variant can be sold by many shops. The offers table connects them and stores the shop-specific price and stock status.

A primary key identifies a record. A foreign key links it to another table. For example, an offer references its shop and variant. A unique constraint on the shop–variant pair prevents duplicate current offers for the same combination.

In the committed seed snapshot inspected for this presentation, there are 165 models, 922 variants and 11 categories, with 32 approved nonarchived nonsample shops. There are 29,505 stored offers, mostly generated demonstration data. These are snapshot counts, not a fresh query of production.

The older flat catalogue and archived records are preserved with mapping information. This avoids breaking old links and losing historical records.”

## 5:55–6:55 — Data processing and algorithms

“Data processing is a significant part of the project. Imports validate required fields, prices, categories and duplicate records. The catalogue migration normalizes model identities, groups related records and identifies specification keys that vary across configurations.

Search uses normalization, substring checks and edit distance for suitable spelling variations. Numeric tokens are protected because changing a product-generation number is not an ordinary typo.

Variant selection chooses among stored configurations. Price comparison sorts eligible offers and selects one cheapest row. The retained confirmed-stock system also has freshness rules and a manually weighted ranking formula. These are explainable algorithms and business rules rather than trained machine learning.”

## 6:55–7:50 — Owner/admin workflow and security

“Owners can update their own shop details, add approved catalogue variants, change price and stock, and use CSV import/export and price history. They cannot change catalogue structure or approve themselves publicly.

Administrators review pending shops, give rejection reasons, manage assignments and review catalogue requests. Assignment and approval are independent: changing who manages a shop should not delete its inventory or automatically publish it.

Authentication means identifying the account; authorization means deciding what it may do. Passwords are salted and hashed, and login sessions use random opaque cookies with database-backed expiry. Bound SQL parameters, server-side validation, transactions and audit records provide additional controls. I would not claim that those controls eliminate every security risk.”

## 7:50–8:50 — Data science, limitations and conclusion

“For my Data Science learning, this project demonstrates structured data, cleaning, relational modelling, joins, comparison, basic analytics and the importance of data provenance.

It does not currently train or run a machine-learning model. I used AI coding assistance during development, which is different from the application making AI predictions.

Future work could include price estimation or demand analysis, but only after collecting genuine dated observations and evaluating against suitable baselines. Synthetic seed prices should not be used to claim real-market prediction accuracy.

My main limitations are data freshness and verification, sparse genuine price history and the need to validate deployed storage and security configuration. Email recovery and more advanced production safeguards also need work.

Nearbuy’s present value is a useful local discovery workflow backed by a clear model–variant–shop-offer data structure. Thank you. I am happy to explain the request flow or database relationships in more detail.”

---

# 11. Fifteen-minute technical cheat sheet

| Topic | What to remember |
|---|---|
| Name / purpose | **Nearbuy — local electronics discovery, stock visibility and price comparison**, initially Jammu. No checkout/payments/orders. |
| Roles | Public buyer; authenticated owner/shop user; separately authenticated administrator. |
| Languages | JavaScript, active shared TypeScript, SQL, HTML and CSS. |
| Frontend | Plain JavaScript modules + DOM/template rendering + Fetch + CSS tokens/media queries. |
| Backend | Custom Node.js 24 handler; no active Express or Next framework router. |
| Database | SQLite locally; implemented remote Turso/libSQL adapter. Live provider/configuration: **Not verified**. |
| Hosting | Configured Vercel Node Functions + static `public/` assets. Local Node listener is a different execution mode. |
| Images | Checked-in catalogue assets; uploaded photos via local or signed Cloudinary adapter. Opaque app-facing image paths. |
| Main dependency | `@libsql/client/web`; many other capabilities use Node/Web built-ins. React/Next/Drizzle dependencies also belong to retained scaffold. |
| Core tables | categories, catalog_products, catalog_variants, shops, offers, offer_history. |
| Other table groups | users/sessions; admins/admin_sessions; products/listings/legacy maps; events/reports/reviews; logs/counters; import/source/audit/migration/seed/request tables. Full 26-table list is in Section 3B. |
| Relationship | Category -> models -> variants; shops <-> variants through offers; offer has shop-specific price/status. |
| Legacy distinction | Current offers are different from old confirmation-based listings. Snapshot: all 241 old listings archived. |
| Algorithms | Normalization, substring/fuzzy matching, Levenshtein distance, valid-variant selection, price sorting, deterministic seeding; legacy Haversine/freshness/weighted rank/Bayesian smoothing. |
| API | Same-origin JSON HTTP API. GET reads; POST performs most changes. Not strict CRUD-by-HTTP-method throughout. |
| Commands | `npm ci`; `npm run dev` or `npm start`; default port 3000; `npm run build`; `npm test`. Do not run state-changing commands merely to inspect. |
| Deployment | GitHub integration can trigger Vercel build; Other preset, not `.next`. Secrets in environment, durable data in external services. |
| Snapshot counts | 165 models, 922 variants, 11 categories, 32 public-eligible shops; 29,505 offers: 29,504 seed and 1 shop-authored. Not production counts. |
| Data origin | Mixed sample generator, research sources, user-supplied JSON and seeded offers. Most supplied specifications remain unverified. |
| Data processing | Validate, normalize, deduplicate, group, preserve mappings, join, filter, aggregate, sort, record history/provenance. |
| Passwords / sessions | Owner scrypt; admin Argon2id; random 32-byte opaque token, SHA-256 digest stored. Owner seven days; admin twelve-hour max/thirty-minute idle. |
| Actual ML | **None verified in the active application.** Statistical rules and AI-assisted development are not ML inference. |
| Limitations | Synthetic offers, incomplete verification/history, credential-bearing seed concern, explicit ephemeral overrides, sample default-on, old scaffold, live configuration/browser checks not verified here. |

### Five strongest technical talking points

1. **Fair comparison:** same model and exact variant across different shops.
2. **Relational modelling:** a unique shop–variant offer stores price/status without duplicating the whole product.
3. **Workflow security:** immediate owner access with separate administrator-controlled public visibility.
4. **Data discipline:** validation, provenance, missing-value handling, mappings and transactions.
5. **Explainable processing:** deterministic matching/comparison/ranking, with honest separation from future ML.

### If you freeze during a question

Use this pattern: **concept -> Nearbuy example -> file/function -> limitation**.

Example: “A foreign key links related records. In Nearbuy, an offer points to its shop and variant. Migration 004 defines these references. Some audit IDs are logical references instead, so not every `_id` has an enforced foreign key.”

---

# 12. Twenty questions you must personally understand

Ordered by likely usefulness in this evaluation:

| Rank | Question | Short, memorable answer |
|---:|---|---|
| 1 | What is Nearbuy? | A local electronics discovery and price-comparison application; it helps customers choose a shop, not pay online. |
| 2 | What is the actual stack? | Plain HTML/CSS/JS frontend, shared TypeScript rules, Node backend and SQLite-compatible SQL; Vercel Functions and implemented Turso/Cloudinary adapters. |
| 3 | Is it Next.js? | Not the active app. The repo retains a Next/React scaffold; current startup and Function imports use the custom Node handler. |
| 4 | How does a search work? | Browser sends query parameters to an API; backend matches records and filters eligible offers; JSON returns and the UI renders model cards. |
| 5 | What is model versus variant versus offer? | Model is the family; variant is the configuration; offer is one shop’s price and stock for that variant. |
| 6 | What database do you use? | SQLite locally, with an async libSQL/Turso remote adapter. I have not inspected production credentials to claim its exact current provider. |
| 7 | What is the main relationship? | Shops and variants are many-to-many through offers, with a unique pair constraint. |
| 8 | Where is the data from? | Mixed samples, source research, user-supplied product JSON and generated demo offers, plus shop-authored updates. |
| 9 | Are prices and stock real? | Not all. Most snapshot offers are seeded estimates/statuses; provenance distinguishes them from owner entries. |
| 10 | How much data is there? | Committed snapshot: 165 models, 922 variants, 11 categories and 32 public-eligible shops; total stored offers 29,505. Counts are not a live production claim. |
| 11 | Does it use AI/ML? | No trained model/inference is verified. It is data-driven with ordinary algorithms and basic statistical rules. |
| 12 | How does Best price work? | Compare the selected variant, put available/low-stock offers first, sort price and mark one cheapest eligible shop. |
| 13 | How does variant switching work? | Score existing compatible variants; choose a real configuration and update UI/URL locally, never invent combinations. |
| 14 | How are shops approved? | Admin changes listing status; public queries require active/nonarchived status, while the owner can prepare a pending listing. |
| 15 | Authentication versus authorization? | Authentication is who you are; authorization is what that identity can do, including ownership of the target shop. |
| 16 | How are passwords/sessions stored? | Salted slow password hashes; opaque session cookies whose SHA-256 digests/expiry are stored server-side. |
| 17 | What protects SQL data? | Bound parameters, validation, constraints and transactions; the UI alone is not a security boundary. |
| 18 | How does data persist on Vercel? | Shared external database/images are the intended durable storage; temporary function disk is not reliable shared persistence. |
| 19 | What is the Data Science contribution? | Structured data modelling, cleaning, provenance, relationships, filtering, comparison and aggregate analytics. |
| 20 | What did AI tools do, and what do you understand? | They assisted development. I can explain the request flow, schema and algorithms; I should be transparent about what I did not author or verify independently. |

## Knowledge gaps most likely to cause trouble

- Confusing **model count** with **variant count** or total rows including archives.
- Saying “Next.js/React/Tailwind” solely because packages/files exist.
- Claiming **live inventory** when discussing seeded labels.
- Calling every price a genuine shop quote or every approved shop verified.
- Explaining legacy freshness/rank as if it were the exact current grouped-offer behavior.
- Saying local SQLite automatically persists across Vercel instances.
- Calling a weighted formula, seeded randomness or fuzzy string matching a trained ML model.
- Confusing hashing with encryption, or authentication with authorization.
- Treating a successful build/test suite as proof of deployed credentials, uptime, licence compliance or complete security.

## Claims to avoid

Do not claim: live automatic stock synchronization with retailers; trained AI price prediction; personalized ML recommendations; a Pandas/scikit-learn/TensorFlow backend; payments/orders; verified nationwide coverage; every possible product configuration; all images/licences independently verified; perfect security; current production counts; verified deployed storage settings; every dependency used in the active app; no historical data or scaffolding.

Instead say: “This part is implemented in the code,” “This is a seed-snapshot count,” “This is historical source documentation,” “That live behavior is not verified here,” or “That is a future improvement.”

## Final rehearsal task

Without looking at the notes, draw four boxes: **model -> variant -> offer <- shop**. Explain where the price belongs. Then draw **browser -> API -> database -> JSON -> browser**. If you can explain those two diagrams, the approval boundary, and the honest ML/data limitations, you have the strongest foundation for defending this particular project.

