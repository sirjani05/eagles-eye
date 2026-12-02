# Eagle’s Eye Supabase schema

The schema is created by `supabase/migrations/20261201150000_provider_phone_privacy.sql`.

## Tables

- `providers`: one reusable profile per Supabase Auth user. Public fields include name, description, location, website, and contact email. `contact_phone` is private.
- `courses`: structured provider listings with type, schedule, format, location, duration, fee, currency, and moderation status.
- `course_moderation`: administrator review decisions and notes.

## Provider phone privacy

Row-level security restricts provider writes to `owner_id = auth.uid()`. The public and authenticated roles have SELECT privileges only on `id`, `owner_id`, `name`, `description`, `location`, `website`, `contact_email`, `created_at`, and `updated_at`; the phone column is not selectable through PostgREST.

Signed-in owners retrieve their phone through `public.get_my_provider_phone()`. The `SECURITY DEFINER` function checks `owner_id = auth.uid()`, has `search_path = public`, and is executable only by `authenticated`.

## Course visibility

Only rows with `status = 'published'` are public. Owners can manage their own draft and pending-review courses. Administrators with the `app_metadata.role = 'administrator'` claim manage moderation records.

Shared row and RPC shapes are defined in `src/lib/database.types.ts`.
