# Streecha Ukrainian Kitchen — Website

> **Стріча** (Ukrainian for "a meeting") — a church-basement kitchen in the East Village serving homemade Ukrainian food, cooked with love by community volunteers.

**Address:** 33 E 7th St, New York, NY 10003 · **Hours:** Friday–Sunday only · **Payment:** Cash + Card (Stripe)

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [Environment Variables](#environment-variables)
- [Database](#database)
- [Authentication & Roles](#authentication--roles)
- [Payments & Invoicing](#payments--invoicing)
- [Legal Pages](#legal-pages)
- [Security](#security)
- [SEO](#seo)
- [Performance](#performance)
- [Analytics](#analytics)
- [Monitoring & Error Tracking](#monitoring--error-tracking)
- [Backup & Recovery](#backup--recovery)
- [Deployment](#deployment)
- [CI/CD Pipeline](#cicd-pipeline)
- [Rollback](#rollback)

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 13.5 (App Router) + TypeScript |
| Styling | TailwindCSS + shadcn/ui + Framer Motion |
| Backend | Next.js API routes + Prisma ORM |
| Database | PostgreSQL (Supabase) — 15 tables, RLS enabled |
| Auth | NextAuth.js (credentials + OAuth + 2FA) |
| Payments | Stripe (checkout, webhooks, refunds) |
| Invoicing | jsPDF (auto-generated PDF invoices) |
| Hosting | Vercel (frontend) · Supabase (DB + Storage) |
| CI/CD | GitHub Actions → auto-deploy on push to `main` |
| Monitoring | UptimeRobot (uptime) · Sentry (errors) · Vercel Analytics (performance) |

---

## Project Structure

```
streecha/
├── app/                          # Next.js App Router
│   ├── (public)/                 # Public-facing pages
│   │   ├── page.tsx              # Home (hero, dishes, story, reviews)
│   │   ├── menu/                 # Menu with ordering
│   │   ├── story/                # About / our story
│   │   ├── gallery/              # Photo gallery
│   │   ├── reviews/              # Customer reviews
│   │   ├── visit/                # Location + map
│   │   ├── blog/                 # Blog list + [slug]
│   │   └── legal/[slug]/         # Dynamic legal pages
│   ├── admin/                    # Admin dashboard (guarded)
│   │   ├── page.tsx              # Dashboard with stats + analytics
│   │   ├── menu/                 # Menu management
│   │   ├── orders/               # Order management
│   │   ├── reviews/              # Review moderation
│   │   ├── blog/                 # Blog management
│   │   ├── locations/            # Location management
│   │   ├── users/                # User management
│   │   ├── legal/                # Legal page editor
│   │   └── settings/             # Site settings
│   ├── checkout/                 # Stripe checkout success/cancel
│   ├── api/                      # API routes (18 endpoints)
│   │   ├── auth/                 # NextAuth + signup + 2FA + reset
│   │   ├── menu/                 # Menu CRUD
│   │   ├── orders/               # Order CRUD
│   │   ├── reviews/             # Review CRUD
│   │   ├── blog/                 # Blog CRUD
│   │   ├── locations/            # Location CRUD
│   │   ├── checkout/             # Stripe checkout
│   │   ├── webhooks/stripe/      # Stripe webhook handler
│   │   ├── invoices/             # Invoice retrieval
│   │   ├── refunds/              # Stripe refunds (admin)
│   │   ├── legal/                # Legal page CRUD
│   │   ├── notifications/        # Notification CRUD
│   │   ├── search/               # Full-text search
│   │   ├── recommendations/     # AI-powered recommendations
│   │   ├── stats/                # Dashboard analytics
│   │   ├── settings/             # Site settings
│   │   ├── users/                # User management
│   │   └── versions/             # Content versioning
│   ├── layout.tsx                # Root layout (fonts, providers, SEO)
│   ├── globals.css               # Tailwind + brand tokens
│   ├── sitemap.ts               # Auto-generated sitemap.xml
│   ├── robots.ts                 # robots.txt
│   ├── manifest.ts               # PWA manifest
│   ├── not-found.tsx             # Custom 404
│   ├── global-error.tsx          # Custom 500
│   ├── forbidden.tsx             # Custom 403
│   └── maintenance.tsx           # Maintenance page
│
├── components/
│   ├── brand/                    # Logo + splash screen
│   ├── interaction/             # Cursor, reveal, theme toggle, cookie consent, top loading bar
│   ├── layout/                   # Navbar + footer
│   ├── providers/                # Theme, smooth scroll, auth, analytics
│   ├── sections/                 # Hero, reviews carousel, map, recommended items
│   ├── seo/                      # JSON-LD structured data
│   ├── admin/                    # Admin widgets (stat cards, data table, analytics)
│   └── ui/                       # shadcn/ui primitives + skeleton loaders
│
├── lib/
│   ├── api/
│   │   ├── middleware.ts         # Auth, role checks, rate limiting
│   │   ├── responses.ts         # JSON response helpers
│   │   ├── validation.ts        # Zod schemas
│   │   ├── sanitize.ts           # Input sanitization (XSS prevention)
│   │   └── services/             # Business logic (12 services)
│   ├── auth.ts                   # NextAuth config
│   ├── prisma.ts                 # PrismaClient singleton
│   ├── monitoring.ts             # Error tracking (Sentry-ready)
│   ├── constants/                # Site info, menu data, reviews
│   └── types/                    # Shared types
│
├── prisma/
│   └── schema.prisma             # Full schema: 15 models
│
├── supabase/
│   ├── migrations/               # 6 SQL migrations
│   └── functions/                # Edge functions (telegram-notify)
│
├── scripts/
│   └── backup-db.sh              # Database backup script
│
├── .github/workflows/ci.yml      # CI/CD pipeline
├── monitoring.example.json       # Monitoring config template
├── .env.example                  # All required env vars
├── netlify.toml                  # Netlify config (alternative hosting)
└── tailwind.config.ts            # Brand palette + fonts + shadows
```

---

## Quick Start

```bash
# 1. Clone the repository
git clone <repo-url> && cd streecha

# 2. Install dependencies
npm install --legacy-peer-deps

# 3. Copy environment variables
cp .env.example .env

# 4. Fill in .env (see Environment Variables below)

# 5. Generate Prisma client
npx prisma generate

# 6. Start the dev server
npm run dev
```

The site will be available at `http://localhost:3000`.

---

## Environment Variables

All variables are listed in `.env.example`. Copy it to `.env` and fill in real values. **Never commit `.env`.**

### Required for basic operation

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string (from Supabase) |
| `NEXTAUTH_SECRET` | Random secret for JWT signing (`openssl rand -base64 32`) |
| `NEXTAUTH_URL` | Site URL (`http://localhost:3000` in dev) |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key (client-safe) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server only) |
| `TWO_FACTOR_ENCRYPTION_KEY` | Key for encrypting 2FA TOTP secrets |

### Optional — Payments (Stripe)

| Variable | Description |
|---|---|
| `STRIPE_SECRET_KEY` | Stripe API secret key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key (client-safe) |

### Optional — OAuth

| Variable | Description |
|---|---|
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google OAuth credentials |
| `FACEBOOK_CLIENT_ID` / `FACEBOOK_CLIENT_SECRET` | Facebook OAuth credentials |

### Optional — Email

| Variable | Description |
|---|---|
| `SMTP_HOST` / `SMTP_PORT` | SMTP server for transactional email |
| `SMTP_USER` / `SMTP_PASSWORD` | SMTP credentials |
| `SMTP_FROM` | From address for emails |

### Optional — Analytics

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Google Analytics 4 ID (G-XXXXXXXXXX) |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` | Plausible analytics domain |

### Optional — Monitoring & CI/CD

| Variable | Description |
|---|---|
| `SENTRY_DSN` | Sentry error tracking DSN |
| `SLACK_WEBHOOK_URL` | Slack webhook for alerts |
| `VERCEL_TOKEN` | Vercel deploy token (for GitHub Actions) |
| `VERCEL_PROJECT_ID` / `VERCEL_ORG_ID` | Vercel project config |

---

## Database

The database is PostgreSQL hosted on Supabase with 15 tables:

| Table | Purpose | RLS |
|---|---|---|
| users | Accounts with roles, 2FA, password reset | Owner-scoped |
| accounts | OAuth provider links | Owner-scoped |
| sessions | NextAuth sessions | Owner-scoped |
| verification_tokens | Email verification | Enabled |
| menu_items | Restaurant menu (25 seeded) | Public read, staff write |
| orders | Customer orders | Owner + staff |
| order_items | Line items with price snapshots | Owner + staff |
| reviews | Moderated reviews | Public read approved, staff moderate |
| locations | Restaurant locations | Public read, staff write |
| blog_posts | Blog content | Public read published, staff write |
| notifications | User notifications | Owner-scoped |
| admin_settings | Site-wide settings | Admin only |
| content_versions | Content version history | Admin only |
| invoices | PDF invoices linked to orders | Owner + staff |
| legal_pages | Editable legal content | Public read, admin write |
| payment_intents | Stripe payment tracking | Owner + staff |
| audit_logs | Security audit trail | Admin only |

Migrations are in `supabase/migrations/`. Apply via the Supabase MCP tools or Supabase dashboard.

---

## Authentication & Roles

- **Email/password** — bcrypt hashed (12 rounds)
- **OAuth** — Google + Facebook (optional)
- **2FA** — TOTP (RFC 6238), encrypted at rest
- **Password reset** — token-based, 1-hour expiry
- **Roles** — admin, staff, customer (enforced via JWT + API middleware)
- **Rate limiting** — in-memory per-IP (sign-up: 5/min, orders: 10/min, reviews: 5/min)

---

## Payments & Invoicing

- **Stripe Checkout** — secure hosted checkout for card payments
- **Webhooks** — `/api/webhooks/stripe` handles payment confirmation, refunds, and failures
- **Auto-invoicing** — PDF invoices generated via jsPDF on payment confirmation, uploaded to Supabase Storage
- **Refunds** — admin-only endpoint at `/api/refunds`
- **Test mode** — Stripe test keys work out of the box; no real charges

To enable: add `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` to `.env`.

---

## Legal Pages

Four legal pages are seeded in the database and editable from the admin panel at `/admin/legal`:

- Privacy Policy (`/legal/privacy-policy`)
- Terms of Service (`/legal/terms-of-service`)
- Refund & Return Policy (`/legal/refund-policy`)
- Cookie Policy (`/legal/cookie-policy`)

Content is stored as Markdown and rendered on the public pages.

---

## Security

- **Security headers** — CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy
- **Input sanitization** — HTML stripping, XSS prevention via `lib/api/sanitize.ts`
- **SQL injection** — Prisma ORM with parameterized queries throughout
- **CSRF** — NextAuth JWT-based auth, no cookie-based CSRF vectors
- **Rate limiting** — per-IP in-memory limiter on auth and order endpoints
- **Audit logs** — `audit_logs` table tracks admin actions with IP addresses
- **Cookie consent** — GDPR-style banner, analytics only loaded after consent

---

## SEO

- **Meta tags** — comprehensive per-page metadata with title templates
- **Open Graph** — full OG tags for social sharing
- **JSON-LD** — Restaurant schema with address, hours, ratings, cuisine
- **sitemap.xml** — auto-generated at `/sitemap.xml`
- **robots.txt** — allows public pages, blocks admin/api
- **PWA manifest** — at `/manifest.webmanifest`

---

## Performance

- **Image optimization** — AVIF/WebP via next/image with 24h cache TTL
- **CDN headers** — immutable cache for `/_next/static/` assets
- **ISR** — pages revalidate every hour for fresh content
- **Code splitting** — Leaflet map dynamically imported
- **Skeleton loaders** — shimmer animations for async content
- **Top loading bar** — visual feedback on route changes
- **Smooth scrolling** — Lenis with reduced-motion support
- **Font optimization** — Google Fonts with `display: swap`

---

## Analytics

- **Google Analytics 4** — loaded after cookie consent, IP anonymized
- **Plausible** — privacy-friendly alternative, also consent-gated
- **Admin dashboard** — analytics widget showing page views, visitors, conversions

---

## Monitoring & Error Tracking

### Uptime Monitoring
Configure at [UptimeRobot](https://uptimerobot.com) or [BetterStack](https://betterstack.com):
- Monitor URL: `https://streecha.example.com`
- Check interval: 60 seconds
- Alert email: `admin@streecha.example.com`

### Error Tracking (Sentry)
1. Create a project at [sentry.io](https://sentry.io)
2. `npm install @sentry/nextjs`
3. Set `SENTRY_DSN` in `.env`
4. Run `npx @sentry/wizard@latest -i nextjs` to configure

### Performance Monitoring
- Vercel Analytics + Speed Insights (auto-enabled on Vercel)
- Google PageSpeed Insights for LCP/CLS/INP tracking

See `monitoring.example.json` for the full configuration template.

---

## Backup & Recovery

### Automated Daily Backups
```bash
# Schedule via cron (runs at 2 AM daily):
0 2 * * * /path/to/scripts/backup-db.sh
```

The backup script:
- Exports the database to a compressed SQL file
- Stores backups in `./backups/`
- Retains backups for 30 days (max 10 files)
- Requires `DATABASE_URL` in `.env` and `pg_dump` installed

### Manual Backup
```bash
./scripts/backup-db.sh
```

### Rollback
- **Code rollback** — via Vercel dashboard or CLI:
  ```bash
  vercel ls              # list deployments
  vercel promote <url>   # rollback to previous deployment
  ```
- **Database rollback** — restore from a backup file:
  ```bash
  gunzip -c backups/streecha_backup_YYYYMMDD_HHMMSS.sql.gz | psql "$DATABASE_URL"
  ```

---

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import the repository at [vercel.com/new](https://vercel.com/new)
3. Add all environment variables (from `.env.example`) in Vercel project settings
4. Deploy — Vercel auto-detects Next.js

### Custom Domain
1. In Vercel dashboard → Settings → Domains
2. Add your domain (e.g., `streecha.example.com`)
3. Add the DNS records Vercel provides to your domain registrar
4. Wait for DNS propagation (usually 5-30 minutes)

### Environments
- **Production** — auto-deploys on push to `main` branch
- **Staging** — auto-deploys on push to `staging` branch
- **Preview** — auto-deploys on every pull request

---

## CI/CD Pipeline

The GitHub Actions workflow (`.github/workflows/ci.yml`) runs on every push and PR:

1. **Build** — installs deps, generates Prisma client, typechecks, lints, builds
2. **Deploy Staging** — on push to `staging` branch, deploys to Vercel staging
3. **Deploy Production** — on push to `main` branch, deploys to Vercel production

### Required GitHub Secrets

| Secret | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `NEXTAUTH_SECRET` | NextAuth JWT secret |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service key |
| `VERCEL_TOKEN` | Vercel deploy token |
| `VERCEL_PROJECT_ID` | Vercel project ID |
| `VERCEL_ORG_ID` | Vercel org ID |

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript type checking |
| `npx prisma generate` | Generate Prisma client |
| `./scripts/backup-db.sh` | Database backup |

---

## License

This project is proprietary. All rights reserved.
