SAFENET 4.0 — PUBLIC CLOUD EDITION

Preserves the SafeNet 3.1 interface based on the SafeNet 2.4 design. Uses Supabase Auth and PostgreSQL for persistent cloud accounts and per-user app data. Intended for free static hosting on Netlify.

START HERE: open SETUP_GUIDE.md and follow the Supabase + Netlify steps.

Files:
- index.html: SafeNet interface
- auth.js: Supabase registration, login, logout, session restore and cloud data sync
- config.js: paste Supabase Project URL and anon/public key here
- supabase/schema.sql: database table and row-level security policies
- SETUP_GUIDE.md: complete deployment instructions

No Node server, Docker, or local database is required for this edition.

SAFETY LIMITATION: SOS delivery, SMS/calls, live location sharing to contacts and AI responses are not connected to real providers. Do not rely on this version for emergency response.
