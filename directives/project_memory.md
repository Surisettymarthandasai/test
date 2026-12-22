# Project Memory — Crumb & Crust

> **Lead Developer & Creator:** Marthanda Sai

### Tech Stack (locked)
- Frontend: React + TypeScript + Vite (vanilla CSS design tokens, zero UI framework bloat)
- Backend: Spring Boot 3.4 (Java 21, Maven, Spring Data JPA, Spring Security Basic Auth, Flyway)
- Database: MySQL 8 (H2 MySQL-mode for automated tests; optional IndexedDB browser DB adapter via `VITE_DATA_MODE=browser`)
- Auth: Stateless HTTP Basic Auth for `GET /api/admin/orders` (env-driven credentials)
- Hosting: Local dev / standard containerized deployment (TBD)

### My Preferences
- Use `npm.cmd` on Windows PowerShell (execution policy blocks `npm.ps1`).
- Editorial warm bakery design tokens (`#faf6f0` canvas, `#ffffff` cards, `#9c4221` terracotta crust accent, serif display + sans body, tabular numbers).
- Keep all authored source files under 400 lines.

### Architectural Decisions
- Authoritative server pricing -> Client sends only `{ menuItemId, quantity }`; server computes `BigDecimal` subtotal, 5% tax (`HALF_UP` to 2 decimals), and total, persisting `unit_price` on each `order_item`.
- Order reference `CC-1001` -> Derived from persisted auto-increment `orders.id` (`1000 + id`) inside a single transaction using a temporary unique UUID on insert to avoid race conditions.
- Pickup time validation -> Validated in `Asia/Kolkata` timezone (`08:00`–`20:00`, strictly in the future, today or future dates).
- Idempotency -> Optional `Idempotency-Key` header prevents duplicate orders on slow mobile retries alongside UI submit-button locking.
- No hardcoded passwords -> `ADMIN_PASSWORD` is read strictly from environment variables (`.env.example` documents setup).

### Lessons Learned (keep last 5 only — archive older ones)
- Initial session: `java`, `javac`, `mvn`, `gradle`, `mysql`, and `docker` were missing; installed Eclipse Temurin JDK `21.0.13.1` via `winget` and official Apache Maven `3.9.16` (SHA-512 verified) to `%LOCALAPPDATA%\Programs\apache-maven-3.9.16`.
- Hibernate 6 `ddl-auto: validate` expects `VARCHAR(10)` for `@Column(length = 10)`; updated `orders.phone` from `CHAR(10)` to `VARCHAR(10)` in `V1__init.sql` before first boot.
- `vitest@3.x` carried 3 dev-only audit advisories (`@vitest/mocker`, `tinypool`); upgraded to `vitest@5.1.2` -> 0 vulnerabilities.

### Current State
- Last session: 2026-12-22
- What's built: Full P0 + P1 + P2 scope complete and empirically verified: Backend `mvn test` **8/8 passed** (Flyway v1+v2 + Hibernate 6 validate + MockMvc + H2 MySQL-mode), Frontend `npm.cmd test` **9/9 passed** (`vitest@5.1.2`, includes `browserDb`), `npm.cmd audit` **0 vulnerabilities**, `npm.cmd run build` **passed**. IndexedDB browser DB mode enabled via gitignored `frontend/.env.local` (`VITE_DATA_MODE=browser`).
- What's next: Browser E2E visual verification at `http://localhost:5173` (desktop + `360px` mobile); switch `VITE_DATA_MODE=api` once MySQL 8 is ready.
- Open questions: Confirm exact bakery address/branding copy and screenshots after local MySQL run.
