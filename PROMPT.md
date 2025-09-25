Purpose: generate a **monorepo scaffold** named `crypto-monorepo` that contains a minimal, replicable developer-ready structure for a project that includes a **custom blockchain (Tendermint + ABCI app)**, a **relayer HTTP backend**, and a **unified mobile + web app (React Native / Expo / react-native-web)**. The scaffold is **spec-only**: create directories, files, placeholders, READMEs, documentation, and API/tx/QR contracts — **do not implement business logic or generate any secrets**. The output should be ready to paste into a code-generation tool.

Deliverables (high-level)
- A complete repository structure with placeholder files, documentation, and configuration templates (TypeScript oriented).
- No working blockchain logic, no private keys, no real credentials, and no code that moves real value.
- Clear specs inside TypeScript placeholder files (comments / textual descriptions) for every important piece (ABCI `checkTx`, `deliverTx`, `commit`, relayer API endpoints, SDK surface, mobile UX flows).
- CI pipeline placeholders and security files (`SECURITY.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `.env.example`, `LICENSE`).

Important constraints (must follow)
- **Do not** generate secrets, private keys, real validator keys, or any credentials.
- All code files should be skeletons with explanatory comments and type/interface descriptions — no functional implementations.
- All instructions and scripts must be textual placeholders that a developer will fill in later (e.g., package.json scripts can contain placeholder commands or descriptive comments).
- Make it straightforward for another developer to run: `pnpm -w install` + `docker compose up` + `pnpm dev` should be the documented developer quickstart (the actual commands may refer to placeholders where logic will be implemented later).

---

# 1 — Scope & required output

The generator must create a monorepo containing:

Root files:
- package.json (root, private, with workspace config and script placeholders)
- pnpm-workspace.yaml
- turbo.json
- .gitignore
- README.md (root quickstart + architecture summary)
- LICENSE (recommendation: Apache-2.0)
- .env.example (root)
- .github/workflows/ci.yml (CI placeholder)

Directories and packages:
- apps/
  - mobile/ — Expo React Native app (supports web). Include App.tsx placeholder, package.json, README.md.
  - relayer/ — Express-style HTTP gateway. Include src/server.ts as a descriptive placeholder, package.json, README.md.
- packages/
  - shared/ — shared TypeScript types and contracts. Include package.json and src/types.ts (with clear type spec comments).
  - sdk/ — JS/TS SDK surface that clients will use to interact with relayer (README describing functions to implement).
  - abci-app/ — ABCI application skeleton (Node.js + TypeScript). Include package.json and src/index.ts describing `checkTx`, `deliverTx`, `commit`, storage schema.
- docker/
  - tendermint/ — docker-compose.yml (dev template) and README describing how to generate genesis.json and start dev chain.
- scripts/
  - init-chain.sh (textual template describing the steps to initialize a dev chain; do not include keys)
- docs/
  - DEPLOYMENT.md, MONITORING.md, TEST_PLAN.md (text templates describing steps and plans)
- .github/
  - ISSUE_TEMPLATE/ (simple issue templates)
  - workflows/ci.yml (CI placeholder)

All files required above should be generated as placeholders with clear, explicit textual instructions for the developer on what to implement, where, and why.

---

# 2 — Recommended technologies & versions (include as text in root README)
Add a “Recommended stack” section listing the recommended runtime/tools and versions (text only):
- Node.js 18+ (LTS)
- TypeScript 5+
- pnpm 8+
- Turborepo (turbo)
- Expo SDK (stable)
- React 18, react-native >= 0.71
- ethers.js v6
- bip39
- Tendermint Core (v0.37+ or latest stable)
- LevelDB (for local ABCI app storage) or Postgres (optional)
- Docker & Docker Compose

---

# 3 — Exact folder tree (generate exactly this tree as plain text and create all files)
Root-level tree (text):
/
├─ .github/
│  └─ workflows/ci.yml
├─ docker/tendermint/docker-compose.yml
├─ apps/
│  ├─ mobile/
│  │  ├─ package.json
│  │  ├─ App.tsx (placeholder description)
│  │  └─ README.md
│  └─ relayer/
│     ├─ package.json
│     ├─ src/
│     │  └─ server.ts (API spec placeholder)
│     └─ README.md
├─ packages/
│  ├─ shared/
│  │  ├─ package.json
│  │  └─ src/types.ts (types + contracts spec comments)
│  ├─ sdk/
│  │  ├─ package.json
│  │  └─ README.md (SDK surface spec)
│  └─ abci-app/
│     ├─ package.json
│     └─ src/index.ts (ABCI spec placeholder)
├─ scripts/
│  └─ init-chain.sh (text instructions)
├─ docs/
│  ├─ DEPLOYMENT.md
│  ├─ MONITORING.md
│  └─ TEST_PLAN.md
├─ pnpm-workspace.yaml
├─ package.json
├─ turbo.json
├─ .gitignore
├─ README.md
├─ LICENSE
└─ .env.example

For every file mentioned as a placeholder, include descriptive text inside the file describing its purpose, the concrete interfaces it should provide, and example JSON request/response shapes where applicable. Do not include implementation code.

---

# 4 — Scripts (describe names & purpose; put placeholders where commands go)

Root package.json and each package should include the following script names (the generator must insert these script names with placeholder commands or comments describing what the script should do):

Root scripts:
- bootstrap — install workspace dependencies
- dev — run development pipeline (start all dev services)
- dev:all — start tendermint docker compose + abci-app + relayer + mobile web (placeholder)
- build — build all packages
- lint — run linters across workspace
- test — run tests
- clean — remove build artifacts

Package-level recommended scripts (examples):
- dev — run package in developer mode
- start — start production mode
- build — compile TypeScript
- lint — run linter
- test — run tests

Scripts must be placeholders (e.g., comments like "implements: start dev server for package").

---

# 5 — Data contracts & types (explicit descriptions, to be placed in packages/shared/src/types.ts)

Create a `types.ts` placeholder file that contains descriptive TypeScript-style interfaces as comments (do not implement functions), defining these exact types and notes:

PayloadTransfer (description)
- from — string (address, hex format)
- to — string (address, hex format)
- amount — string (smallest token unit; string to avoid precision issues)
- nonce — number (account sequence number)
- timestamp — number (milliseconds since epoch)
- memo — optional string

SignedTx (description)
- payload — PayloadTransfer
- signature — string (signature of the serialized payload)
- publicKey — optional string (if needed for verification)

QR Payload (description)
- The QR encodes a JSON object containing SignedTx and optional fields. Recommend encoding using base64(JSON) to reduce length. Document maximum payload size and how to split if needed.

Relayer API contract (place in apps/relayer/src/server.ts as textual spec)
- POST /api/v1/tx/send
  - Request body: SignedTx
  - Response: object { status: "accepted" | "rejected", txHash?: string, error?: string }
- GET /api/v1/account/:address/balance
  - Response: object { address: string, balance: string, nonce: number }
- GET /api/v1/tx/:txHash
  - Response: object { txHash, status: "pending" | "included" | "failed", blockHeight?, rawTx? }
- POST /api/v1/topup
  - Admin / integration endpoint: describes how an off-chain payment provider would trigger a top-up; explain required audit logs (payment provider reference, timestamp, credited address). Mark this endpoint as requiring authentication (do not implement).

Add examples of JSON requests and responses inside the placeholder server.ts (as commented examples).

---

# 6 — ABCI app specification (packages/abci-app/src/index.ts — textual spec)

Provide a clear, step-by-step functional spec for the ABCI application. Document expected behavior for each ABCI lifecycle function:

checkTx
- Validate SignedTx structure
- Verify signature matches payload.from
- Validate nonce: payload.nonce must equal stored nonce + 1 (or conform to the chosen scheme)
- Validate balance: ensure from's balance >= amount
- Reject malformed or replayed txs
- Include anti-spam checks (max payload size, timestamp within reasonable window)

deliverTx
- Apply state changes: debit `from`, credit `to`
- Increment nonce for `from`
- Persist tx in tx index (key: tx:<txHash>)
- Emit indexed events: from, to, amount, txHash, blockHeight

commit
- Persist state to storage and return new appHash
- Document how to compute appHash (e.g., hash of DB root or a deterministic representation of state) — textual only

Storage schema (text)
- Key-value store:
  - balance:<address> -> string (balance)
  - nonce:<address> -> number
  - tx:<txHash> -> serialized SignedTx + metadata
- Describe persistence strategy for crash recovery and how commit/rollback should behave at a high level.

Edge cases & consistency (text)
- How to handle duplicate transactions
- How to perform replay protection
- How to handle restart: rehydrate state from LevelDB and verify appHash consistency

Include these as comments and notes in the placeholder file. Do not provide code.

---

# 7 — Docker Compose dev template (docker/tendermint/docker-compose.yml — textual template)

Create a textual Docker Compose template that describes:
- A service `abci-app` (mounts packages/abci-app, exposes ABCI port)
- A service `tendermint` (pointing to a placeholder genesis.json, proxy_app configured to abci-app)
- Ports for tendermint RPC and p2p noted in comments
- Volumes for tendermint config and chain data

Add README in docker/tendermint explaining:
- How to generate a local genesis file (text steps)
- How to create validator keys locally (text steps only)
- How to run docker compose up and check RPC endpoints

Reminder: do not include keys or actual genesis.json content with secrets.

---

# 8 — Mobile & Web app spec (apps/mobile README + App.tsx placeholder)

Create a README describing the UX flows and technical integration details. Inside the App.tsx placeholder, include a textual description of the main components/screens and interactions:

User flows to document (each with bullet points):
1. Onboarding
   - Create new wallet (generate BIP-39 12-word mnemonic) OR import mnemonic
   - Show mnemonic with explicit instructions to store it offline
   - Derive address and show public address to user
   - Securely store the encrypted seed on device (mobile) or in IndexedDB encrypted by a user password (web)

2. Dashboard
   - Query relayer for balance and nonce via SDK
   - Display recent transactions (via relayer /tx list endpoint)

3. Send (QR / token)
   - Build PayloadTransfer locally
   - Sign payload with derived private key to create SignedTx
   - Option A: Generate QR containing SignedTx for another device to scan
   - Option B: Input recipient address manually and send SignedTx to relayer via SDK

4. Receive
   - Show public address and QR that encodes address or small request payload

5. Recovery
   - Import mnemonic and re-synchronize via relayer (query balance, nonce, tx history)

Technical notes in README:
- Libraries to use (text only): bip39, ethers.js for signing&verification, react-native-qrcode-svg (generate), vision-camera or web QR scanner for reading, react-native-encrypted-storage (mobile)
- For web, recommend using Web Crypto + IndexedDB for secure local storage
- Security: never upload mnemonic to relayer; sign on-device only

App.tsx placeholder should list screens and props expected; no UI code required, just descriptive placeholders.

---

# 9 — Security and OSS checklist (files: SECURITY.md, .env.example)

SECURITY.md should contain:
- Policy for reporting vulnerabilities (private report channel e.g., gleidson10daniel@gmail.com or GitHub Security Advisories)
- Time to acknowledge (48 hours) and time for patch (14 days) suggested
- Guidance: never commit secrets, use gitleaks/trufflehog before push
- Suggestion to run mobile static analysis (MobSF) and server scans (Trivy)

.env.example should list all environment variables required by the project in example format, such as:
- RELAYER_PORT
- TENDERMINT_RPC
- DB_PATH
- NODE_ENV
(Placeholders only — no values)

CONTRIBUTING.md and CODE_OF_CONDUCT.md should be created as templates with instructions for PRs, tests, and behaviour.

---

# 10 — CI / QA placeholders (.github/workflows/ci.yml)

Create a CI YAML file with the following commented stages:
- Checkout
- Setup pnpm
- Install dependencies
- Lint (placeholder)
- Unit tests (placeholder)
- Security scan: run gitleaks (commented invocation placeholder)
- Build (placeholder)
- Note in comments: recommend Dependabot and Trivy for container scanning

Do not include secrets in CI.

---

# 11 — Docs: deployment, monitoring, tests (docs/*.md templates)

Create textual templates:

DEPLOYMENT.md (text)
- Steps to deploy to VPS (Hetzner/DigitalOcean/Vultr):
  - Provision server(s), recommended sizes
  - Firewall configuration and TLS for relayer
  - Run Docker Compose or systemd services for containers
  - Backup strategy for LevelDB/Postgres
  - How to rotate validator keys (textual steps only)
- Warning: never run the chain with real value unless compliant with laws

MONITORING.md (text)
- Metrics to collect:
  - Tendermint: block time, block height, peer count, mempool size
  - Relayer: request rate, error rate, latency
  - ABCI: txs/sec, failed txs, appHash checks
- Tools recommended: Prometheus + Grafana + alerting rules

TEST_PLAN.md (text)
- Unit tests: types, SDK sign/verify
- Integration tests: Signing a tx -> relayer -> tendermint RPC -> abci lifecycle -> state changes
- E2E test: two devices transfer by QR, confirm balances
- Security tests: malformed inputs, fuzzing checkTx/deliverTx, replay attacks
- Load test: simulate many signed txs to verify mempool behavior and rate limiting

---

# 12 — SDK surface spec (packages/sdk/README.md)

Create a README describing the functions the SDK should expose (textonly), for example:
- createWallet(): returns mnemonic and address (developer to implement)
- importWallet(mnemonic, password): derive keys and return address
- signPayload(payload, mnemonicOrKey): returns SignedTx
- verifySignedTx(signedTx): returns boolean + signer address
- sendSignedTx(signedTx): posts to relayer /api/v1/tx/send and returns result
- getBalance(address): calls /api/v1/account/:address/balance

Provide example JSON requests/responses (as commented examples). No code implemented.

---

# 13 — Testing & validation plan (TEST_PLAN.md expanded)

Include test scenarios and acceptance criteria:
- Unit: verify signature verification and serialization formats (100% on types)
- Integration: when relayer receives a valid SignedTx, the tx reaches Tendermint and after block inclusion the abci state reflects balance change
- Edge cases: invalid signature, insufficient balance, outdated nonce, duplicate tx
- Performance: under X tx/s (placeholder), mempool should hold N txs; document how to measure

---

# 14 — License and OSS guidance

Include LICENSE file set to Apache-2.0 text (generator can create a placeholder header recommending Apache-2.0). Add a README section that explains:
- What to publish (clients, relayer, abci-app skeleton, docs)
- What NOT to publish (validator private keys, production environment files, backups)
- Suggest opening the repo initially as private, running gitleaks, then making it public.

---

# 15 — Branching & release policy (text)

In README or a separate FILE, add a short recommended workflow:
- Branches: main (stable), develop (integration), feature/* for new work
- Use semantic versioning and annotated tags for releases
- Use PR templates and require CI green before merge

---

# 16 — Final generator instructions (copy-paste ready)

The tool should be instructed with the following final paragraph (this is the exact text to paste into the codegen tool):

"Generate a TypeScript monorepo scaffold named `mychain-monorepo` with the exact folder structure and files listed in this prompt. Create placeholder files for all code artifacts (TypeScript files should contain descriptive comments, interfaces, and API specs only — no working implementation). Add documentation files (README, DEPLOYMENT.md, MONITORING.md, TEST_PLAN.md), CI placeholder `.github/workflows/ci.yml`, and OSS governance files (`LICENSE` Apache-2.0 recommended, SECURITY.md, CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`). Provide `docker/tendermint/docker-compose.yml` as a development template and a `scripts/init-chain.sh` textual template describing how to initialize a local dev chain (do not create keys). Ensure every file includes clear instructions about what to implement and where. Do not generate any secrets, keys, or credentials. Ensure the root README documents the quickstart developer flow: `pnpm -w install`, start dev chain with `docker compose up`, then run `pnpm dev` (placeholders acceptable). Finally, include a checklist file in the root that verifies all required deliverables are present."

