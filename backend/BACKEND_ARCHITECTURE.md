# Backend Architecture Documentation

**Project:** Order Management Backend (`day_26`)  
**Runtime:** Node.js + Express (`^5.3.0`) + PostgreSQL (`pg ^8.23.1`)  
**Database:** `order_managment` (`public` schema on `localhost:5432`)

> **Scope Note:** All findings below are derived strictly from existing project files and a read-only metadata inspection of the `order_managment` PostgreSQL database (`information_schema` and `pg_catalog`). Features or tables not present in either (such as `payments`, authentication middleware, or migration history) are explicitly marked as **Unknown / Not implemented**.

---

## Architecture Overview Diagram

```mermaid
flowchart LR
    Client["HTTP Client"] --> ExpressApp["Express App (server.js)"]

    subgraph Entry["Entry & Global Middleware (server.js)"]
        ExpressApp --> JsonParser["express.json()"]
        JsonParser --> RootRoute["GET / (inline handler)"]
        JsonParser --> CustomerRouter["/customers -> customerRoutes.js"]
        JsonParser --> OrderRouter["/orders -> orderRoutes.js"]
        JsonParser --> NotFound["notFoundHandler (404)"]
        NotFound --> ErrHandler["errorHandler (400 / 500)"]
    end

    subgraph Customers["Customers Module"]
        CustomerRouter --> CustomerCtrl["customerController.js"]
    end

    subgraph Orders["Orders Module"]
        OrderRouter --> OrderVal["validateOrder.js"]
        OrderVal --> OrderCtrl["orderController.js"]
        OrderCtrl -. "imports helpers" .-> OrderVal
    end

    subgraph Data["Database Layer"]
        CustomerCtrl --> PgPool["config/db.js (pg.Pool)"]
        OrderCtrl --> PgPool
        PgPool --> PG[("PostgreSQL: order_managment\n(customers, orders)")]
    end

    CustomerCtrl -. "next(err)" .-> ErrHandler
    OrderCtrl -. "next(err)" .-> ErrHandler
```

---

## 1. Project Folder Structure

```text
day_26/
├── config/
│   └── db.js                  # PostgreSQL pg.Pool instance and pool error listener
├── controllers/
│   ├── customerController.js  # Customer retrieval and creation handlers
│   └── orderController.js     # Order CRUD handlers and customer-joined queries
├── middleware/
│   ├── errorHandler.js        # 404 fallback and centralized Express/PostgreSQL error handler
│   └── validateOrder.js       # Order ID/body validators and status/int parsing helpers
├── routes/
│   ├── customerRoutes.js      # Express router mounted at /customers
│   └── orderRoutes.js         # Express router mounted at /orders
├── node_modules/              # Installed npm packages (ignored by Git)
├── .env                       # Local environment variables (PORT, DB_*, JWT_SECRET)
├── .gitignore                 # Excludes node_modules and .env
├── BACKEND_ARCHITECTURE.md    # This architecture documentation file
├── package.json               # npm start script and runtime dependencies
├── package-lock.json          # Exact resolved dependency tree
└── server.js                  # Application entry point, Express setup, and route mounting
```

### Folder Responsibilities

| Folder / File | Responsibility |
| :--- | :--- |
| `config/` | Holds infrastructure configuration. `db.js` constructs and exports the shared PostgreSQL connection pool from `DB_*` environment variables. |
| `routes/` | Maps HTTP verbs and sub-paths to middleware chains and controller functions (`customerRoutes.js`, `orderRoutes.js`). |
| `middleware/` | Holds reusable Express middleware: input validation and parsing (`validateOrder.js`) plus global 404 and error handling (`errorHandler.js`). |
| `controllers/` | Implements endpoint request handling, SQL execution via `config/db.js`, HTTP response formatting, and forwarding unexpected errors via `next(err)`. |
| `node_modules/` | Third-party dependencies managed by npm (`dotenv`, `express`, `pg`, and transitive packages). |
| Root (`day_26/`) | Houses the entry point (`server.js`), environment/Git config (`.env`, `.gitignore`), package manifests (`package.json`, `package-lock.json`), and this report. |

