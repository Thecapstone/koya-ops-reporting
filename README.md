# Executive Operations & AI Insights Dashboard

A server-rendered Next.js dashboard for operational KPIs and executive insights stored in Supabase.

## Getting started

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `N8N_REPORT_TRIGGER_URL`.
3. Start the app with `npm run dev`.

The service role key is used only by the server-side Supabase client. Never add it to a `NEXT_PUBLIC_` variable or client component. If credentials are absent or the tables are empty, the dashboard shows an onboarding state.

## Supabase contract

Create `public.business_reports` and `public.source_sync_state` using the fields described in the product requirements. Reports are selected by `created_at` and `run_id`; the latest ten are available in the selector. For Vercel, add the same two environment variables in Project Settings, then deploy using the default Next.js build command.
