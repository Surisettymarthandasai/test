# Crumb & Crust — Bakery Pickup Ordering Web App

> **Lead Developer & Creator:** Marthanda Sai

A responsive, mobile-first pickup ordering web application for **Crumb & Crust** bakery, replacing chaotic WhatsApp ordering with validated pickup orders and an owner order portal.

---

## Features Implemented

### P0 — Required
- **Menu & Category Filter (`All`, `Breads`, `Pastries`, `Cakes`)**: 10 seeded bakery items with name, description, category, and price in `₹`.
- **Cart & Totals**: Add, increment, decrement, remove (auto-removes at `0`, caps at `20` per item). Live **subtotal**, **5% tax (rounded half-up to 2 decimals)**, and **total**.
- **Pickup Form & Confirmation**: Validates non-blank customer name, 10-digit Indian mobile (`6–9`), and future pickup time within `08:00–20:00 IST`. Generates a unique order reference (e.g., `CC-1001`), shows the itemized summary, and clears the cart.
- **Responsive Layout**: Usable from `360px` phones to desktop with no horizontal scrolling, `44px` minimum touch targets, `16px` mobile inputs, keyboard-accessible controls, and labeled fields with inline error messages.

### P1 — Bonus
- **Case-insensitive search**: Filters item names within the active category; displays `"No items found"` when empty.
- **Persistent cart**: Saved in `localStorage` (`crumb-and-crust-cart-v1`); corrupt or outdated entries are safely dropped on load.

### P2 — Bonus
- **Owner Admin Portal**: Password-protected (`HTTP Basic Auth`) order list via `GET /api/admin/orders`, sorted by pickup time. Admin credentials are kept in memory only (never stored in `localStorage`).

---

## Tech Stack

- **Frontend:** React 19 + TypeScript + Vite (vanilla CSS design tokens, zero extra UI framework bloat)
- **Backend:** Spring Boot 3.4 (Java 21, Maven, Spring Data JPA, Spring Security, Bean Validation, Flyway)
- **Database:** MySQL 8 (H2 MySQL-mode for automated backend tests)

---

## Prerequisites

- **Node.js 20+** (`npm`)
- **JDK 21**
- **Maven 3.9+**
- **MySQL 8**

---

## Configuration (Zero Secrets in Repo)

Copy `.env.example` to `.env` (or export the variables in your shell) before starting the backend. Never commit `.env`.

```env
DB_URL=jdbc:mysql://localhost:3306/crumb_and_crust?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=Asia/Kolkata
DB_USERNAME=crumb_app
DB_PASSWORD=your-strong-db-password
ADMIN_USERNAME=owner
ADMIN_PASSWORD=your-strong-admin-password
BAKERY_TIMEZONE=Asia/Kolkata
CORS_ALLOWED_ORIGINS=http://localhost:5173
SERVER_PORT=8080
```

> **Note:** On startup, Spring Security refuses to boot if `ADMIN_PASSWORD` is missing or blank, ensuring no default password ever exists in code.

---

## Running Locally

### Option A — Quick Browser DB Mode (no MySQL or backend needed)

For demos and local testing without MySQL, create `frontend/.env.local` with:

```env
VITE_DATA_MODE=browser
```

This persists the 10-item seeded menu, submitted orders (`CC-1001`, …), and SHA-256 hashed owner credentials locally in **IndexedDB** (`crumb_and_crust_db`). To switch back to **Spring Boot + MySQL**, set `VITE_DATA_MODE=api` or remove `frontend/.env.local`.

### Option B — Full Stack (Spring Boot + MySQL)

#### 1. Start the Backend (Spring Boot + MySQL)

Ensure MySQL is running and the configured user has access to the `crumb_and_crust` database. Flyway automatically runs `V1__init.sql` and seeds the 10 bakery items via `V2__seed_menu.sql`.

**PowerShell (Windows):**
```powershell
cd backend
$env:DB_PASSWORD="your-strong-db-password"
$env:ADMIN_USERNAME="owner"
$env:ADMIN_PASSWORD="your-strong-admin-password"
mvn spring-boot:run
```

**macOS / Linux:**
```bash
cd backend
DB_PASSWORD="your-strong-db-password" \
ADMIN_USERNAME="owner" \
ADMIN_PASSWORD="your-strong-admin-password" \
mvn spring-boot:run
```

Backend runs at `http://localhost:8080`.

#### 2. Start the Frontend (React + Vite)

```powershell
cd frontend
npm.cmd install   # or `npm install` on macOS/Linux
npm.cmd run dev   # or `npm run dev`
```

Open `http://localhost:5173`. Vite proxies `/api/*` requests to `http://localhost:8080`.

---

## API Reference

| Endpoint | Auth | Purpose |
| :--- | :--- | :--- |
| `GET /api/menu` | Public | Returns all seeded menu items. |
| `POST /api/orders` | Public | Validates form & cart, looks up authoritative DB prices, computes `BigDecimal` subtotal/tax/total, stores `unit_price` on each line, and returns `CC-xxxx` summary. Supports optional `Idempotency-Key` header against mobile retry duplicates. |
| `GET /api/admin/orders` | Basic Auth | Returns all submitted orders sorted by `pickup_time ASC`. |

---

## Running Tests

### Frontend (Vitest + TypeScript + Vite build)
```powershell
cd frontend
npm.cmd test
npm.cmd run build
```

### Backend (JUnit 5 + MockMvc + H2 MySQL-mode)
```powershell
cd backend
mvn test
```

---

## Verification & Client Review Notes

- **Backend tests (`mvn test` — OpenJDK 21.0.13.1, Maven 3.9.16, Flyway + Hibernate 6 `validate` + H2 MySQL-mode):** **8/8 passed** (`ApiIntegrationTest`: 6/6, `OrderServiceTaxTest`: 2/2).
- **Frontend tests (`npm.cmd test` — Vitest 5.1.2):** **6/6 passed**; **`npm.cmd audit`**: **0 vulnerabilities**.
- **Frontend production build (`npm.cmd run build` — `tsc --noEmit && vite build`):** **Passed** (`dist/assets/index-D42ku2Te.js`).
- **Build Time Taken:** Initial architecture & full P0+P1+P2 implementation built in 1 session (~20 minutes), plus toolchain verification.
- **Pending for Client Review:** Run against live **MySQL 8** locally (`DB_PASSWORD` / `ADMIN_PASSWORD`) and capture `360px` and `1280px` screenshots.

---

© 2026 Crumb & Crust Bakery · Designed & Built by **Marthanda Sai**
