# TeamPulse

Internal corporate wellness and team engagement platform. Built with 7 Node.js + TypeScript microservices, an EventBridge + Lambda event processor, a SvelteKit (Svelte 5 Runes + Tailwind CSS v4) frontend, and deployed on AWS (`ap-southeast-2`).

---

## 1. Architecture Overview

### System Design

| Layer | Technology | Role |
|---|---|---|
| **Frontend** | SvelteKit (`adapter-static`), Svelte 5 Runes, Tailwind CSS v4 | Role-based SPA (`employee`, `manager`, `admin`) hosted on private S3 behind CloudFront HTTPS |
| **API Routing** | CloudFront (`/api/*` strip function) → Application Load Balancer | Single HTTPS origin; path-based routing to 7 backend microservices |
| **Microservices** | Node.js 20, TypeScript, Express, Zod, Pino, JWT | 7 decoupled services running on Amazon ECS Fargate (autoscale `1 → 2` at 70% CPU) |
| **Async Events** | Amazon EventBridge (`teampulse-bus`) + AWS Lambda (`activity-processor`) | Fan-out from `ActivityCompleted` events to analytics roll-ups, challenge scores, badges, and milestone notifications |
| **Data Stores** | Amazon RDS PostgreSQL 16 (5 DBs) + Amazon DynamoDB (2 tables) | Database-per-service isolation for transactional data; DynamoDB for high-throughput analytics roll-ups |
| **Security & Ops** | VPC (Public / App / Data subnets), SGs, Data NACL, Secrets Manager, Least-Privilege IAM, CloudWatch | Zero hardcoded secrets, private RDS, strict privacy boundaries |

### Microservice Catalog

| Service | Port | Data Store | Responsibility |
|---|---|---|---|
| **Identity** | `4001` | `identity_db` (Postgres) | Registration, login, JWT issuance (8h), teams, admin role management |
| **Habit** | `4002` | `habit_db` (Postgres) | Personal (`private`) and `team`-shared wellness goals |
| **Challenge** | `4003` | `challenge_db` (Postgres) | Company/team challenges, participation, leaderboards, badges |
| **Event Tracking** | `4004` | `event_db` (Postgres) | Activity completions, streak calculation, EventBridge publishing + 30s retry job |
| **Insight** | `4005` | DynamoDB (`analytics_aggregates`) | Personal, team-aggregated, and org-aggregated analytics |
| **Notification** | `4006` | `notification_db` (Postgres) | In-app notifications and per-category delivery preferences |
| **Recommendation** | `4007` | Stateless (reads `event-tracking` & `habit` via caller JWT) | Best time-of-day windows, weekday consistency analysis, and personalized action suggestions |
| **Activity Processor** | Lambda | Stateless (`nodejs20.x`) | Consumes `ActivityCompleted` from EventBridge and updates Insight, Challenge, and Notification |

### Microservice Interactions

```mermaid
flowchart LR
    UI["SvelteKit Frontend\n(S3 + CloudFront HTTPS)"]

    UI -->|/api/auth, /users, /teams| ID["Identity :4001"]
    UI -->|/api/habits| HAB["Habit :4002"]
    UI -->|/api/challenges, /badges| CHAL["Challenge :4003"]
    UI -->|/api/events, /streaks| EVT["Event Tracking :4004"]
    UI -->|/api/insights| INS["Insight :4005"]
    UI -->|/api/notifications| NOTIF["Notification :4006"]
    UI -->|/api/recommendations| REC["Recommendation :4007"]

    REC -.->|Caller JWT: /events, /streaks| EVT
    REC -.->|Caller JWT: /habits| HAB

    EVT -->|ActivityCompleted| EB["EventBridge\n(teampulse-bus)"]
    EB --> LAM["Lambda\n(activity-processor)"]

    LAM -->|x-internal-api-key| INS
    LAM -->|x-internal-api-key| CHAL
    LAM -->|x-internal-api-key| NOTIF

    ID & HAB & CHAL & EVT & NOTIF --> RDS[("RDS Postgres 16\n(5 isolated DBs)")]
    INS --> DDB[("DynamoDB\n(analytics_aggregates)")]
```

### Network Architecture Diagram

![TeamPulse AWS Network Architecture](docs/network-architecture.png)

### Privacy & Security Boundaries

- **JWT Auth:** Single 8h JWT (`{ sub, role, teamId, name }`) verified locally by every service using a shared secret from AWS Secrets Manager.
- **Personal Data Isolation:** Private habits, individual events, streaks, notifications, and recommendations are strictly scoped to the authenticated user. Managers and admins receive `404` on other users' private records.
- **Aggregated Manager Views:** `/insights/team` strips DynamoDB StringSets of user IDs into integer counts (`activeMemberCount`, `activeTeamCount`) — managers only see team trends, never per-employee breakdowns.
- **Internal Service Auth:** `/internal/*` endpoints require `x-internal-api-key` (enforced at both ALB listener rules and service middleware).
- **Network Isolation:** RDS lives in private Data Subnets protected by `rds-sg` (port `5432` from `ecs-sg` only) and a Data NACL. S3 has Block Public Access enabled and is reachable only via CloudFront OAC.

