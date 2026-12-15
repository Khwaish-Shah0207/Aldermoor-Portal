# Aldermoor University Student Portal

A full-stack student management portal for a **fictional** university, built for an internship selection project. Students sign in to see results, register for re-examinations, pay simulated fees, read notices, raise support tickets and chat with an AI assistant. Administrators manage students, results, notices, tickets and applications.

> Status: built, type-checked and production-built (`next build`) locally. It has **not** been deployed or run against a live Supabase project by its author. Follow the steps below to deploy it yourself.

## Features

**Student portal**: ID/password login · dashboard · profile (edit phone and address) · results by term with SGPA/CGPA and highlighted failures · re-examination workflow (eligibility → summary → payment → confirmation → reference number → history, duplicate-proof) · simulated payment gateway (success/failure, transaction history, printable receipt, retry) · notices with category filter and important highlighting · support tickets with replies · Groq AI chatbot · photocopy applications · revaluation applications · result PDF download · password reset.

**Admin portal** (separate login and layout): overview stats and activity feed · student search/filter/profile/suspend · result entry grid with server-calculated grades, draft and publish · notice create/edit/delete with schedule and expiry · ticket inbox, replies, status changes · re-examination registrations with filters · photocopy/revaluation processing.

## Tech stack

Next.js 15 (App Router) · TypeScript · Tailwind CSS 3 · shadcn/ui-style components (Radix primitives, hand-written so no CLI is needed) · Lucide icons · Server Actions + Route Handlers · Supabase (PostgreSQL, Auth, RLS) · Zod · pdf-lib · Groq API · Vercel.

## Folder structure

```
app/
  login, admin/login, forgot-password, reset-password, auth/callback   Auth pages
  student/*                      Student portal pages
  admin/*                        Admin portal pages
  api/chat, api/results/pdf      Chatbot and PDF route handlers
  actions/                       Server Actions (auth, student, admin)
components/                      UI primitives, app shell, forms, chat widget
lib/                             Supabase clients, auth guards, grades, fees, validators, FAQ
supabase/migrations/0001_schema.sql   Tables, indexes, RLS policies
scripts/seed.mjs                 Sample data + demo accounts
middleware.ts                    Session refresh and route gating
```

## Setup

### 1. Create a Supabase project
1. Go to <https://supabase.com> → **New project** (free tier is fine). Wait until it is ready.
2. **Project Settings → API**: copy the *Project URL*, the *anon public* key and the *service_role* key.
3. **Authentication → Sign In / Providers → Email**: keep Email enabled and **turn off "Allow new users to sign up"** (accounts are created only by the seed script/admins).
4. **Authentication → URL Configuration**: set *Site URL* to your Vercel URL (or `http://localhost:3000` locally) and add `<site-url>/auth/callback` to *Redirect URLs* (needed for password reset).

### 2. Run the database migration
Open **SQL Editor → New query**, paste the whole of `supabase/migrations/0001_schema.sql`, click **Run**. (Run it once on a fresh project.)

### 3. Configure environment variables
```bash
cp .env.example .env.local     # then fill in the values
```
| Variable | Where it is used |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser-safe Supabase config |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server only**: bypasses RLS, used after identity and ownership checks |
| `GROQ_API_KEY` | **Server only**: chatbot |
| `GROQ_MODEL` | Optional, defaults to `llama-3.3-70b-versatile` |
| `NEXT_PUBLIC_SITE_URL` | Optional, used in password-reset links |

If the Supabase variables are missing, the app shows a `/setup` page listing what is missing.

### 4. Install and seed
```bash
npm install
npm run seed       # creates 1 admin, 40 students, results, notices, tickets, payments
npm run dev        # http://localhost:3000
```
The seed script is idempotent (safe to run again) and needs Node 20.6+.

## Demo credentials

| Role | ID | Password |
|---|---|---|
| Student (has 2 failed subjects, a paid photocopy, open tickets) | `AU25CS001` | `Student@123` |
| Student (failed payment, can retry) | `AU25CS003` | `Student@123` |
| Student (pending re-exam payment) | `AU25BA001` | `Student@123` |
| Administrator | `ADMIN01` (use **/admin/login**) | `Admin@12345` |

All 40 students (`AU25CS001–020`, `AU25BA001–020`) share the demo password. Change these passwords before any real use. BBA Semester 3 results are seeded as an **unpublished draft**, so BBA students do not see them until you publish from *Admin → Results*.

**Password reset:** seeded emails are fictional (`au25cs001@aldermoor.example`) so no mail arrives. To test it, change a demo user's email to your own in Supabase **Authentication → Users** (and the same value in the `users.email` table column), then use *Forgot password*.

