# MediFlow Appointment

Multi-tenant WhatsApp chatbot appointment booking system for hospitals in Bangladesh.

## Architecture

- **Monorepo** with 3 packages: `backend/`, `frontend/`, `shared/`
- **Backend:** Node.js + TypeScript + Express + Prisma + Redis
- **Frontend:** React + Vite (Admin Dashboard)
- **Shared:** TypeScript types and constants
- **Database:** PostgreSQL (schema-per-tenant) + Redis (sessions/cache)
- **WhatsApp:** 360dialog with adapter layer for provider-swapping

## Getting Started

### Prerequisites

- Node.js ≥ 18
- PostgreSQL ≥ 14
- Redis ≥ 7
- npm ≥ 9

### Setup

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env
# Edit .env with your real values

# Run database migrations
npm run migrate -w backend

# Start development servers
npm run dev:backend   # API on http://localhost:3000
npm run dev:frontend  # Dashboard on http://localhost:5173
```

## Project Structure

```
mediflow/
├── backend/          # Node.js + Express API
├── frontend/         # React + Vite Admin Dashboard
├── shared/           # Shared TypeScript types & constants
├── .spine/           # Spine methodology files
└── docs/             # Design specs & plans
```

## Scripts

| Command | Description |
|---|---|
| `npm run dev:backend` | Start backend dev server |
| `npm run dev:frontend` | Start frontend dev server |
| `npm run build` | Build all packages |
| `npm run test` | Run all tests |
| `npm run lint` | Lint all files |
| `npm run format` | Format all files |