---

# 17 — Checklist the generator must satisfy (to be output at the end of generation)

The generated scaffold must include:
- [ ] All files and folders listed in the exact folder tree
- [ ] packages/shared/src/types.ts with full contract descriptions (PayloadTransfer, SignedTx, QR payload)
- [ ] apps/relayer/src/server.ts with API endpoint specs and example requests/responses
- [ ] packages/abci-app/src/index.ts with ABCI lifecycle spec and storage schema
- [ ] docker/tendermint docker-compose template and docker/tendermint/README.md
- [ ] apps/mobile README and App.tsx placeholder with UX flows described
- [ ] scripts/init-chain.sh with textual steps to initialize a dev chain (no keys)
- [ ] docs/DEPLOYMENT.md, MONITORING.md, TEST_PLAN.md present
- [ ] .github/workflows/ci.yml with placeholder steps and comments
- [ ] SECURITY.md, CONTRIBUTING.md, CODE_OF_CONDUCT.md, .env.example, LICENSE present
- [ ] root README contains quickstart (`pnpm -w install` + `docker compose up` + `pnpm dev` documented)
- [ ] No secrets, no actual keys, and no functional code that moves real funds

---

# 18 — Tone & style expectations for generated files

- Use clear, direct, and concise English.
- Use imperative voice in instructions (e.g., "Run this", "Create that").
- Where examples are required (JSON shapes, request/response examples) include them as commented examples in the placeholder files.
- Keep each placeholder file focused: describe the responsibilities, expected inputs/outputs, and any invariants.