## Groq chatbot
1. Create a key at <https://console.groq.com/keys>.
2. Put it in `.env.local` as `GROQ_API_KEY=...` (and in Vercel's environment variables), then restart.

The chat UI and `/api/chat` integration are complete. Without a key the widget shows "The assistant is not activated yet…". The server prompt contains the FAQ (`lib/faq.ts`) plus live published notices, and instructs the model never to invent a student's marks, payments or registrations. The key never reaches the browser.

## Deploy to Vercel
1. Push to GitHub:
   ```bash
   git init && git add . && git commit -m "Aldermoor portal"
   git branch -M main
   git remote add origin https://github.com/<you>/<repo>.git
   git push -u origin main
   ```
2. At <https://vercel.com/new> import the repository (framework is auto-detected as Next.js).
3. Under **Environment Variables** add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `GROQ_API_KEY` (and optionally `GROQ_MODEL`).
4. Click **Deploy**. Vercel shows your public URL (`https://<project>.vercel.app`).
5. Put that URL into Supabase *Authentication → URL Configuration* (step 1.4) and, if desired, `NEXT_PUBLIC_SITE_URL`.

The app uses no local storage or filesystem and no hard-coded hosts, so it runs on Vercel serverless functions as is.

## Security implementation
- **Authentication**: Supabase Auth; sessions are HTTP-only cookies managed by `@supabase/ssr`; middleware refreshes and validates the JWT with Supabase on every request. Passwords are hashed by Supabase Auth (bcrypt).
- **Authorization is server-side**: roles live in `public.users`. Every layout and every Server Action calls `requireStudent` / `requireAdmin` (or the `…OrNull` variants), never trusting client state. A suspended account is refused at login and on every later request.
- **Ownership**: every student query filters by the signed-in student's id, which comes from the session. No student id is accepted from the client (including the PDF endpoint).
- **Server trust boundary**: fees are always recomputed on the server; eligibility for re-examination is re-checked from published failed results; payment status changes use a conditional update so a double click cannot apply twice; students have no code path that writes results or payments.
- **Validation**: Zod on all inputs; admin mark keys are checked against the programme's real student and subject ids.
- **RLS (defence in depth)**: enabled on every table. Anonymous users have no privileges; students can only read their own rows and **published** results/live notices, may create their own tickets/messages, and may update only `phone` and `address` (column-level grant); admins get full access via `is_admin()`. This was tested against a local PostgreSQL with Supabase role stubs.
- **Login hardening**: the same error for unknown ID and wrong password; the service-role key and Groq key are only read in server code (`server-only`).
- **Headers**: `X-Frame-Options`, `nosniff`, `Referrer-Policy`.

## Assumptions
- Fees: re-exam ₹1,500, photocopy ₹500, revaluation ₹1,000 per subject (`lib/fees.ts`). Pass mark 40; 10-point grading scale (`lib/grades.ts`).
- Login ID maps to the account email through the `users` table, so students can have any contact email.
- One re-exam registration per subject, ever (database unique constraint). Results store the latest marks only; the re-exam outcome is entered by an admin overwriting the marks.
- Admin accounts are created by the seed script or in Supabase (insert an `auth` user, then a `users` row with `role = 'admin'`).

## Technical trade-offs
- **Service-role reads with explicit checks, plus RLS**: simpler and faster to build than passing user JWTs to every query. The trade-off is that app code, not the database, enforces ownership for server-rendered pages; RLS still protects any direct PostgREST access with the anon key. A stricter variant would use the session client for student reads.
- **Native `<select>` and hand-written shadcn-style components** instead of the shadcn CLI: fewer dependencies and no network step.
- **No rate limiting** on login or chat. Add Vercel/Upstash limits before real use.
- **Simulated payments** only record outcomes; a real gateway would need signed webhooks and idempotency keys.
- **No automated test suite**; verification was type-checking, a production build and SQL-level RLS checks.
- Marks are numeric to 0.5 precision; there is no audit history of mark edits (only a coarse activity log).

## Suggested university pricing model
For a SaaS offering to universities: a per-active-student annual licence (for example ₹150–400 per student per year, tiered by volume) with a minimum annual platform fee covering one campus; AI assistant usage metered or bundled up to a monthly token allowance; one-time onboarding/data-migration fee; optional add-ons (real payment gateway integration, SSO, SMS/email notifications, custom reports) priced separately. Small colleges could start on a flat tier up to 1,000 students. These figures are illustrative assumptions, not market research.

## AI tools disclosure
This project was designed and generated with **Claude (Anthropic)**, which wrote the code, SQL, seed data and this README in a single session. The runtime chatbot uses the **Groq API** (Llama model). Review, test and adapt the code before relying on it; all names, data and branding are fictional.
