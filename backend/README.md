# GTMS – Backend

REST API for **GTMS (Gaming Terminal Management System)**, a multi-tenant application for companies that operate gaming terminals. Each organization manages its own locations, terminals, technicians and incidents, and one company never sees another company's data.

Built with **NestJS**, **TypeORM** and **PostgreSQL**.

---

## Features

- **Authentication**: sign-up with a role (Admin or Technician), sign-in with JWT, protected endpoints.
- **Organizations (multi-tenancy)**: an Admin creates their company (name and NIP) after signing up. Every request is scoped to the user's organization, taken from the token and never from the request body.
- **Role-based access control**: `@Roles()` decorator with a roles guard, and an organization admin guard for actions that change the organization.
- **Validation**: request bodies validated with `class-validator` (e.g. NIP must have exactly 10 digits, unique name and NIP).
- **API documentation**: interactive Swagger (OpenAPI) docs generated from the code.

### Roles

| Role           | Can do                                                                                                                    |
| -------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **Admin**      | Owns the organization: creates and edits it, manages members, locations and terminals                                     |
| **Operator**   | Monitors the terminal fleet of their organization: dashboard, terminal statuses and events, reports and assigns incidents |
| **Technician** | Works on the terminals and incidents of the organization they were added to                                               |

Operators and technicians are members of an organization and are added by its Admin.

---

## Tech stack

- NestJS
- TypeORM with PostgreSQL
- Passport JWT
- class-validator / class-transformer
- Swagger (`@nestjs/swagger`)
- Docker Compose for the database

---

## Multi-tenant data model

```
organizations                         users
─────────────────────────             ─────────────────────────────
id │ name │ nip │ admin_uuid ───────► uuid │ email │ role │ organization_id
                                       (admin / owner)        │
     ▲                                                        │
     └──────────── members (operators, technicians) ──────────┘
```

- `organizations.admin_uuid` links the organization to its owner (one Admin ↔ one organization, `OneToOne`).
- `users.organization_id` links members (operators and technicians) to their organization.
- The Admin is the owner, not a member, so they cannot remove themselves from the organization.

### Access rules

| Guard          | Checks                                                                 |
| -------------- | ---------------------------------------------------------------------- |
| `JwtAuthGuard` | A valid Bearer token is present (`401` otherwise)                      |
| `RoleGuard`    | The user has one of the roles required by `@Roles()` (`403` otherwise) |
| `AdminGuard`   | The current user is the admin of the organization in the URL           |

A resource that belongs to another organization returns `404`, so its existence is not revealed.

---

## Project structure

```
src/
├── entities/            # TypeORM entities (User, Organization, ...)
├── feature/
│   ├── auth/            # sign-up, sign-in, JWT strategy and guard
│   ├── user/            # users and the user repository
│   └── organization/    # organization controller, service, repository
└── shared/
    ├── decorator/       # @Endpoint, @CurrentUser, @Roles
    ├── guard/           # role and admin guards
    ├── model/           # response models (UserModel, OrganizationModel, ...)
    ├── schema/          # request bodies (*PostSchema, *PatchSchema)
    ├── enums/           # roles, paths, HTTP methods
    └── types/
```

Conventions:

- **Entities** map database tables; **models** are what the API returns (`Model.fromEntity()`), so sensitive fields such as passwords never leave the server.
- **Schemas** describe and validate request bodies. A `PatchSchema` is a `PartialType` of its `PostSchema`.
- Every endpoint has a unique path.

---

## Getting started

### Prerequisites

- Node.js 20+
- Docker Desktop

### 1. Start the database

```bash
docker compose up -d
```

### 2. Configure the environment

Create a `.env` file in the project root:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=gtms
JWT_SECRET=change-me
```

### 3. Install and run

```bash
npm install
npm run start:dev
```

The API runs on `http://localhost:3000`, and the Swagger UI is available at `http://localhost:3000/api`.

In development, TypeORM `synchronize` creates the tables automatically. To reset the database:

```bash
docker compose down -v
docker compose up -d
```

---

## Project status

- [x] Authentication (sign-up, sign-in, JWT, roles)
- [x] Organizations (create, read, edit, admin guard)
- [ ] Members (add operators and technicians, change role, remove)
- [ ] Locations
- [ ] Terminals
- [ ] Terminal details (events, telemetry, heartbeat)
- [ ] Incidents
- [ ] Dashboard statistics
- [ ] Notifications

---

## Related

The React frontend lives on the `frontend` branch.

## Author

Adam Jednacz
