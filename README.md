# Rental Contracts Management API

> 🇧🇷 [Leia em português](README.pt-BR.md)

A full-stack system to manage residential rental properties: landlords, tenants, properties, contracts and monthly payments, with PDF receipts and document storage.

It started from a real need: my family managed rental contracts and payments with scattered documents and manual spreadsheets. I built this to centralize everything, and used it to learn back-end development end to end, from data modeling to deployment.

**Stack:** Node.js · Express · PostgreSQL · Sequelize · JWT · S3-compatible storage · Docker · React (Vite)

---

## Features

- **CRUD** for landlords, tenants, properties, contracts, payments and users
- **Contracts:** upload and download of the signed contract PDF
- **Payments:** due date, amount charged vs. received, status, upload of payment proof
- **Automatic PDF receipts** with sequential receipt numbers (pdfmake)
- **Authentication** with JWT in an httpOnly cookie and bcrypt password hashing
- **Input validation** middleware (Joi/Zod) on write routes
- **Interactive API docs** with Swagger at `/api-docs`
- **File storage** in S3-compatible object storage (Garage locally)

## Architecture

```mermaid
flowchart LR
    UI[React + Vite] -->|REST, cookie JWT| API[Express API]
    API --> V[Validation + Auth middleware]
    V --> S[Services]
    S --> ORM[Sequelize]
    ORM --> DB[(PostgreSQL)]
    S --> ST[(S3-compatible storage)]
    S --> PDF[PDF receipts]
```

The back end follows a layered structure: `routes → middlewares → controllers → services → models`.

## Data model

```mermaid
erDiagram
    LOCADOR ||--o{ IMOVEIS : owns
    IMOVEIS ||--o{ CONTRATOS : "is rented in"
    LOCATARIOS ||--o{ CONTRATOS : signs
    CONTRATOS ||--o{ RECEBIMENTOS : generates
    CONTRATOS {
        int id
        int locatario_id
        int imovel_id
        date data_inicio
        date data_fim
        decimal valor
        string status
    }
    RECEBIMENTOS {
        int id
        int contrato_id
        date data_vencimento
        date data_pagamento
        decimal valor_cobrado
        decimal valor_recebido
        string status
        string numero_recibo
    }
```

Schema changes are versioned with Sequelize migrations.

## Running locally

Requirements: Docker and Docker Compose, Node.js 20+.

```bash
git clone https://github.com/joaolimareis/Contratos.git
cd Contratos
cp .env.example .env        # fill in the values (see comments in the file)
docker compose up -d        # PostgreSQL + object storage + API
```

- API: http://localhost:3001/api
- API docs: http://localhost:3001/api-docs

Front end:

```bash
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

## Main endpoints

All routes except `POST /api/login` require an authenticated user.

| Resource | Endpoints |
| --- | --- |
| Auth | `POST /api/login`, `GET /api/me` |
| Landlords | `GET/POST /api/locador`, `GET/PUT/DELETE /api/locador/:id` |
| Tenants | `GET/POST /api/locatarios`, `GET/PUT/DELETE /api/locatarios/:id` |
| Properties | `GET/POST /api/imoveis`, `GET/PUT/DELETE /api/imoveis/:id` |
| Contracts | `GET/POST /api/contratos`, `GET/PUT/DELETE /api/contratos/:id`, `POST /api/contratos/:id/upload`, `GET /api/contratos/:id/pdf` |
| Payments | `GET/POST /api/recebimentos`, `GET/PUT/DELETE /api/recebimentos/:id`, `GET /api/recebimentos/:id/recibo`, `POST /api/recebimentos/:id/comprovante` |
| Users | `GET/POST /api/usuarios`, `GET/PUT/DELETE /api/usuarios/:id` |

Full request/response schemas are in the Swagger docs.

## Security decisions

- Passwords hashed with bcrypt; JWT stored in an httpOnly cookie (not accessible to JavaScript)
- Every route behind the auth middleware, including uploaded files
- Secrets only in environment variables (`.env.example` documents them; `.env` is never committed)
- Database and storage ports bound to `localhost` in Docker Compose

Details of the December 2026 security review and how issues were fixed: [SECURITY.md](SECURITY.md).

## What I learned

- Designing a relational model and evolving it safely with migrations
- Structuring an API in layers so business rules stay out of the routes
- Handling file uploads and generating documents (PDF) on the server
- Basic application security: authentication, secrets management and least exposure

## Roadmap

- [ ] Fix and expand automated tests (Vitest + Supertest) and run them in GitHub Actions
- [ ] Role-based permissions (admin vs. read-only)
- [ ] Rate limiting on the login route
- [ ] Dashboard with monthly revenue and overdue payments

## Author

**João Victor Reis de Lima** · [LinkedIn](https://www.linkedin.com/in/joaolimareis) · [GitHub](https://github.com/joaolimareis)
