# Nitin Sonawane Photography

A photojournalism portfolio and working archive for Dr. Nitin Sonawane: a public
editorial site, a protected studio CMS, and a Windows Server deployment recipe.

- **Frontend** — Next.js App Router, React, TypeScript, Tailwind CSS, Motion, Lucide
- **Backend** — NestJS, Mongoose, Swagger, JWT HTTP-only cookies, Sharp image pipeline
- **Database** — MongoDB (local Community server by default)
- **Hosting** — IIS + ARR reverse proxy, PM2 process manager, local disk uploads

The design language is warm alabaster and obsidian, with bronze accents, Cormorant
Garamond display type and Plus Jakarta Sans for interface text. Public pages are
server-rendered with ISR; the studio is a client-side application behind an
HTTP-only cookie session.

---

## Repository layout

```
.
├─ frontend/                 Next.js public site + /admin studio
│  ├─ src/app/               App Router pages (public and admin route groups)
│  ├─ src/components/        editorial, media and admin components
│  ├─ src/lib/               API client, types, navigation, SEO helpers
│  └─ public/                favicon, default Open Graph image
├─ backend/                  NestJS API
│  ├─ src/modules/           auth, users, media, categories, gallery-groups,
│  │                         photos, videos, bts, bio, inquiries, auto-replies,
│  │                         settings, stats, revalidate, health
│  ├─ src/database/seed/     idempotent demo seed and authored demo content
│  ├─ src/maintenance/       administrator password reset
│  ├─ scripts/               placeholder asset downloader
│  ├─ seed-assets/generated/ demo JPEGs (gitignored, ~10 MB)
│  └─ storage/uploads/       public derivatives + originals (gitignored)
├─ deploy/
│  ├─ web.config             IIS reverse proxy, 200 MB request ceiling
│  └─ scripts/               IIS setup, secrets, build & reload helpers
├─ docs/                     deployment and content operations guides
├─ ecosystem.config.cjs      PM2 processes for API and web
└─ package.json              npm workspaces and root scripts
```

---

## Local development

### 1. Requirements

- Node.js 22 LTS or newer (the project is built and tested on current Node)
- npm 10+
- MongoDB Community running on `127.0.0.1:27017`

### 2. Install dependencies

```powershell
npm install
```

### 3. Configure environment

```powershell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env.local
```

Generate strong secrets:

```powershell
.\deploy\scripts\new-secrets.ps1
```

Paste the generated values into `backend\.env` and `frontend\.env.local`.
`REVALIDATE_SECRET` must be identical in both files. `SETTINGS_ENCRYPTION_KEY`
must be 64 hex characters (32 bytes).

For local development the defaults in `backend\.env` are usable, but replace the
JWT secrets, revalidation secret and administrator password before exposing the
site. `NEXT_PUBLIC_SITE_URL` should be `http://localhost:3000` locally.

### 4. Add demo images and seed

The demo images are not committed. Download them once:

```powershell
npm run fetch-placeholders -w backend
```

Then seed MongoDB:

```powershell
npm run seed
```

The seed is **destructive**: it clears the archive collections, reprocesses all
demo images through Sharp (WebP, AVIF, thumbnails, LQIP, social crops), and
creates galleries, photographs, films, journals, the biography, inquiries,
auto-reply templates, settings and the administrator account.

Seed credentials (development only):

```
admin@nitinsonawanephotography.com
Studio!2026
```

Change the password before deployment:

```powershell
$env:ADMIN_PASSWORD = 'A-New-Strong-Password'
cd backend
npm run reset-admin -- admin@nitinsonawanephotography.com
```

Using the environment variable avoids Windows shells mangling characters such as
`!` in passwords. The script also accepts the password as a second argument, but
prefer the environment variable for anything containing shell metacharacters.

### 5. Run

```powershell
npm run dev
```

- Public site: <http://localhost:3000>
- Studio: <http://localhost:3000/admin>
- API: <http://127.0.0.1:4000/api>
- Swagger: <http://127.0.0.1:4000/api/docs>
- Health: <http://127.0.0.1:4000/api/health>

Next.js rewrites `/api/*` and `/uploads/*` to the API, so cookies, uploads and
CSV downloads are same-origin in development and production.

