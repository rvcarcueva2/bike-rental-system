# Bike Rental Management System

A web application for running a bike rental shop: staff record bikes, rentals and payments in one place, and the system computes every charge.

## Overview

Small rental shops often track bikes in a paper logbook or spreadsheet and work out charges by hand. That leads to bikes being promised twice, inconsistent late fees and lost partial payments. This system replaces the logbook. It follows each rental from release to return and completion. It prices rentals from the bike's hourly rate and the shop's fee rules. It won't close a rental until it is fully paid.

The repository has two apps:

| Folder | What it is |
|---|---|
| [`bike-rental/`](bike-rental) | Spring Boot REST API (Java 21) with a MariaDB database |
| [`frontend/`](frontend) | React web interface (Vite) for shop staff |

## Features

- **Bikes:** add and update bikes with a category, brand, model and hourly rate. Set a bike to Available or Maintenance. Delete a bike that is Available and has never been rented; for any other bike, the drawer shows an error notification instead. Search and filter by status and category.
- **Rentals:** rent out an available bike. The total is the hourly rate × hours, and any part of an hour counts as a full hour. Extend the expected return; if the rental is already paid, the extra hours become an extension fee.
- **Overdue handling:** a scheduled job marks late rentals Overdue every minute. On return, the overdue fee is charged for every full interval late. The default is ₱50 for every 30 minutes, and it can be changed in Settings.
- **Payments:** record full or partial payments by Cash, Bank Transfer or GCash. Extension and overdue fees are settled separately, each with its own method. Each payment's status is Paid, Partial or Unpaid.
- **Process Return and Complete:** record the actual return, add any overdue fee, then complete the rental once nothing is left to pay. Completing a rental makes its bike available again.
- **Dashboard:** counts of available bikes, rented bikes and overdue rentals, total revenue, and a table of overdue rentals.
- **Settings:** the overdue fee amount and interval, with a preview of what late returns will cost.
- **Sign-in:**
  - Login page with BCrypt-hashed passwords and a "Keep me signed in" option.
  - Change password and sign out.
  - Every API call requires credentials.
- **Feedback:** each save shows one notification that moves from loading to success or error. Validation errors appear next to the fields they belong to.

## Architecture

```mermaid
flowchart LR
    user(["Shop staff"])

    subgraph browser["Browser"]
        ui["React app<br/>pages, drawers, forms"]
    end

    subgraph api["Spring Boot API :8080"]
        sec["Spring Security<br/>HTTP Basic, BCrypt"]
        ctrl["Controllers<br/>/api/bikes, rentals, payments,<br/>categories, settings, auth"]
        svc["Services<br/>pricing, fees, status rules"]
        job["OverdueRentalJob<br/>every minute"]
        repo["Spring Data JPA<br/>repositories"]
    end

    db[("MariaDB<br/>bike_rental")]
    flyway["Flyway migrations<br/>V1 to V5"]

    user --> ui
    ui -- "/api requests with credentials<br/>(Vite proxy in development)" --> sec
    sec --> ctrl --> svc --> repo --> db
    job --> svc
    flyway -. "creates and updates tables<br/>on startup" .-> db
```

