# WebWork Co - Project Assignment Engine (Hiring Evaluation)

A production-ready NestJS and PostgreSQL backend built to handle automated project routing, multi-agent bidding/queue notification, round-robin auto-assignment fallback, and activity logging.

## 🚀 Key Features
- **Event-Driven Architecture**: Decoupled flows using NestJS `EventEmitter2` for payment triggers, queuing, notifications, and logging.
- **Automated Queue & Round Robin Engine**: Releasing projects to eligible agents and automatically falling back to sequential assignment after a timeout.
- **RBAC (Role-Based Access Control)**: Custom decorators and guards managing access for `ADMIN`, `CLIENT`, and `AGENT` roles.
- **Database Schema**: Optimally modeled and indexed schema using **Prisma ORM** with support for User profiles, Project Assets, Notifications, and Audit Logs.
- **Interactive Swagger Documentation**: Built-in endpoints discovery at `/api`.
- **Postman Collection**: Pre-configured JSON collection with automated environment variables for token storage.

---

## 📊 ER Diagram

```mermaid
erDiagram
    User ||--o| Client : "has profile"
    User ||--o| Agent : "has profile"
    User ||--o{ AuditLog : "creates"
    Client ||--o{ Project : "submits"
    Agent ||--o{ Project : "owns"
    Agent ||--o{ Notification : "receives"
    Project ||--o{ ProjectAsset : "has assets"
    Project ||--o{ Notification : "triggers"
    Project ||--o{ AuditLog : "logs"

    User {
        string id PK
        string email UK
        string password
        string name
        Role role
        datetime createdAt
        datetime updatedAt
    }

    Client {
        string id PK
        string userId FK "One-to-One"
        string company
    }

    Agent {
        string id PK
        string userId FK "One-to-One"
        boolean isAvailable
        datetime createdAt
        datetime updatedAt
    }

    Project {
        string id PK
        string title
        string description
        float price
        ProjectStatus status
        string clientId FK
        string agentId FK
        datetime createdAt
        datetime updatedAt
    }

    ProjectAsset {
        string id PK
        string projectId FK
        string url
        string name
        datetime createdAt
    }

    Notification {
        string id PK
        string projectId FK
        string agentId FK
        string message
        NotificationStatus status
        datetime createdAt
    }

    AuditLog {
        string id PK
        string action
        string details
        string userId FK
        string projectId FK
        datetime createdAt
    }

    RoundRobinState {
        int id PK
        string lastAgentId
        datetime updatedAt
    }
```

---

## 🛠️ Tech Stack & Requirements
- **Runtime**: Node.js (v18+)
- **Framework**: NestJS (v11+)
- **Database**: PostgreSQL (v14+)
- **ORM**: Prisma (v7+) with pg driver adapters
- **Auth**: Passport, Passport-JWT, Bcrypt

---

## ⚙️ Local Setup Instructions

### 1. Database Connection
You can either use the configured local PostgreSQL server (Homebrew/native) or start it via Docker Compose.

**Via Docker Compose:**
```bash
docker-compose up -d
```

**Via Local System (Homebrew MacOS):**
```bash
brew services start postgresql@14
createdb webwork_db
```

### 2. Environment Setup
Check the connection URL inside `.env` (already configured to run on your local machine):
```env
DATABASE_URL="postgresql://csharptek@localhost:5432/webwork_db?schema=public"
JWT_SECRET="webwork_co_super_secret_jwt_key_senior_dev_evaluation"
JWT_EXPIRES_IN="24h"
PORT=3000
ASSIGNMENT_TIMEOUT_MS=30000
```

### 3. Run Migrations & Seeding
Prepare the database tables and populate it with test users:
```bash
# Run migrations
npx prisma migrate dev --name init

# Generate Prisma client types
npx prisma generate

# Seed the database
npx prisma db seed
```

### 4. Seeded Test Accounts
Use these preloaded credentials to sign in and test roles:

| Role | Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@webwork.com` | `admin123` | Can reassign projects and view stats. |
| **Client 1** | `client1@webwork.com` | `client123` | Can create projects. |
| **Client 2** | `client2@webwork.com` | `client123` | Can create projects. |
| **Agent 1** | `agent1@webwork.com` | `agent123` | Available for assignment. |
| **Agent 2** | `agent2@webwork.com` | `agent123` | Available for assignment. |
| **Agent 3** | `agent3@webwork.com` | `agent123` | Available for assignment. |

---

## 🏃 Running the Application

```bash
# Development mode
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

Once running:
- **Swagger Documentation**: [http://localhost:3000/api](http://localhost:3000/api)
- **API Port**: `3000`

---

## 🧪 Running Tests

We have written comprehensive unit tests covering the auto-assignment timeouts and Round-Robin sequence:
```bash
npm run test
```

---

## 📇 Postman Collections
Import the pre-configured [postman_collection.json](file:///Users/csharptek/Desktop/backend/postman_collection.json) directly into Postman.
- The collection contains pre-written **Tests scripts** that extract the `access_token` from login responses and save it dynamically to the collection variable `jwt_token`.
- You can execute requests in sequence without copy-pasting tokens!
