# Sécurité Express Central Admin

TypeScript Next.js console for TTGO T-Call homes, stations, workers, and CFG SMS.

## Roles

| Actor | Where | Job |
|---|---|---|
| **Admin** | Web `/login/admin` | Stations, workers, confirm homes, CFG provisioning |
| **Worker** | Web `/login/worker` | Register / edit homes (`PENDING` until admin confirms) |
| **Officer phone** | Android `SecurityExpressPatrol` | Sync approved homes via API; call/SMS alerts (no registration) |

Field registration is **web-only**. The patrol Android app does not create homes.

## Stack (review deploy)

- **App**: Next.js on [Vercel](https://vercel.com) (UI + Server Actions)
- **Database**: [Neon](https://neon.tech) Postgres (free tier)
- **Gate photos**: [Vercel Blob](https://vercel.com/docs/storage/vercel-blob) in production; local `public/uploads` when `BLOB_READ_WRITE_TOKEN` is unset

LAN IP (`npm run dev` / `preview:lan`) is only for local phone testing. Share the **Vercel HTTPS URL** with your boss.

## Local setup (Neon)

1. Create a free Neon project → copy **pooled** and **direct** connection strings.
2. Copy env and fill Neon URLs + secrets:

```bash
cd security-express-admin
cp .env.example .env
```

3. Install, migrate, seed, run:

```bash
npm install
npm run db:setup
npm run dev
```

Open [http://localhost:3000/login](http://localhost:3000/login)

Default seed logins (change before a real review if you prefer):

| Portal | URL | Username | Password |
|---|---|---|---|
| Admin | `/login/admin` | `admin` | `admin123` |
| Worker | `/login/worker` | `field.worker` | `worker123` |

## Environment

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Neon **pooled** URL + `pgbouncer=true` (app / Vercel) |
| `DIRECT_URL` | Neon **direct** (non-pooler) URL for `prisma migrate` |
| `AUTH_SECRET` | JWT signing secret (32+ chars in production) |
| `COOKIE_SECURE` | `true` on HTTPS (Vercel) |
| `TTGO_ADMIN_PIN` | PIN inside CFG SMS (default `9988`) |
| `OFFICER_API_KEY` | Header key for officer API (24+ chars in production) |
| `NEXT_PUBLIC_APP_URL` | Optional canonical origin for absolute gate photo URLs |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` / `ADMIN_NAME` | Seed admin account |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob token (required on Vercel for photos) |

## Deploy to Vercel (boss review link)

1. Push this repo to GitHub/GitLab (or use `vercel` CLI).
2. Import the project in Vercel → Framework: Next.js.
3. Create a **Blob** store in the Vercel project and link it (adds `BLOB_READ_WRITE_TOKEN`).
4. Set environment variables (Production):

   - `DATABASE_URL` / `DIRECT_URL` (Neon)
   - `AUTH_SECRET` — long random string (32+)
   - `OFFICER_API_KEY` — long random string (24+)
   - `COOKIE_SECURE=true`
   - `TTGO_ADMIN_PIN`
   - `ADMIN_USERNAME` / `ADMIN_PASSWORD` / `ADMIN_NAME`
   - `BLOB_READ_WRITE_TOKEN` (from Blob store)
   - Optional: `NEXT_PUBLIC_APP_URL=https://your-app.vercel.app`

5. Deploy. Build uses `prisma generate && next build` (see `package.json`).
6. From your machine (with Neon URLs in `.env`), seed once if the DB is empty:

```bash
npm run db:setup
```

Or after first deploy:

```bash
npx prisma migrate deploy
npm run db:seed
```

7. Send your boss: **https://your-app.vercel.app/login** plus admin (and optional worker) credentials.

## Officer API (Android patrol phone)

Homes are **scoped by patrol phone** (station primary/backup, or home P1/P2 override) — not the whole country. `phone` is required. `gatePhotoUrl` is absolute when possible.

```bash
curl.exe -H "x-officer-api-key: YOUR_OFFICER_API_KEY" "https://your-app.vercel.app/api/officer/homes?phone=+243819999001"
```

Put `OFFICER_API_KEY`, base URL, and `OFFICER_PATROL_PHONE` in the Android app `local.properties` (see `SecurityExpressPatrol/README.md`).

## Language

French is the default (DRC). Switch **FR / EN** in the header or on login pages (stored in cookie `se_locale`).

## Security (MVP hardening)

Already in place:

- **SQL injection**: Prisma parameterized queries only (no raw SQL)
- **XSS**: React escapes UI text by default
- **Auth**: JWT httpOnly cookies, role checks, HS256 only
- **Login**: origin check, IP/username rate limits, delayed failures
- **Uploads**: magic-byte image check, 5MB cap, sanitized filenames / Blob URLs
- **API**: officer key compared in constant time + rate limit
- **Headers**: `X-Frame-Options`, `nosniff`, CSP baseline, etc.
- **Production**: refuses weak default `AUTH_SECRET` / `OFFICER_API_KEY`

Before sharing with your boss:

1. Set a long random `AUTH_SECRET` (32+ chars) and `OFFICER_API_KEY` (24+ chars)
2. Set `COOKIE_SECURE=true` on Vercel
3. Prefer non-default passwords in seed / Vercel env

## Fonts

UI uses self-hosted **Noto Sans** for Latin glyphs, with **Noto Sans Coptic** available for brand glyphs.
