# .spine/config.md — pinned cross-cutting context (asserted before task one)
- Stack:              Node.js + TypeScript (backend), React + Vite (frontend), monorepo layout (/backend, /frontend, /shared) <!-- grilled -->
- Test runner:        Vitest (both backend and frontend) <!-- grilled -->
- DB / project / env: PostgreSQL (schema-per-tenant) + Redis (session/cache), Prisma ORM, Render.com hosting <!-- grilled -->
- Auth context:       Email + password, JWT tokens, 3-role RBAC (super_admin, hospital_admin, staff) <!-- grilled -->
- Conventions:        camelCase (code), kebab-case (files), PascalCase (React components), ESLint + Prettier, feature-based folder structure
- Boot assertion:     Backend startup checks PostgreSQL connection + Redis ping + validates WHATSAPP_API_KEY env var; fails with descriptive error on any miss
