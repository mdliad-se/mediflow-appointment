# .spine/context.md — domain glossary (terms only, no implementation detail)
<!-- One term per entry. Update the moment a term resolves. -->

- **MediFlow BD**: Healthcare Technology Platform, sister concern of Medifix BD. Builds digital tools for hospitals/clinics.
- **Medifix BD**: Parent agency. Handles marketing & growth for healthcare businesses in Bangladesh.
- **MediFlow Appointment**: Phase 1 product — WhatsApp chatbot for patient appointment booking.
- **Tenant**: A hospital, clinic, or diagnostic center client. Each tenant has its own PostgreSQL schema.
- **Booking Flow**: The conversational sequence: select department → doctor → slot → confirm → receive Booking ID.
- **Human Handoff**: When the bot cannot answer, it escalates the conversation to a human staff member via the admin dashboard.
- **Admin Dashboard**: Staff-facing React SPA for managing bookings, doctors, slots, and live conversations.
- **Super Admin**: MediFlow team member who manages all tenants and onboards new clients.
- **Hospital Admin**: Hospital manager/owner who manages their own doctors, slots, and bookings.
- **Staff**: Receptionist-level user who views bookings, reschedules, and handles live chat handoffs.
- **Flow Engine**: Custom state machine that drives the WhatsApp conversation. Tenant-configurable.
- **Adapter Layer**: Abstraction over WhatsApp API provider (360dialog) allowing future provider swaps.
- **360dialog**: WhatsApp Business API provider (~$7/month). Cheapest option for startups.
- **Schema-per-tenant**: Multi-tenancy strategy where each client gets their own PostgreSQL schema within one database.

<!-- Review receipt (Gate D): on a clean whole-branch review the controller records
     .spine/review-receipt (branch tip + verdict); the merge-gate hook blocks
     git merge / git push until it matches the integrated branch's tip. -->
