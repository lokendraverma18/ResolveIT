# ResolveIT — Full-Stack IT Service Desk & Incident Management Platform

[![ResolveIT CI](https://github.com/lokendraverma18/ResolveIT/actions/workflows/ci.yml/badge.svg)](https://github.com/lokendraverma18/ResolveIT/actions/workflows/ci.yml)

ResolveIT is a full-stack IT service desk and incident management platform built with **Java 21, Spring Boot 4, MySQL, React, TypeScript, and Tailwind CSS**. It supports role-based workflows for employees, support agents, and administrators—complete with stateless JWT security, SLA deadline tracking, audit trails, paginated search/filtering, and live analytics dashboards.

## Screenshots

### Analytics Dashboard
![ResolveIT Dashboard](docs/screenshots/dashboard.png)

### Tickets List, Filters & SLA Indicators
![ResolveIT Tickets Table](docs/screenshots/tickets.png)

### Ticket Detail, Comments & Activity Timeline
![ResolveIT Ticket Detail](docs/screenshots/ticket-detail.png)

## Key Features

- **Stateless JWT Authentication & RBAC:** BCrypt password hashing, Spring Security filter chain with Bearer tokens, role-guarded endpoints (`EMPLOYEE`, `SUPPORT_AGENT`, `ADMIN`), session restoration across refreshes via `AuthContext`, and automatic 401 redirects via Axios interceptors.
- **Strict Ticket Authorization:** Unified server-side authorization (`getAuthorizedTicket`) restricts employees to their own tickets and support agents to their assigned tickets on reads, status updates, comments, and activity logs. Unauthorized access returns `404 Not Found` to avoid ticket ID enumeration.
- **Controlled Workflow Transitions:** Linear state machine enforced server-side and mirrored in the UI (`OPEN` → `IN_PROGRESS` → `RESOLVED` → `CLOSED`).
- **SLA Tracking & Auto-Escalation:** Priority-based SLA deadlines assigned automatically on creation, paired with `@Scheduled` breach detection (`slaBreached` flag and `SLA_BREACHED` audit event).
- **Comments & Audit Timeline:** Threaded comments and chronological activity tracking (`CREATED`, `ASSIGNED`, `STATUS_CHANGED`, `COMMENT_ADDED`, `SLA_BREACHED`) persisted in MySQL.
- **Search, Filtering & Pagination:** Server-side paginated listing (`Page<TicketResponse>`) with keyword search (350ms debounced on the client) and status, priority, and category filters.
- **Dashboard & Analytics:** Live KPI cards, status/priority distributions, resolution rate percentage, category breakdown, and daily ticket creation trend chart powered by parallel API calls.
- **Developer Experience & Tooling:** OpenAPI/Swagger UI with Bearer authentication, SLF4J/Logback logging, JUnit 5 + Mockito unit tests, Docker Compose setup, and GitHub Actions CI.

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Backend** | Java 21, Spring Boot 4.1.2, Spring Web MVC, Spring Data JPA (Hibernate), Spring Security, JWT (`jjwt`), Jakarta Validation, SLF4J/Logback |
| **Database** | MySQL (`resolveit_db`) |
| **Frontend** | React, TypeScript, Vite, Tailwind CSS, React Router, Axios, `lucide-react` |
| **API Docs & Testing** | Springdoc OpenAPI / Swagger UI, JUnit 5, Mockito, Postman |
| **Build & DevOps** | Maven, Docker (multi-stage build), Docker Compose, GitHub Actions |

## Roles & Permissions

| Role | Capabilities |
| --- | --- |
| `EMPLOYEE` | Register account, create tickets, search/filter and view own tickets, comment & view activity on own tickets, view dashboard/analytics scoped to own tickets |
| `SUPPORT_AGENT` | Search/filter and view assigned tickets, update workflow status on assigned tickets, comment & view activity on assigned tickets, view dashboard/analytics scoped to assigned workload |
| `ADMIN` | Full access to all tickets, assign/reassign active support agents, update ticket status, comment & view activity on any ticket, view global dashboard/analytics |

## Ticket Workflow & SLA Policy

- **Status Flow:** `OPEN` → `IN_PROGRESS` → `RESOLVED` → `CLOSED` (reopening closed tickets or skipping steps returns `400 Bad Request`)
- **Categories:** `HARDWARE`, `SOFTWARE`, `NETWORK`, `EMAIL`, `ACCESS`, `OTHER`

| Priority | Default SLA Window |
| --- | --- |
| `CRITICAL` | 4 hours |
| `HIGH` | 24 hours |
| `MEDIUM` | 72 hours |
| `LOW` | 7 days |

## REST API Overview

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/auth/login` | Public | Authenticate user and receive `accessToken`, `tokenType`, `expiresIn` |
| `POST` | `/api/users/register` | Public | Register a new employee account |
| `GET` | `/api/users/me` | Authenticated | Fetch the logged-in user's profile |
| `GET` | `/api/users/agents` | Authenticated | List support agents for ticket assignment |
| `POST` | `/api/tickets` | `EMPLOYEE` | Create a ticket and calculate its SLA deadline |
| `GET` | `/api/tickets` | All roles | Paginated search & filter (`keyword`, `status`, `priority`, `category`, `page`, `size`) |
| `GET` | `/api/tickets/my` | `EMPLOYEE` | List tickets created by the current employee |
| `GET` | `/api/tickets/assigned` | `SUPPORT_AGENT` | List tickets assigned to the current agent |
| `GET` | `/api/tickets/{ticketId}` | Scoped by role | Get ticket details |
| `PATCH` | `/api/tickets/{ticketId}/status` | `SUPPORT_AGENT`, `ADMIN` | Advance ticket status with transition validation |
| `PATCH` | `/api/tickets/{ticketId}/assign` | `ADMIN` | Assign or reassign an active support agent |
| `POST` | `/api/tickets/{ticketId}/comments` | Scoped by role | Add a comment and record `COMMENT_ADDED` activity |
| `GET` | `/api/tickets/{ticketId}/comments` | Scoped by role | List comments chronologically |
| `GET` | `/api/tickets/{ticketId}/activities` | Scoped by role | List ticket audit trail chronologically |
| `GET` | `/api/tickets/dashboard` | All roles | Status and priority KPI counts scoped to the user |
| `GET` | `/api/tickets/analytics` | All roles | Resolution rate, category breakdown, and daily ticket counts |

## Local Setup

### Prerequisites
- Java 21 JDK & Maven
- Node.js 24 LTS & npm
- MySQL (or Docker Desktop for Compose)

### 1. Clone the repository
```bash
git clone [https://github.com/lokendraverma18/ResolveIT.git](https://github.com/lokendraverma18/ResolveIT.git)
cd ResolveIT
```

### 2. Configure & run the backend
1. Create a MySQL database named `resolveit_db`.
2. Copy `backend/src/main/resources/application.properties.example` to `backend/src/main/resources/application.properties` and fill in your local MySQL credentials and JWT secret.
3. Start the Spring Boot server:
   ```bash
   cd backend
   mvn spring-boot:run
   ```
   - Backend API: `http://localhost:8080/api`
   - Swagger UI: `http://localhost:8080/swagger-ui/index.html`

### 3. Configure & run the frontend
```bash
cd frontend
npm install
```
Create `frontend/.env` if you need to override the default API base URL:
```env
VITE_API_URL=http://localhost:8080/api
```
Start the Vite dev server:
```bash
npm run dev
```
- Frontend app: `http://localhost:5173`

### Testing Different Roles (`ADMIN` & `SUPPORT_AGENT`)

Self-registration via `POST /api/users/register` creates `EMPLOYEE` accounts by default. To test all three roles locally:

1. Register two additional accounts through the UI (or Swagger UI) using demo emails such as `admin@resolveit.com` and `agent@resolveit.com`.
2. Promote them in MySQL (confirm the table name matches `@Table` in `backend/src/main/java/com/resolveit/backend/entity/User.java`—typically `users`):
   ```sql
   USE resolveit_db;

   UPDATE users SET role = 'ADMIN' WHERE email = 'admin@resolveit.com';
   UPDATE users SET role = 'SUPPORT_AGENT' WHERE email = 'agent@resolveit.com';
   ```
3. Sign out and sign back in on the frontend so `AuthContext` and your JWT session pick up the updated role.

### Docker Compose
If you prefer running via Docker:
```bash
docker compose up --build
```

## Running Tests & Production Builds

```bash
# Backend unit tests (JUnit 5 + Mockito)
cd backend
mvn -B test -Dtest="*ServiceTest"

# Backend JAR package
mvn -B package -DskipTests

# Frontend TypeScript check & production build
cd frontend
npm run build
```

## Project Structure

```text
ResolveIT/
├── .github/workflows/
│   └── ci.yml                 # Parallel CI pipeline for backend & frontend
├── backend/
│   ├── pom.xml
│   ├── Dockerfile
│   └── src/
│       ├── main/java/com/resolveit/backend/
│       │   ├── config/        # Security, CORS, OpenAPI configuration
│       │   ├── controller/    # REST controllers
│       │   ├── dto/           # Request & response DTOs
│       │   ├── entity/        # JPA entities
│       │   ├── enums/         # UserRole, TicketStatus, TicketPriority, TicketCategory, TicketActivityType
│       │   ├── repository/    # Spring Data JPA repositories
│       │   ├── security/      # JWT filter & UserDetails
│       │   └── service/       # Business logic & SLA workflow
│       └── test/java/com/resolveit/backend/service/
│           ├── TicketServiceTest.java
│           └── UserServiceTest.java
├── frontend/
│   ├── package.json
│   └── src/
│       ├── api/               # Axios instance with JWT & 401 interceptors
│       ├── components/        # AppLayout, ProtectedRoute, CreateTicketModal
│       ├── context/           # AuthContext (global auth state & session persistence)
│       ├── pages/             # LoginPage, RegisterPage, DashboardPage, TicketsPage, TicketDetailPage
│       ├── types/             # TypeScript DTO interfaces mirroring backend contracts
│       └── utils/             # Shared badge styles & formatting helpers
├── docker-compose.yml
└── README.md
```

## Author

**Lokendra Verma** — [GitHub (@lokendraverma18)](https://github.com/lokendraverma18)