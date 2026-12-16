# Deployment

TokenSaver deploys on Vercel (frontend + API routes) backed by a Supabase Postgres project. This document covers initial setup, environment variables, and the CI/CD pipeline.

---

## Prerequisites

- A [Vercel](https://vercel.com) account (Hobby tier is sufficient for the MVP).
- A [Supabase](https://supabase.com) project (Free tier).
- An [OpenAI](https://platform.openai.com) API key with access to `gpt-4o-mini`.
- A [Resend](https://resend.com) API key with a verified sending domain.

---

## 1. Supabase Setup

### Create the schema

Run `supabase/schema.sql` against your Supabase project using the SQL editor in the dashboard or the Supabase CLI:

```bash
supabase db push
```

The schema creates two tables (`reports`, `leads`) and enables Row Level Security (RLS). The `reports` table is readable by the anon role (public read for shareable URLs) and writable only by the service role. The `leads` table is writable only by the service role.

### Copy connection details

From the Supabase dashboard → **Project Settings → API**:

| Setting | Maps to env var |
|---|---|
| Project URL | `NEXT_PUBLIC_SUPABASE_URL` |
| `anon` / public key | `NEXT_PUBLIC_SUPABASE_ANON_KEY` |
| `service_role` key | `SUPABASE_SERVICE_ROLE_KEY` |

The service-role key is a secret — never expose it to the browser or commit it to source control.

---

## 2. Environment Variables

Copy `.env.example` to `.env.local` for local development:

```bash
cp .env.example .env.local
```

Fill in every value. The app will start without all variables set, but API routes will return 500s until the keys are present.

For Vercel, add the same variables under **Project → Settings → Environment Variables**. Set them for the **Production** and **Preview** environments.

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL (safe to expose) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anon key (safe to expose) |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Service-role key — server-side only |
| `OPENAI_API_KEY` | Yes | Used by `/api/intake` |
| `RESEND_API_KEY` | Yes | Used by `/api/leads` for email |
| `RESEND_FROM_EMAIL` | Yes | Verified sender address, e.g. `reports@yourdomain.com` |

---

## 3. Vercel Deployment

### First deploy

1. Push the repository to GitHub (or GitLab / Bitbucket).
2. In the Vercel dashboard, click **Add New → Project** and import the repository.
3. Vercel auto-detects Next.js. Accept the default build settings.
4. Add all environment variables (see above) before clicking **Deploy**.
5. Vercel assigns a `.vercel.app` URL. Verify the app loads and that `/api/intake` returns a response.

### Subsequent deploys

Every push to `main` triggers a production deployment via the GitHub integration. Every pull-request branch gets a unique preview URL.

The `.github/workflows/ci.yml` pipeline runs lint, `tsc --noEmit`, and `npm test` on every push. A failing CI check blocks the PR from merging but does not block Vercel from building (Vercel builds independently). To block Vercel on a CI failure, enable **Required Checks** under the repository's branch-protection rules.

### Custom domain

In the Vercel dashboard → **Project → Settings → Domains**, add your domain and follow the DNS instructions. Vercel provisions a TLS certificate automatically via Let's Encrypt.

---

## 4. OG Image Route

The `/api/og/[id]` route uses `@vercel/og` and must run on the Edge runtime. It is already marked with `export const runtime = 'edge'` in the source file. No additional configuration is needed; Vercel deploys it as an edge function automatically.

---

## 5. Local Development

```bash
npm install
cp .env.example .env.local   # fill in keys
npm run dev                   # starts on http://localhost:3000
```

For local Supabase (optional), install the [Supabase CLI](https://supabase.com/docs/guides/cli) and run:

```bash
supabase start
supabase db push
```

This spins up a local Postgres + PostgREST + Studio stack and sets `NEXT_PUBLIC_SUPABASE_URL` / keys to localhost equivalents.

---

## 6. Rolling Back

Vercel keeps every deployment as an immutable snapshot. To roll back:

1. Open **Project → Deployments** in the Vercel dashboard.
2. Find the last known-good deployment.
3. Click **... → Promote to Production**.

The promotion is instant and does not re-run the build.
