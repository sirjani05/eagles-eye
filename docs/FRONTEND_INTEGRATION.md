# Frontend integration — Eagle’s Eye

## Stack and routes

The app uses TanStack Start file routes in `src/routes/`, Tailwind CSS v4, and Supabase Auth/PostgREST. Routes include `/`, `/discover`, `/search`, `/for-providers`, `/auth`, `/dashboard`, and `/providers/$id`.

## Configuration

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local`. The Vite configuration also accepts the existing `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` names during migration. Do not expose service-role credentials.

## Data access and privacy

`src/lib/catalog.ts` owns explicit public column lists and catalogue queries. `src/lib/supabase.ts` creates the browser client. Public provider UI/types do not contain the private phone field.

The authenticated dashboard reads public provider fields, then separately calls `get_my_provider_phone`. Database grants, RLS policies, and the RPC function enforce privacy even if a browser bypasses route UI.

## Search behavior

Search filters and ranks published catalogue rows from their stored structured fields. Results identify a catalogue record and show which details are missing. Matching does not generate or infer course facts.