A request goes from the React page to `/api/...`. In development, the Vite dev server proxies it to the backend, so the browser only talks to one origin. Spring Security checks the username and password on every request. The controller validates the input, and the service applies the business rules and saves through JPA. Errors come back as [Problem Details](https://www.rfc-editor.org/rfc/rfc9457) JSON, which the frontend shows on the form.

### Rental lifecycle

```mermaid
stateDiagram-v2
    [*] --> Pending: New rental<br/>(bike becomes Rented)
    Pending --> Active: Payment recorded
    Active --> Overdue: Past expected return<br/>(scheduled job)
    Active --> Returned: Process Return
    Overdue --> Returned: Process Return<br/>(overdue fee added)
    Returned --> Completed: Fully paid<br/>(bike becomes Available)
    Completed --> [*]
```

### Data model

```mermaid
erDiagram
    CATEGORIES ||--o{ BIKES : groups
    BIKES ||--o{ RENTALS : "rented in"
    RENTALS ||--o| PAYMENTS : "paid by"

    CATEGORIES {
        int id PK
        string name
        string description
    }
    BIKES {
        int id PK
        int category_id FK
        string name
        string brand
        string model
        decimal hourly_rate
        enum status "AVAILABLE, RENTED, MAINTENANCE"
    }
    RENTALS {
        int id PK
        int bike_id FK
        string customer_name
        datetime rental_date
        datetime expected_return_date
        datetime actual_return_date
        decimal total_amount
        enum status "PENDING, ACTIVE, OVERDUE, RETURNED, COMPLETED"
    }
    PAYMENTS {
        int id PK
        int rental_id FK
        decimal base_amount
        decimal extension_fee
        decimal overdue_fee
        decimal total_amount
        decimal amount_paid
        enum payment_method "Cash, Bank Transfer, GCash"
        enum payment_status "PAID, PARTIAL, UNPAID"
    }
    SETTINGS {
        int id PK
        decimal overdue_fee_amount
        int overdue_fee_interval_minutes
    }
    USERS {
        int id PK
        string username
        string password_hash
        string full_name
        string email
    }
```

The diagram shows the main columns only; the migrations in [`bike-rental/src/main/resources/db/migration`](bike-rental/src/main/resources/db/migration) have the full schema.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8, Tailwind CSS 4, React Router 7, Lucide icons, Sonner notifications |
| Backend | Spring Boot 4.2 (Spring MVC, Validation, Security), Java 21 |
| Data | Spring Data JPA, Hibernate 7, Flyway 12, MariaDB 10.4 (XAMPP) |

## Getting started

### Prerequisites

- JDK 21
- Node.js 20.19 or later (required by Vite 8)
- MariaDB or MySQL running on `localhost:3306` (for example, XAMPP)

### 1. Create the database

```sql
CREATE DATABASE bike_rental CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

The backend connects as `root` with no password by default. Change `spring.datasource.*` in [`application.properties`](bike-rental/src/main/resources/application.properties) if your setup differs. On first start, Flyway creates the tables and loads sample categories, bikes, rentals and payments.

### 2. Start the backend

```powershell
cd bike-rental
.\mvnw.cmd spring-boot:run
```

The API runs on http://localhost:8080.

The first start creates a staff account called `attendant` if the `users` table is empty. To choose its password, set `BIKE_RENTAL_ADMIN_PASSWORD` before that first start. Otherwise the account gets the default password in `application.properties`; change it afterwards from the profile menu.

### 3. Start the frontend

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 and sign in. The dev server forwards `/api` to `http://localhost:8080`. To use a backend on another address, set `API_TARGET` (for example, `API_TARGET=http://localhost:8099`).

## API

All endpoints are under `/api` and require HTTP Basic credentials.

| Resource | Endpoints |
|---|---|
| Bikes | `GET /bikes`, `GET /bikes/{id}`, `POST /bikes`, `PUT /bikes/{id}`, `DELETE /bikes/{id}` |
| Categories | `GET /categories`, `GET /categories/{id}`, `POST /categories`, `PUT /categories/{id}`, `DELETE /categories/{id}` |
| Rentals | `GET /rentals`, `GET /rentals/{id}`, `POST /rentals`, `PUT /rentals/{id}`, `DELETE /rentals/{id}` |
| Payments | `GET /payments`, `GET /payments/{id}`, `POST /payments`, `PUT /payments/{id}`, `POST /payments/{id}/settle-extension`, `POST /payments/{id}/settle-overdue`, `DELETE /payments/{id}` |
| Settings | `GET /settings`, `PUT /settings` |
| Account | `GET /auth/me`, `PUT /auth/password` |

Deleting a record that can't be deleted returns `409 Conflict`, for example a bike that isn't Available or has rentals, a category with bikes, or a rental with a payment. In the web interface, an Available bike with no rentals can be deleted from its Update Bike drawer, after a confirmation. Other records are retired instead of deleted: bikes with rentals go to Maintenance, and rentals end as Completed.

## Project structure

```
bike-rental/src/main/java/com/reycel/bikerental/
  config/       security, CORS, first-user seeder
  controller/   REST endpoints
  dto/          request and response records
  entity/       JPA entities and enums
  exception/    API errors as Problem Details
  repository/   Spring Data repositories
  service/      business rules and the overdue job
  util/         record codes and overdue fee math
frontend/src/
  pages/        Dashboard, Bikes, Rentals, Payments, Settings, Login
  components/   drawers, dropdowns, sidebar, UI pieces
  context/      sign-in state
  utils/        API client, auth storage, formatting
```

## Limitations

- One role: every account has the same access, and staff accounts can't be added from the app.
- Charges are hourly; a bike's daily rate is stored but not used for pricing.
- Payments are recorded by staff; there is no payment gateway.
- Built for desktop browsers and local use. A production deployment would need HTTPS.