---

## 2. Local Setup Guide (Docker Compose)

### Prerequisites

- **Docker Desktop** (running)
- **Node.js 20+** and **npm**
- **PowerShell** (Windows) or **Bash** (macOS/Linux)

### Step 1: Start Local Infrastructure (Postgres + LocalStack)

From the repository root (`f:\BNB`):

```bash
cp .env.example .env
docker compose up -d
```

Verify both containers are healthy:

```bash
docker compose ps
```

This starts:
- **PostgreSQL 16** on `localhost:5432` (`teampulse` / `changeme`) and auto-creates `identity_db`, `habit_db`, `challenge_db`, `event_db`, and `notification_db` via [init.sql](infra/postgres/init.sql).
- **LocalStack** on `localhost:4566` (`ap-south-1`) and auto-provisions EventBridge bus `teampulse-bus`, DynamoDB tables `analytics_aggregates` & `leaderboards`, and secret `teampulse/jwt-secret` via [init-aws.sh](infra/localstack/init-aws.sh).

### Step 2: Configure Environment Files

Each microservice includes a `.env.example` pre-configured for local Docker Compose. Copy it to `.env` if not already present:

```powershell
foreach ($svc in "identity","habit","challenge","event-tracking","insight","notification","recommendation") {
  if (!(Test-Path "services\$svc\.env")) {
    Copy-Item "services\$svc\.env.example" "services\$svc\.env"
  }
}
```

### Step 3: Install Dependencies

Install packages for all 7 microservices and the frontend:

```powershell
foreach ($svc in "identity","habit","challenge","event-tracking","insight","notification","recommendation") {
  npm --prefix "services\$svc" install
}
npm --prefix frontend install
```

### Step 4: Run Database Migrations & Seeds

```powershell
foreach ($svc in "identity","habit","challenge","event-tracking","notification") {
  npm --prefix "services\$svc" run migrate
}
npm --prefix services\identity run seed
npm --prefix services\challenge run seed
```

### Step 5: Launch All Services + Frontend

**Windows (opens 8 titled PowerShell terminals):**

```powershell
.\start-all.ps1
```

**Or run any service manually:**

```bash
cd services/<service>   # identity | habit | challenge | event-tracking | insight | notification | recommendation
npm run dev
```

```bash
cd frontend
npm run dev
```

### Step 6: Open the App & Demo Credentials

- **Frontend:** `http://localhost:5173`
- **Swagger Docs (per service):** `http://localhost:4001/docs` through `http://localhost:4007/docs`

Seeded demo accounts (password: `Password123!`, team: `Default Team`):
- `admin@teampulse.dev` (`admin`)
- `manager@teampulse.dev` (`manager`)
- `employee@teampulse.dev` (`employee`)

### Troubleshooting (Local)

- **Windows CRLF in LocalStack init script:** If DynamoDB tables are missing on LocalStack, ensure `infra/localstack/init-aws.sh` uses LF line endings and restart LocalStack (`docker compose restart localstack`).
- **Analytics empty locally:** Local `event-tracking` publishes to LocalStack EventBridge; in AWS, `lambdas/activity-processor` consumes those events and calls `/internal/insights/ingest`.

---

## 3. Repository Layout

```text
docker-compose.yml              Local Postgres 16 + LocalStack
start-all.ps1                   Launches all 7 backend services + SvelteKit frontend
docs/
  network-architecture.png      AWS network architecture diagram
infra/
  postgres/init.sql             Creates 5 Postgres databases
  localstack/init-aws.sh        Local EventBridge, DynamoDB, Secrets Manager setup
  aws/ids.json                  Deployed AWS resource IDs (ap-southeast-2)
  aws/iam/                      Least-privilege IAM policy documents
services/
  identity/                     Port 4001 (Postgres)
  habit/                        Port 4002 (Postgres)
  challenge/                    Port 4003 (Postgres)
  event-tracking/               Port 4004 (Postgres + EventBridge)
  insight/                      Port 4005 (DynamoDB)
  notification/                 Port 4006 (Postgres)
  recommendation/               Port 4007 (Stateless)
lambdas/
  activity-processor/           Node 20 EventBridge consumer (zero dependencies)
frontend/                       SvelteKit + Svelte 5 Runes + Tailwind CSS v4
```

---

## 4. Service API Reference

### Identity Service (`4001`)

Tables: `teams`, `users`.

| Method | Path | Access |
|---|---|---|
| POST | `/auth/register` | Public (creates `employee`) |
| POST | `/auth/login` | Public (returns 8h JWT) |
| GET | `/users/me` | Authenticated |
| GET | `/users` | Admin |
| PATCH | `/users/:id/role` | Admin |
| POST, GET | `/teams` | Admin |
| GET | `/health` | Public |

### Habit Service (`4002`)

Table: `habits` (`private` or `team` visibility; soft delete via archive).

| Method | Path | Access |
|---|---|---|
| POST | `/habits` | Authenticated |
| GET | `/habits` | Own + team-shared habits (`category`, `visibility`, `archived`) |
| GET | `/habits/:id` | Owner, or team members if `visibility = team` (`404` otherwise) |
| PATCH | `/habits/:id` | Owner only |
| DELETE | `/habits/:id` | Owner only (archives) |
| GET | `/health` | Public |