---

## 2. Application Startup Flow

1. **Process Launch**: `npm start` runs `node server.js` as configured in `package.json`.
2. **Environment Loading (`server.js` lines 5–15)**:
   - Calls `require('dotenv').config()` to populate `process.env` from `.env`.
   - Includes a fallback `catch` block: if `dotenv` throws `MODULE_NOT_FOUND`, it checks `typeof process.loadEnvFile === 'function'` and loads `.env` via Node's native loader.
3. **Dependency & App Initialization (`server.js` lines 17–20)**:
   - Creates `const app = express()`.
   - Imports `customerRoutes` (`./routes/customerRoutes`), `orderRoutes` (`./routes/orderRoutes`), and `{ notFoundHandler, errorHandler }` (`./middleware/errorHandler`).
4. **Middleware & Route Registration (`server.js` lines 22–32)**:
   - Registers `express.json()` globally to parse JSON request bodies.
   - Registers inline `GET /` welcome route.
   - Mounts `customerRoutes` at `/customers` and `orderRoutes` at `/orders`.
   - Registers `notFoundHandler` and `errorHandler` last.
5. **Server Binding (`server.js` lines 34–42)**:
   - Resolves `port = process.env.PORT || 3000` (`5000` from `.env`) and `host = process.env.HOST || 'localhost'`.
   - Calls `app.listen(port, ...)` only when executed directly (`if (require.main === module)`), while exporting `app` (`module.exports = app`) for test/programmatic imports.
6. **Database Pool Initialization (`config/db.js`)**:
   - Instantiated lazily when `controllers/customerController.js` or `controllers/orderController.js` imports `../config/db`.
   - Registers `pool.on('error', ...)` to log unexpected idle-client PostgreSQL errors; TCP connections are opened on demand when `pool.query(...)` executes.

```mermaid
flowchart TD
    Start["npm start -> node server.js"] --> LoadEnv["Load .env (dotenv.config or process.loadEnvFile fallback)"]
    LoadEnv --> InitApp["Create Express app + import routers & error handlers"]
    InitApp --> Register["Register express.json(), GET /, /customers, /orders, 404 & errorHandler"]
    Register --> CheckMain{"require.main === module?"}
    CheckMain -- Yes --> Listen["app.listen(PORT || 3000) -> Ready on http://localhost:5000/"]
    CheckMain -- No --> Export["Export app without binding port"]
```

---

## 3. API Route Map

