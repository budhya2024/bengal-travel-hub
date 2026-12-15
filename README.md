# Bengal Traveller Hub

Car rental enquiry website + admin panel, built with **Next.js 16 (App Router, Cache Components)**, **PostgreSQL** and **Drizzle ORM**.

- Public site: fleet, car details, blog, about, contact, policies — all content is managed from the admin panel and stored in Postgres.
- Leads: booking enquiries, contact messages and newsletter subscriptions are saved to the database and (in production) emailed to the travel desk.
- Admin panel (`/admin`): database-backed sessions, content editing with auto-save, lead management, image uploads (ImageKit or Cloudflare R2), password change.

## Architecture

| Area | Where |
| --- | --- |
| DB schema & migrations | `lib/server/db/schema.ts`, `drizzle/` |
| Content reads (cached with `use cache` + tag) | `lib/server/content.ts` |
| Content writes / seed / reset | `lib/server/contentStore.ts`, `scripts/seed.ts` |
| Leads | `lib/server/leads.ts` |
| Auth (scrypt + DB sessions, httpOnly cookie) | `lib/server/auth.ts`, `lib/server/password.ts`, `proxy.ts` |
| Validation (zod) | `lib/server/validation.ts` |
| Image storage (ImageKit / R2) | `lib/server/storage.ts` |
| Email (SMTP, production only) | `lib/server/mailer.ts` |
| Env validation | `lib/server/env.ts`, `instrumentation.ts` |
| Client data layer | `lib/adminStore.ts` (`useSiteData`, `AdminDataProvider`, API helpers) |

### API routes

| Method & path | Purpose |
| --- | --- |
| `POST /api/enquiries` | Booking enquiry (hero form, booking modal, car page) |
| `POST /api/contact` | Contact form |
| `POST /api/subscribe` | Newsletter (footer, blog sidebar) — idempotent |
| `GET /api/health` | Liveness + DB check |
| `POST /api/admin/auth/login` · `logout` | Sign in / out |
| `GET /api/admin/auth/session` | Current admin |
| `POST /api/admin/auth/password` | Change password (signs out other sessions) |
| `GET /api/admin/data` | All content + leads for the admin panel |
| `PUT /api/admin/content/:section` | Save a section: `cars`, `blogPosts`, `services`, `processSteps`, `routes`, `trustStats`, `faqs`, `about`, `contact`, `policies` |
| `POST /api/admin/content/reset` | Restore default content (leads untouched) |
| `PATCH/DELETE /api/admin/leads/:kind/:ref` | Update status / delete one lead (`enquiries`, `contactMessages`, `subscribers`) |
| `DELETE /api/admin/leads/:kind` | Bulk delete `{ refs: [...] }` |
| `POST /api/admin/upload` | Image upload (`multipart/form-data`: `file`, `folder`) |

Public endpoints are rate limited per IP; admin endpoints require a valid session, reject cross-site requests and validate every payload.

## Local development

Requirements: Node.js ≥ 20.9, PostgreSQL ≥ 14.

```bash
npm ci
cp .env.example .env.local      # then edit DATABASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD …
npm run db:migrate              # create tables
npm run db:seed -- --email you@example.com --password 'your-strong-pass'   # default content + first admin
npm run dev
```

Open http://localhost:3000 and sign in at http://localhost:3000/admin/login.

In development, emails are **not sent** — they are logged to the console. Image uploads need `IMAGE_PROVIDER` and its credentials even locally.

### Useful scripts

| Script | What it does |
| --- | --- |
| `npm run db:generate` | Create a new migration after editing `schema.ts` |
| `npm run db:migrate` | Apply pending migrations |
| `npm run db:seed -- --email <email> --password <password>` | Seed content if empty + create that admin (falls back to `ADMIN_EMAIL`/`ADMIN_PASSWORD` in the env when the options are left out) |
| `npm run db:seed -- --email <email> --password <new> --reset-admin-password` | Reset an admin's password (signs out their sessions) |
| `npm run db:seed -- --help` | List all seed options |
| `npm run db:seed -- --reset-content` | Overwrite all website content with defaults (leads kept) |
| `npm run email:test -- --to you@example.com` | Send one real test email through Resend/SMTP (works in development; defaults to `ADMIN_NOTIFY_EMAIL`) |
| `npm run images:cleanup` | Delete uploaded images no content uses (e.g. uploads abandoned without saving) that are older than 24 h (`-- --dry-run` to preview, `-- --min-age-hours N` to change the age) |
| `npm run images:migrate` | Upload car/blog images that still point at local `/images/...` files to the image provider and update the database (`-- --dry-run` to preview). Run it after seeding or "Reset Defaults", which restore the local paths. |
| `npm run db:studio` | Browse the database |
| `npm run typecheck` / `npm run lint` | Static checks |

