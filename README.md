# Eagle’s Eye

Eagle’s Eye helps learners discover structured course listings from small education providers. It uses TanStack Start, Supabase Auth/Postgres, and a catalogue-grounded search experience.

## Run locally

1. Install Node.js 24 or newer and run `npm install`.
2. Copy `.env.example` to `.env.local` and set your Supabase project URL and public anon/publishable key. Never put a Supabase service-role key in browser code.
3. Apply the database schema with the Supabase CLI:

   ```sh
   supabase db push
   ```

4. Start the app:

   ```sh
   npm run dev
   ```

The local app listens on `http://localhost:8080`.

If catalogue requests show “Failed to fetch,” verify that `VITE_SUPABASE_URL` in `.env.local` is the active project URL and that its hostname resolves. A removed or mistyped project URL fails before the app can reach Supabase; restart the dev server after changing environment variables.

## Catalogue and privacy

Search uses published rows in `public.courses`; results are ranked from stored title, description, type, schedule, format, location, duration, and price fields. Course cards cite their catalogue record and explicitly flag missing details rather than inventing them.

The provider profile page selects only the public provider columns. `contact_phone` is excluded from public SQL grants and is returned only by `public.get_my_provider_phone()` to an authenticated user whose `auth.uid()` owns the provider profile. Provider profile writes are protected by row-level security.

Course submissions begin in `pending_review` and are not public until approved. `course_moderation` stores review decisions for trusted administrators.

## End-to-end privacy check

Set `E2E_EMAIL` and `E2E_PASSWORD` to a Supabase test provider account, then install Playwright for Python and Chromium:

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/e2e/provider_phone_privacy.py
```

Set `BASE_URL` to override the default `http://localhost:8080`.