### Useful root scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Run API and web together with watch mode |
| `npm run build` | Compile backend and produce the Next.js production build |
| `npm run start` | Run both production builds locally |
| `npm run seed` | Reset and seed demo content (destructive) |
| `npm run typecheck` | Type-check both workspaces |
| `npm run fetch-placeholders -w backend` | Download the 36 demo JPEGs |
| `npm run reset-admin -w backend -- email "password"` | Create or reset an administrator |
| `npm run lint` | Alias for the type-check gate (no ESLint config) |

---

## What is included

### Public site

- **Home** — full-bleed hero, editorial introduction, gallery index, featured
  photographs, legacy strip, film and journal previews, contact call to action.
- **Galleries** — all series, then a per-series page with cover, introduction and
  photograph grid; individual photograph pages with story, caption, camera
  metadata, print edition notes and an inquiry link.
- **Photograph lightbox** — keyboard navigation, story panel, metadata, inquiry.
- **Video** — embedded YouTube/Vimeo films and uploaded files.
- **Bio** — long-form narrative, portrait, timeline, causes, exhibitions, press,
  awards and published work.
- **Behind the scenes** — journal index and article pages with contact-sheet
  galleries.
- **Contact** — validated inquiry form, optional WhatsApp link, automatic
  acknowledgment when SMTP is configured.
- **SEO** — per-page metadata, canonicals, Open Graph, Person/ImageGallery JSON-LD,
  sitemap, robots, blur placeholders and ISR.
- **Image protection** — optional right-click/drag deterrent controlled in
  Settings. It is a deterrent, not DRM.

### Studio (`/admin`)

- Dashboard counts, recent photographs, new inquiries, storage and placeholder
  totals.
- Photographs: batch upload (up to 20 files), filters, search, edit captions and
  stories, feature toggle, status changes, image replacement, delete.
- Galleries: covers, editorial introductions, ordering, visibility, SEO fields.
- Gallery Categories: broad groups that organise the public galleries index; each
  gallery can be assigned to one category.
- Video, behind-the-scenes journals and biography editing.
- Inquiries: status workflow, internal notes, auto-reply state, CSV export.
- Auto-reply templates with variable substitution.
- Settings: studio/contact details, social links, studio logo, home slider,
  WhatsApp, image protection, default SEO, SMTP credentials (encrypted at rest,
  write-only) and SMTP test.

### Media pipeline

Uploads are stored under `backend/storage/uploads`:

```
storage/uploads/
├─ originals/     archived originals, never web-served
├─ public/
│  └─ photos/<uuid>/   thumb, display, full, AVIF, social, LQIP
└─ temp/          transient Multer files
```

Only the `public` tree is exposed at `/uploads`. Originals are kept for archival
and future reprocessing.

---

## Demo content warning

The seeded photographs, galleries, journals, biography and press history are
**placeholders**. The images are random stock photographs from `picsum.photos`,
not the photographer's work, and every seeded record carries
`isPlaceholder: true`. Replace all content, captions, credits, biography details
and press claims with verified material before launch.

See [docs/CONTENT-AND-OPERATIONS.md](docs/CONTENT-AND-OPERATIONS.md) for the
replacement workflow.

---

## Deployment

Windows Server deployment uses IIS as a reverse proxy in front of two PM2
processes. iisnode is deliberately not used.

- [docs/WINDOWS-DEPLOYMENT.md](docs/WINDOWS-DEPLOYMENT.md) — prerequisites,
  IIS/ARR setup, PM2 service, TLS, permissions, smoke tests, backups and
  troubleshooting.
- `deploy/web.config` — routes `/api` and `/uploads` directly to NestJS and all
  other traffic to Next.js, with a 200 MB request limit.
- `ecosystem.config.cjs` — PM2 definitions for `ns-api` (port 4000) and `ns-web`
  (port 3000).
- `deploy/scripts/setup-iis.ps1` — creates the app pool and site, enables ARR and
  deploys `web.config`.
- `deploy/scripts/deploy.ps1` — installs, builds and reloads both processes.

---

## Notes and constraints

- The seed script compiles with `tsc` before running. `tsx`/esbuild does not emit
  the decorator metadata required by `@nestjs/mongoose`, so do not switch it back.
- Seeding refuses to run when `NODE_ENV=production` unless `-- --force` is passed.
- Production cookies are `secure`; the site must be served over HTTPS or the
  studio login will appear to succeed and immediately redirect back to login.
- `MAX_UPLOAD_MB` defaults to 40 per file. Batch upload accepts up to 20 files;
  IIS is configured for 200 MB per request.
- Only ports 80 and 443 should be public. Keep 3000, 4000 and 27017 bound to
  loopback or blocked by the firewall.