### Image storage

Uploaded images are deleted from ImageKit/R2 as soon as the website content no
longer uses them: removing a photo from a car, deleting a car or blog post,
replacing a cover, or **Reset Defaults** (the defaults use the local
`/images/...` files, so all uploaded copies are removed; run
`npm run images:migrate` afterwards to host the defaults again). An image shared
by several records is kept until none of them use it. Only files inside this
site's upload folders (`IMAGEKIT_FOLDER` / `R2_KEY_PREFIX` + `cars/`, `blog/`)
are ever deleted. Deletion runs after the save responds and never blocks it;
failures are logged.

## Testing

```bash
createdb bengal_travel_hub_test       # once: tests never touch your dev database
createdb bengal_travel_hub_e2e_test   # once: separate database for browser tests
npm test                          # unit + integration (Vitest)
npm run test:e2e                  # browser tests (Playwright, production build)
npm run test:all                  # typecheck + lint + all of the above
```

The test database is `TEST_DATABASE_URL`, or your `DATABASE_URL` with `_test`
appended to the database name; browser tests use `E2E_DATABASE_URL` or the same
name ending in `_e2e_test`. Migrations are applied automatically.

| Layer | Location | What it covers |
| --- | --- | --- |
| Unit | `tests/unit` | validation schemas, password hashing, rate limiter, env checks, mailer (mocked SMTP), image storage (ImageKit + R2 mocked), HTTP helpers/CSRF, admin store sync logic, blog HTML parser, chart data |
| Integration | `tests/integration` | content store, leads, sessions and password change against real PostgreSQL |
| End-to-end | `e2e` | every public page and form, admin login/logout/password, every admin editor and its effect on the public site, uploads, emails, API security |

The e2e run builds the app into `.next-e2e` (your `.next` is untouched), starts
it on port 3100, and starts local fakes for Cloudflare R2 (port 3201) and SMTP
(port 2526), so uploads and emails are exercised end-to-end without real
credentials. A failed run leaves traces and screenshots in `test-results/`;
`npx playwright show-report` opens the HTML report.

## Production deployment (Linux VPS)

1. **Install** Node.js 20+ (LTS), PostgreSQL, nginx (or Caddy) and a process manager (PM2 or systemd).
2. **Database**: create a database and user, e.g.
   ```sql
   CREATE USER bth WITH PASSWORD '…';
   CREATE DATABASE bengal_traveller_hub OWNER bth;
   ```
3. **Environment**: create `.env.production` (or set variables in PM2/systemd) from `.env.example`. In production these are **required** and checked at startup:
   `DATABASE_URL`, `IMAGE_PROVIDER` (+ its ImageKit or R2 keys), `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`, `ADMIN_NOTIFY_EMAIL`. Also set `SITE_URL`.
4. **Build & migrate** (the build reads content from the database, so it must be reachable):
   ```bash
   npm ci
   npm run db:migrate
   npm run db:seed -- --email you@example.com --password 'strong-pass'   # first deploy only
   npm run images:migrate   # first deploy only: move default images to ImageKit/R2
   npm run build
   ```
5. **Run** a single instance (the content cache and the rate limiter live in process memory):
   ```bash
   pm2 start npm --name bengal-traveller-hub -- start   # PORT=3000 by default
   pm2 save
   ```
   Use PM2 *fork* mode (not cluster). For multiple instances you would need a shared cache handler and Redis rate limiting.
6. **Reverse proxy** (nginx) with HTTPS (Let's Encrypt):
   ```nginx
   server {
     server_name bengaltravellerhub.com;
     client_max_body_size 10m;           # image uploads
     location / {
       proxy_pass http://127.0.0.1:3000;
       proxy_set_header Host $host;
       proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
       proxy_set_header X-Forwarded-Proto $scheme;
       proxy_set_header X-Real-IP $remote_addr;
     }
   }
   ```
   Admin cookies are `Secure` in production, so the site must be served over HTTPS.
7. **Health check**: `GET /api/health` returns `200` when the app and database are up.

### Updating

```bash
git pull && npm ci && npm run db:migrate && npm run build && pm2 restart bengal-traveller-hub
```

### Backups

Back up PostgreSQL regularly, e.g. a nightly cron:
`pg_dump -Fc bengal_traveller_hub > /backups/bth-$(date +%F).dump`

## Notes

- Content edits in the admin panel are live immediately: each save expires the `site-content` cache tag.
- Testimonials, the social links and the blog sidebar's "popular tags" have no admin module and stay static in code.
- With Cache Components, a car/blog URL that doesn't exist (or was just hidden) may first render the not-found page with a `noindex` tag under HTTP 200 (streamed shell); later requests return 404.
