# Annapoorna Tiffin Centre

**Lunch ordering and kitchen management \| Brief 3**

![CI/CD](https://github.com/ShreyasNB007/annapoorna-tiffin-centre/actions/workflows/ci-cd.yml/badge.svg?branch=main)

**Live application:** `https://annapoorna-tiffin-centre-1uz2.onrender.com`\
**Repository:** [GitHub](https://github.com/ShreyasNB007/annapoorna-tiffin-centre)\
**Business pitch:** [pitch.pdf](./pitch.pdf)

## Problem

Annapoorna Tiffin Centre prepares approximately 250 lunch boxes daily across two kitchens. Orders arrive through WhatsApp, the 10 AM deadline is inconsistently enforced, and the manager manually counts orders and calls each kitchen. The brief estimates a counting error on one in 20 days, with around 15 boxes short or wasted on an affected day.

## Solution

A responsive web application captures office orders, enforces the 10:00 AM IST cutoff on the server and automatically calculates vegetarian and non-vegetarian kitchen totals. A separate demo mode allows evaluation at any time of day.

## Features

-   Office ordering portal with automatic kitchen assignment and quantity validation.
-   Server-side cutoff: orders before 10:00 AM IST are accepted; orders at or after 10:00 AM are rejected and recorded.
-   Kitchen dashboard with accepted-only totals and automatic refresh.
-   Daily order history with search and status filters.
-   Live cutoff countdown synchronized with server time.
-   Demo mode with simulated order times and sample data reset, separate from live orders.
-   Automated tests and CI/CD through GitHub Actions.

## Technology stack

  ------------------------------------------------------------------------------------------------
  Layer                               Technology
  ----------------------------------- ------------------------------------------------------------
  Frontend                            React, TypeScript, Vite, Tailwind CSS, Axios, React Router

  Backend                             Node.js, Express 5, TypeScript, Zod

  Database                            MySQL (Aiven), mysql2, TLS

  Testing                             Vitest, Supertest

  Deployment                          GitHub Actions, Render
  ------------------------------------------------------------------------------------------------

## Architecture

``` mermaid
flowchart TD
    U[Office users / Kitchen manager] --> R[React frontend]
    R -->|REST API / HTTPS| E[Express backend]
    E --> V[Validation and IST cutoff]
    V --> M[(Aiven MySQL)]
    E -->|Accepted-only SQL aggregation| M
    G[GitHub push] --> C[GitHub Actions: tests and builds]
    C -->|Success on main| D[Render deploy hook]
    D --> H[Render: build, test and host]
    H --> R
    H --> E
```

The production frontend and API share one Render web service. Express serves the compiled React assets and handles API requests. MySQL stores kitchens, offices and orders, including status and demo/live flags. Order timestamps are stored in UTC; business dates and cutoff decisions use IST.

## Local setup

Prerequisites: Node.js 22, npm, Git, and a MySQL database (local or Aiven).

``` bash
git clone https://github.com/ShreyasNB007/annapoorna-tiffin-centre.git
cd annapoorna-tiffin-centre
cd backend
npm ci
```

Copy `backend/.env.example` to `backend/.env` and configure:

``` dotenv
PORT=5000
DB_HOST=your-mysql-host
DB_PORT=3306
DB_USER=your-user
DB_PASSWORD=your-password
DB_NAME=annapoorna_db
DB_SSL=true
DB_CA_PATH=./ca.pem
APP_TIMEZONE=Asia/Kolkata
ORDER_CUTOFF=10:00
```

For Aiven, use the actual assigned port and download the CA certificate to `backend/ca.pem`. For a local non-TLS development database only, set `DB_SSL=false`. Create the named database first. The current cutoff and timezone are defined in the backend time utility.

From `backend`, initialize the schema and sample records (use a development database):

``` bash
npx tsx src/utils/initDatabase.ts
npm run dev
```

In a second terminal, from the project root:

``` bash
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173. Vite proxies `/api` requests to port 5000.

### Production build locally

From the project root:

``` bash
cd frontend
npm ci
npm run build
cd ../backend
npm ci
npm test
npm run build
npm start
```

Open http://localhost:5000. Express serves both the frontend and API.

## Demo walkthrough

1.  Open the live application and select Demo mode.
2.  Click Reset Demo to restore today's four sample orders.
3.  Check the kitchen totals: 60 boxes in Kitchen 1 and 45 in Kitchen 2.
4.  Submit an order at simulated 09:59 IST; verify the accepted totals increase.
5.  Submit another order at 10:00 or 10:04 IST; verify rejection and unchanged accepted totals.
6.  Check order history and switch to Live mode to verify separation.
7.  Reset Demo when finished. Demo data is shared among visitors.

  Sample office                 Time (IST)     Veg   Non-veg Result
  ----------------------------- ------------ ----- --------- -----------
  Hebbal Software Office        09:12           40        20 Accepted
  Saraswathipuram Bank Branch   09:58           15         0 Accepted
  Law College Office            10:04            0        10 Rejected
  Hospital Admin                08:40           30         0 Accepted
  Accepted total                                85        20 105 boxes

## REST API

  Method   Endpoint                 Purpose
  -------- ------------------------ ------------------------------------
  GET      `/api/health`            API health
  GET      `/api/health/database`   Database connectivity
  GET      `/api/offices`           Registered offices
  POST     `/api/orders`            Place live order using server time
  GET      `/api/orders/today`      Today's order history
  GET      `/api/kitchens/totals`   Accepted kitchen totals
  GET      `/api/dashboard/stats`   Daily statistics
  GET      `/api/system/status`     Server time and cutoff status
  POST     `/api/demo/orders`       Place simulated order
  POST     `/api/demo/reset`        Reset today's demo records

Append `?demo=true` to history, totals and statistics endpoints for demo data. Live order body example:

``` json
{"officeId": 1, "vegQuantity": 10, "nonVegQuantity": 5}
```

For demo orders add `"simulatedTime": "09:59"`. Accepted orders return HTTP 201; late orders return 409; invalid inputs return 400; unknown offices return 404.

## Automated testing

``` bash
cd backend
npm test
```

The planned suite contains 53 tests: 10 cutoff, 14 validation, 9 kitchen service and 20 REST API/demo isolation tests. Database calls are mocked, so tests do not require production credentials. Kitchen tests check SQL construction, filters and numeric result handling; they do not independently execute SQL against MySQL. The live demo provides an additional manual aggregation check. See the Actions badge and workflow logs for actual test results.

## CI/CD and hosting

Workflow: `.github/workflows/ci-cd.yml`.

Every push runs backend tests and builds both applications. Pull requests targeting main also run checks. Only successful main-branch runs (excluding pull requests) trigger the Render deploy hook. The hook is stored in GitHub Actions secrets as `RENDER_DEPLOY_HOOK`. Render Auto-Deploy is disabled to avoid bypassing CI. Render also runs tests during its build. A hook success confirms a deployment request; verify the Live status in Render separately. The hook targets the linked branch, not an immutable tested commit.

Render configuration (repository root):

-   Runtime: Node.js 22
-   Build: `cd backend && npm ci --include=dev && npm test && npm run build && cd ../frontend && npm ci --include=dev && npm run build`
-   Start: `cd backend && npm start`
-   Health check: `/api/health/database`
-   Environment: `NODE_ENV=production`, database variables above, and `DB_CA_CERT` containing the full Aiven CA certificate. Render supplies `PORT`.

Never commit real `.env` files, passwords or deploy hook URLs.

## Business value

Assuming 26 operating days per month, one affected day in 20, 15 wasted boxes per affected day and INR 80 per wasted box:

-   Estimated avoidable waste cost: 26 / 20 × 15 × 80 = INR 1,560/month.
-   Annual potential: INR 18,720 before hosting costs.

This is an illustrative upper-bound scenario assuming all affected boxes are wasted and the system eliminates those errors. Actual savings depend on the mix of shortages and waste, operating days and adoption. Reduced manual counting and fewer kitchen coordination calls are additional potential benefits, not measured results.

## Scope and limitations

This is an assignment prototype using fictional office data. Authentication, office-level authorization, duplicate-order prevention and rate limiting are not implemented. Demo state is shared but isolated from live records. The 250-box validation limit is per order, not an enforced daily production capacity. Free hosting may cold-start and the Aiven trial must remain active for evaluation. Production use requires access controls and further integration testing.

## Repository structure

``` text
.github/workflows/ci-cd.yml
backend/src/
backend/tests/
frontend/src/
database/schema.sql
database/seed.sql
README.md
pitch.pdf
```