### Challenge Service (`4003`)

Tables: `challenges`, `participants`, `badges`, `user_badges`. Seeded badges: `STREAK_7`, `STREAK_30`, `TOTAL_10K`, `CHALLENGE_FINISHER`.

| Method | Path | Access |
|---|---|---|
| POST | `/challenges` | Manager (`team`), Admin (`company` or `team`) |
| GET | `/challenges` | Authenticated (`status`, `activityType`, `from`, `to`) |
| GET | `/challenges/:id` | Authenticated (if visible) |
| PATCH | `/challenges/:id` | Creator or Admin |
| POST / DELETE | `/challenges/:id/join` | Authenticated (join / leave) |
| GET | `/challenges/:id/leaderboard` | Authenticated (rank, display name, score) |
| GET | `/badges`, `/users/me/badges` | Authenticated |
| POST | `/internal/challenges/:id/scores` | `x-internal-api-key` |
| POST | `/internal/badges/award` | `x-internal-api-key` |
| GET | `/health` | Public |

### Event Tracking Service (`4004`)

Tables: `activity_events`, `streaks`. Publishes `ActivityCompleted` to EventBridge (`teampulse-bus`) with a 30s background retry job.

| Method | Path | Access |
|---|---|---|
| POST | `/events` | Authenticated (max 7-day backdate, idempotent via `clientEventId`) |
| GET | `/events` | Own events only (`habitId`, `activityType`, `from`, `to`, `limit`) |
| DELETE | `/events/:id` | Owner only (recomputes streak) |
| GET | `/streaks`, `/streaks/:habitId` | Own streaks only |
| GET | `/health` | Public |

### Insight Service (`4005`)

Table: DynamoDB `analytics_aggregates`. No Postgres.

| Method | Path | Access |
|---|---|---|
| GET | `/insights/me` | Authenticated (`from`, `to`, `activityType`) |
| GET | `/insights/team` | Manager (own team) or Admin (`teamId`). Aggregated only. |
| GET | `/insights/org` | Admin only. Org-wide aggregated trends. |
| POST | `/internal/insights/ingest` | `x-internal-api-key` |
| GET | `/health` | Public (verifies DynamoDB `DescribeTable`) |

### Notification Service (`4006`)

Tables: `notifications`, `notification_preferences`. Types: `reminder`, `milestone`, `challenge_update`, `badge_awarded`.

| Method | Path | Access |
|---|---|---|
| GET | `/notifications` | Own notifications (`unreadOnly`, `type`, `limit`) |
| PATCH | `/notifications/:id/read` | Owner only |
| POST | `/notifications/read-all` | Authenticated |
| GET / PATCH | `/notifications/preferences` | Authenticated |
| POST | `/internal/notifications` | `x-internal-api-key` (respects user preferences) |
| GET | `/health` | Public |

### Recommendation Service (`4007`)

Stateless. Calls `event-tracking` (`/events`, `/streaks`) and `habit` (`/habits`) forwarding the caller's JWT.

| Method | Path | Access |
|---|---|---|
| GET | `/recommendations/me` | Authenticated (`?tzOffset=<minutes>`). Returns peak 2h window, time-of-day split, strongest/weakest weekday, 14-day consistency, per-activity best timings, and prioritized action suggestions (falls back to evidence-based baseline when `< 3` events). |
| GET | `/health` | Public |

---

## 5. AWS Deployment (`ap-southeast-2`)

- **Live URL (HTTPS):** `https://d1y2t4ejnjn40o.cloudfront.net`
- **Frontend:** Private S3 bucket (`teampulse-web-512536470722`) with Block Public Access + CloudFront OAC + SPA `403/404 → /index.html`.
- **API:** CloudFront `/api/*` behavior with `teampulse-strip-api` viewer-request function → public ALB → 7 ECS Fargate services (`0.25 vCPU / 512 MB`, desired `1`, CPU target tracking autoscale `1 → 2` at 70%).
- **Event Pipeline:** `teampulse-bus` → rule `teampulse-activity-completed` → Lambda `teampulse-activity-processor` → HTTPS `/api/internal/*` with `x-internal-api-key` from Secrets Manager.
- **Observability:** CloudWatch log groups (7-day retention), 5 Free-Tier alarms (ALB 5xx, p95 latency, 4xx spike, Lambda errors, unhealthy targets), and dashboard `TeamPulse-Overview`.

## Known Gaps

- No endpoint yet to assign an existing user to a team (new registrations default to `teamId: null` unless passed at register).
- ECS tasks currently run in public subnets (restricted by `ecs-sg`) to avoid NAT Gateway hourly costs; private app subnets (`10.0.11.0/24`, `10.0.12.0/24`) are pre-provisioned for NAT migration.
- `TOTAL_10K` and `CHALLENGE_FINISHER` badge awards are not yet triggered by the Lambda (`STREAK_7` and `STREAK_30` are wired).
- Automated test suites in `tests/` are not yet populated.