| Method | Endpoint URL | Route File | Middleware | Controller Function | Purpose | Required / Optional Params | Expected Request Body |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/` | `server.js` | `express.json()` | *Inline handler* | Welcome/health check returning plain text (`200`) | None | None |
| `GET` | `/customers` | `routes/customerRoutes.js` | `express.json()` | `getAllCustomers` | List all customers ordered by `customer_id DESC` | None | None |
| `POST` | `/customers` | `routes/customerRoutes.js` | `express.json()` | `createCustomer` | Create a new customer record | None | JSON object: `{ "fullname": string (required, non-empty), "email": string (required, non-empty), "phone": string\|null (optional) }` |
| `POST` | `/orders` | `routes/orderRoutes.js` | `express.json()`, `validateCreateOrder` | `createOrder` | Create an order for an existing customer | None | JSON object: `{ "customer_id": positive int (required), "amount": number > 0 (required), "status": string (optional, default `"pending"`) }` |
| `GET` | `/orders` | `routes/orderRoutes.js` | `express.json()` | `getAllOrders` | List orders joined with customer `fullname` and `email` | Optional query params: `customer_id` (positive int), `status` (allowed status) | None |
| `GET` | `/orders/:id` | `routes/orderRoutes.js` | `express.json()`, `validateOrderId` | `getOrderById` | Fetch one order with customer details | Path param `id` (required, positive int) | None |
| `PATCH` | `/orders/:id/status` | `routes/orderRoutes.js` | `express.json()`, `validateOrderId`, `validateUpdateOrderStatus` | `updateOrderStatus` | Update an order's `status` | Path param `id` (required, positive int) | JSON object: `{ "status": string (required) }` |
| `DELETE` | `/orders/:id` | `routes/orderRoutes.js` | `express.json()`, `validateOrderId` | `deleteOrder` | Delete an order by `order_id` | Path param `id` (required, positive int) | None |

### Route Diagnostics

- **Duplicate routes**: None. Every `(method, path)` combination is unique.
- **Routes without dedicated controllers**: Only `GET /` in `server.js` uses an inline arrow function.
- **Unused controllers**: None. All exported controller functions (`getAllCustomers`, `createCustomer`, `createOrder`, `getAllOrders`, `getOrderById`, `updateOrderStatus`, `deleteOrder`) are wired to routes.
- **Routing conflicts**: None currently (`/:id` and `/:id/status` differ in segment count and HTTP method). However, any future static `GET /orders/<name>` route must be registered before `GET /:id` in `routes/orderRoutes.js`, or `/:id` will capture it and `validateOrderId` will respond with `400`.

---

## 4. Route-to-Controller Relationships

```mermaid
flowchart LR
    S["server.js"] --> Root["GET / (inline)"]
    S --> CR["routes/customerRoutes.js (/customers)"]
    S --> OR["routes/orderRoutes.js (/orders)"]

    CR -->|"GET /"| CC1["customerController.getAllCustomers"]
    CR -->|"POST /"| CC2["customerController.createCustomer"]

    OR -->|"POST / -> validateCreateOrder"| OC1["orderController.createOrder"]
    OR -->|"GET /"| OC2["orderController.getAllOrders"]
    OR -->|"GET /:id -> validateOrderId"| OC3["orderController.getOrderById"]
    OR -->|"PATCH /:id/status -> validateOrderId + validateUpdateOrderStatus"| OC4["orderController.updateOrderStatus"]
    OR -->|"DELETE /:id -> validateOrderId"| OC5["orderController.deleteOrder"]
