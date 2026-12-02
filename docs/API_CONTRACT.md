# Eagle’s Eye data contract

The browser uses the Supabase publishable/anon key and the signed-in user’s Auth token. Never expose a service-role key. Database authorization is enforced by grants and row-level security, not by hidden UI controls.

## Auth

`/auth` uses Supabase Auth email/password sign-in and signup. Provider forms require a valid authenticated session; the database checks ownership on each write.

## Public catalogue

- `GET /rest/v1/courses?select=id,provider_id,title,description,course_type,schedule,format,location,duration_weeks,price,currency,status,created_at,updated_at&status=eq.published`
- Provider names and locations are read separately with `select=id,name,location`.
- `GET /rest/v1/providers?id=eq.{id}&select=id,owner_id,name,description,location,website,contact_email,created_at,updated_at`

Public provider requests must never select or return `contact_phone`. The provider detail route lists only published courses.

## Provider dashboard

- Load the owner’s profile using the explicit safe provider column list and `owner_id=auth.uid()`.
- Read the private phone with `POST /rest/v1/rpc/get_my_provider_phone` while authenticated.
- Insert/update the owner’s profile and course records through PostgREST; RLS and column grants constrain writes.
- New or edited courses use `status = 'pending_review'`.

Column lists and row types live in `src/lib/catalog.ts` and `src/lib/database.types.ts`.
