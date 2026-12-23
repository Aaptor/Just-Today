# Cloud Sync Setup (Supabase)

**Just Today** is offline-first: everything works out of the box in `localStorage`, and **Instant Transfer Codes (`JT1-...`)** let you move points, mascot unlocks, and preferences across devices with zero backend setup.

Follow these 3 steps to enable live, passwordless cross-device cloud sync on Supabase's free tier (both locally and on GitHub Pages).

---

## Step 1: Create a Supabase Project & Run the Migration

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New query** in your Supabase Dashboard.
3. Paste and run the full contents of [`supabase/migrations/001_just_today_sync.sql`](./supabase/migrations/001_just_today_sync.sql).
   - Creates `public.user_workout_state` keyed by `auth.users(id)`.
   - Enables strict Row Level Security (RLS) so authenticated users can only read/write their own row.
   - Adds an automatic `updated_at` timestamp trigger.

*(Optional — REST Edge Function)* If you also want the server-side `GET`/`POST` sync endpoint at `/functions/v1/sync`, deploy [`supabase/functions/sync/index.ts`](./supabase/functions/sync/index.ts) using the Supabase CLI:

```bash
supabase link --project-ref <your-project-ref>
supabase functions deploy sync
```

---

## Step 2: Configure Magic Link Redirect URLs

1. In Supabase Dashboard, go to **Authentication → Providers** and confirm **Email** is enabled.
2. Go to **Authentication → URL Configuration**:
   - **Site URL:** set to your deployed app URL (for example, `https://<username>.github.io/<repo>/`) or `http://localhost:5173` while testing locally.
   - **Redirect URLs:** add both your local dev URL and your GitHub Pages URL:
     - `http://localhost:5173/**`
     - `https://<username>.github.io/<repo>/**`

---

## Step 3: Add Environment Variables (Local & GitHub Pages)

Grab your **Project URL** and **anon / publishable key** from **Supabase Dashboard → Project Settings → API**.

> **Security note:** Only use the public `anon` key in `VITE_*` variables — RLS enforces per-user isolation. Never expose your `service_role` secret key in the frontend.

### Local Development

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
2. Fill in your keys in `.env.local`:
   ```env
   VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
   VITE_SUPABASE_ANON_KEY=<your-anon-key>
   ```
3. Restart `npm run dev`. The Cloud Sync modal will switch automatically from `LOCAL-ONLY MODE` to `READY`.

### GitHub Pages Deployment

1. In your GitHub repository, go to **Settings → Secrets and variables → Actions → New repository secret** and add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
2. In `.github/workflows/deploy.yml`, pass those secrets to the `npm run build` step:
   ```yaml
   - run: npm run build
     env:
       VITE_SUPABASE_URL: ${{ secrets.VITE_SUPABASE_URL }}
       VITE_SUPABASE_ANON_KEY: ${{ secrets.VITE_SUPABASE_ANON_KEY }}
   ```
3. Push to `main` (or trigger the workflow manually) to publish with live cloud sync enabled.