```

- `routes/customerRoutes.js` delegates directly to `controllers/customerController.js` (validation is performed inside `createCustomer`).
- `routes/orderRoutes.js` chains validation middleware from `middleware/validateOrder.js` ahead of `controllers/orderController.js`, attaching `req.orderId`, `req.validatedOrder`, or `req.validatedStatus` onto `req`.
- `controllers/orderController.js` also directly imports `ALLOWED_ORDER_STATUSES`, `parsePositiveInt`, and `parseOrderStatus` from `middleware/validateOrder.js` to validate optional query parameters in `getAllOrders`.

---

## 5. Controller-to-Database Relationships

Both controllers execute parameterized queries against PostgreSQL via `pool.query(...)` from `config/db.js`, and wrap execution in `try/catch` blocks that forward errors via `next(err)`.

| Controller | Function | Tables Accessed | SQL Operations |
| :--- | :--- | :--- | :--- |
| `customerController.js` | `getAllCustomers` | `customers` | `SELECT * FROM customers ORDER BY customer_id DESC` |
| `customerController.js` | `createCustomer` | `customers` | `INSERT INTO customers (fullname, email, phone) VALUES ($1, $2, $3) RETURNING *` |
| `orderController.js` | `createOrder` | `customers`, `orders` | 1. `SELECT customer_id FROM customers WHERE customer_id = $1` (returns `404` if missing)<br>2. `INSERT INTO orders (customer_id, amount, status) VALUES ($1, $2, $3) RETURNING *` |
| `orderController.js` | `getAllOrders` | `orders`, `customers` | `SELECT o.*, c.fullname AS customer_name, c.email AS customer_email FROM orders o INNER JOIN customers c ON o.customer_id = c.customer_id` + dynamic `WHERE` on `o.customer_id` / `o.status` + `ORDER BY o.order_id DESC` |
| `orderController.js` | `getOrderById` | `orders`, `customers` | `SELECT o.*, c.fullname ..., c.email ... FROM orders o INNER JOIN customers c ON o.customer_id = c.customer_id WHERE o.order_id = $1` |
| `orderController.js` | `updateOrderStatus` | `orders` | `UPDATE orders SET status = $1 WHERE order_id = $2 RETURNING *` |
| `orderController.js` | `deleteOrder` | `orders` | `DELETE FROM orders WHERE order_id = $1 RETURNING *` |
| *None* | — | `payments` | **Unknown / Not implemented** (no controller accesses a payments table) |

---

## 6. Database Schema and Relationships

Verified from PostgreSQL database `order_managment` (`public` schema):

```mermaid
erDiagram
    customers {
        integer customer_id PK "NOT NULL, nextval sequence"
        varchar(100) fullname "NOT NULL"
        varchar(150) email UK "NOT NULL, UNIQUE"
        varchar(20) phone "NULLABLE"
        timestamp created_at "NULLABLE, DEFAULT CURRENT_TIMESTAMP"
    }

    orders {
        integer order_id PK "NOT NULL, nextval sequence"
        integer customer_id FK "NOT NULL, fk_customer"
        timestamp order_at "NULLABLE, DEFAULT CURRENT_TIMESTAMP"
        numeric(10_2) amount "NOT NULL, CHECK (amount >= 0)"
        varchar(100) status "NULLABLE, DEFAULT 'PENDING', CHECK status"
    }

    customers ||--o{ orders : "places (fk_customer)"
```

### Table Definitions & Constraints

#### `customers`
- **Primary Key**: `customer_id` (`customers_pkey` — `UNIQUE INDEX` on `customer_id`).
- **Unique Constraint**: `email` (`customers_email_key` — `UNIQUE INDEX` on `email`).
- **Not Null Constraints**: `customer_id`, `fullname`, `email`.
- **Nullable Columns**: `phone` (`varchar(20)`), `created_at` (`timestamp without time zone`, default `CURRENT_TIMESTAMP`).

#### `orders`
- **Primary Key**: `order_id` (`orders_pkey` — `UNIQUE INDEX` on `order_id`).
- **Foreign Key**: `customer_id` → `customers(customer_id)` (`fk_customer`, default `NO ACTION` on delete/update).
- **Check Constraints**:
  - `amount_check`: `CHECK (amount >= 0)`
  - `check_status`: `CHECK (status IN ('pending', 'processing', 'complete', 'canceld'))`
- **Not Null Constraints**: `order_id`, `customer_id`, `amount`.
- **Nullable Columns**: `order_at` (`timestamp without time zone`, default `CURRENT_TIMESTAMP`), `status` (`varchar(100)`, default `'PENDING'`).

#### `payments` & Other Tables
- **Unknown / Not implemented**: No `payments`, `order_items`, `products`, or `users` tables exist in `public`, and no migrations folder exists in the repository.

---

## 7. Dependencies and Their Purposes

### npm Dependencies (`package.json`)

| Package | Version Spec | Purpose in Project |
| :--- | :--- | :--- |
| `dotenv` | `^18.0.10` | Loads environment variables from `.env` into `process.env` in `server.js`. |
| `express` | `^5.3.0` | HTTP web framework, JSON body parsing (`express.json()`), modular routers (`express.Router()`), and error-handling pipeline. |
| `pg` | `^8.23.1` | PostgreSQL client driver providing `Pool` in `config/db.js` for pooled parameterized SQL queries. |

### Node.js Built-in Modules Used

- `fs` and `path` (`server.js`): Locate `.env` and support the `process.loadEnvFile` fallback if `dotenv` is unavailable.

### Environment Variables (`.env`)

| Variable | Used In | Status |
| :--- | :--- | :--- |
| `PORT` | `server.js` | Active (`5000`, fallback `3000`) |
| `HOST` | `server.js` | Optional (`'localhost'` fallback; not set in `.env`) |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | `config/db.js` | Active (connects to `order_managment` on `localhost:5432`) |
| `JWT_SECRET` | — | **Unused** (no JWT library or authentication middleware exists in the codebase) |

---

## 8. Middleware Execution Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant J as express.json()
    participant R as Router (/customers or /orders)
    participant V as validateOrder.js (orders only)
    participant Ctrl as Controller
    participant DB as PostgreSQL (config/db.js)
    participant NF as notFoundHandler
    participant EH as errorHandler

    C->>J: HTTP Request
    alt Malformed JSON body
        J-->>EH: SyntaxError (status 400, body in err)
        EH-->>C: 400 Invalid JSON payload
    else Valid JSON or no body
        J->>R: Dispatch by path
        alt Route unmatched
            R->>NF: Fall through
            NF-->>C: 404 Route not found
        else Route matched (/orders with validator)
            R->>V: validateOrderId / validateCreateOrder / validateUpdateOrderStatus
            alt Validation fails
                V-->>C: 400 Bad Request
            else Validation passes
                V->>Ctrl: Attach req.orderId / req.validatedOrder / req.validatedStatus
                Ctrl->>DB: pool.query(SQL, params)
                alt DB/Runtime error
                    Ctrl->>EH: next(err)
                    EH-->>C: 400 (mapped PG code) or 500 Internal server error
                else Query succeeds
                    Ctrl-->>C: 200 / 201 / 404 JSON Response
                end
            end
        end
    end
```

### Validation & Error Mapping Details

- **`middleware/validateOrder.js`**:
  - `validateOrderId`: Validates `req.params.id` as a strict positive integer and sets `req.orderId`.
  - `validateCreateOrder`: Verifies `req.body` is a non-array object, validates `customer_id` (positive int) and `amount` (finite number `> 0`), normalizes `status` via `STATUS_ALIASES` (`completed` → `complete`; `cancelled`/`canceled`/`cnacelld` → `canceld`; defaults to `'pending'`), and sets `req.validatedOrder`.
  - `validateUpdateOrderStatus`: Verifies `req.body` is a non-array object and normalizes `req.body.status` into `req.validatedStatus`.
- **`middleware/errorHandler.js`**:
  - `notFoundHandler`: Returns `404 { message: 'Route not found' }`.
  - `errorHandler`:
    - `SyntaxError` (`status === 400` and `'body' in err`) → `400 Invalid JSON payload.`
    - PostgreSQL `err.code` mapping:
      - `22P02` → `400 Invalid input syntax for database query.`
      - `23502` → `400 Missing required database field.`
      - `23503` → `400 Referenced customer_id does not exist.`
      - `23514` → `400 Input value violates database constraints.`
    - Unmapped errors → `console.error(err)` + `500 Internal server error`.

---

## 9. Identified Bugs and Architectural Problems

### Database-Level Issues
1. **Broken `orders.status` default vs. `CHECK` constraint**: `orders.status` has `DEFAULT 'PENDING'` (uppercase), whereas `check_status` only permits lowercase `('pending', 'processing', 'complete', 'canceld')`. Any direct SQL insert omitting `status` fails with `23514`; API calls avoid this only because `validateCreateOrder` injects `'pending'` in JavaScript.
2. **Typo baked into `check_status` (`'canceld'`)**: The constraint requires `'canceld'` and `'complete'` (inconsistent verb forms), forcing `middleware/validateOrder.js` to maintain `STATUS_ALIASES` (including `'cnacelld'`). `varchar(100)` is also overly broad for a 4-state enum.
3. **Missing foreign key & filter indexes**: `orders(customer_id)` and `orders(status)` have no indexes, causing sequential scans on `GET /orders` filters, `INNER JOIN` lookups, and `customers` FK checks.
4. **Case-sensitive email uniqueness**: `customers_email_key` (`UNIQUE (email)`) treats `Alice@example.com` and `alice@example.com` as distinct records.
5. **Nullable `orders.status` & `amount >= 0` mismatch**: `orders.status` allows `NULL` in PostgreSQL, and `amount_check` allows `0.00` while `validateOrder.js` requires `amount > 0`.
6. **No `ON DELETE` policy, `timestamptz`, or `updated_at`**: `fk_customer` uses `NO ACTION` (blocking deletion of customers with orders), timestamps use `timestamp without time zone`, and neither table tracks `updated_at` or soft deletion.
7. **Missing `payments` and line-item schema**: There is no `payments` table to separate payment transactions/refunds from order fulfillment state, and `orders` lacks `currency` and `order_items`.
8. **Database name typo**: `.env` uses `DB_NAME=order_managment`.

### Application-Level Issues
9. **Unmapped PostgreSQL error codes in `errorHandler.js`**:
   - Duplicate `customers.email` throws PG code `23505` (`unique_violation`), returning `500` instead of `409 Conflict`.
   - Exceeding column lengths (`fullname` 100, `email` 150, `phone` 20, `status` 100) throws PG code `22001` (`string_data_right_truncation`), returning `500` instead of `400`.
10. **Asymmetric validation architecture**: `orders` validates via `middleware/validateOrder.js`, whereas `customers` validates inline inside `createCustomer` without email format, phone format, or max-length checks—and `customers` lacks `GET /:id`, `PATCH /:id`, and `DELETE /:id` endpoints.
11. **Minor codebase leftovers**:
    - `GET /` in `server.js` returns `"welecome to main page"` (typo) inline.
    - `JWT_SECRET` in `.env` is dead configuration with no authentication/authorization layer.
    - No `migrations/`, `tests/`, or `pg.Pool` tuning (`max`, `idleTimeoutMillis`, `connectionTimeoutMillis`) exist.

---

## 10. Recommendations for Improving the Architecture

1. **Fix Database Constraints & Schema Integrity**:
   - Update `orders.status` default from `'PENDING'` to `'pending'`, make `status NOT NULL`, and migrate `'canceld'` → `'cancelled'` (and `'complete'` → `'completed'`) via a PostgreSQL `ENUM` or updated `CHECK` constraint, simplifying `validateOrder.js`.
   - Add indexes on `orders(customer_id)`, `orders(status, order_id DESC)`, and a case-insensitive unique index on `LOWER(customers.email)`.
   - Align `amount_check` to `CHECK (amount > 0)`, switch timestamps to `timestamptz`, and add `updated_at` columns.
2. **Complete Error Mapping (`middleware/errorHandler.js`)**:
   - Map `23505` (`unique_violation`) to `409 Conflict` and `22001` (`string_data_right_truncation`) to `400 Bad Request`.
3. **Standardize Validation & Customer Module**:
   - Extract `createCustomer` validation into `middleware/validateCustomer.js` (checking email format, max lengths matching DB `varchar` limits, and phone format) and add `GET /customers/:id`, `PATCH /customers/:id`, and `DELETE /customers/:id` (with explicit policy for customers that have orders).
4. **Introduce Schema Migrations & Payments Modeling**:
   - Adopt a migration tool (e.g., `node-pg-migrate` or SQL migration files) so schema constraints live in version control rather than only in the local DB.
   - When adding payments, create a dedicated `payments` table (`payment_id`, `order_id` FK, `amount`, `currency`, `method`, `status`, `transaction_ref`, `paid_at`) rather than overloading `orders.status`.
5. **Harden Config, Auth & Testing**:
   - Add explicit pool limits/timeouts in `config/db.js`, wire JWT auth middleware if `JWT_SECRET` is intended for protected routes (otherwise remove it from `.env`), and add integration tests against `module.exports = app`.
