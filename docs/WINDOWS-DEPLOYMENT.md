# Windows Server deployment

This is the production recipe for Nitin Sonawane Photography on Windows Server
2019/2022/2025 with IIS. The public site and API are separate Node processes
managed by PM2; IIS terminates TLS and reverse-proxies requests.

```
Internet
   │  80 / 443
   ▼
IIS + URL Rewrite + ARR
   ├─ /api/*      ──► 127.0.0.1:4000  NestJS (PM2: ns-api)
   ├─ /uploads/*  ──► 127.0.0.1:4000  NestJS static media
   └─ everything  ──► 127.0.0.1:3000  Next.js (PM2: ns-web)
                         │
                         └── MongoDB 127.0.0.1:27017
```

No iisnode. No application pool running Node. IIS only serves `web.config` and
proxies traffic.

---

## 1. Prerequisites

| Component | Version / notes |
| --- | --- |
| Windows Server | 2019, 2022 or 2025 |
| IIS | Web Server (IIS) role with Static Content and Management Tools |
| URL Rewrite | 2.1 |
| Application Request Routing | ARR 3.0, proxy enabled |
| Node.js | 22 LTS or newer (64-bit MSI) |
| PM2 | Installed globally with npm |
| MongoDB | Community Server 7/8, running as a Windows service |
| Git | Optional; required only if deploying by clone |

Install IIS roles:

```powershell
Install-WindowsFeature Web-Server, Web-Mgmt-Tools, Web-Static-Content, Web-Http-Errors, Web-Http-Logging
```

Install URL Rewrite and ARR from Microsoft downloads, then verify:

```powershell
Get-Command appcmd.exe
Test-Path "HKLM:\SOFTWARE\Microsoft\IIS Extensions\Application Request Routing"
```

Enable the ARR proxy at the server level (required once):

```powershell
appcmd set config /section:system.webServer/proxy /enabled:true
```

If ARR is installed but the section is missing, restart IIS Manager or the
server. The `deploy\scripts\setup-iis.ps1` script performs this check for you.

---

## 2. Directory layout

Recommended layout on the server:

```
D:\inetpub\nitin-sonawane\
├─ app\                       repository checkout / deployment
│  ├─ backend\
│  ├─ frontend\
│  ├─ deploy\
│  ├─ ecosystem.config.cjs
│  └─ package.json
├─ site\                      IIS physical path
│  └─ web.config
├─ storage\                   optional: UPLOAD_DIR outside the app
│  ├─ originals\
│  ├─ public\
│  └─ temp\
├─ logs\                      PM2 logs
└─ backups\
```

Keeping uploads outside the application directory makes deployments and backups
safer. Set `UPLOAD_DIR=D:/inetpub/nitin-sonawane/storage/uploads` in
`backend\.env`; the API creates the subdirectories on startup.

The IIS site root must contain **only** `web.config`. Do not point IIS at
`frontend\public` or at the repository root.

---

## 3. Accounts and permissions

PM2 runs the Node processes under the Windows account that starts PM2. Choose one
account and stay consistent:

- A dedicated local user such as `svc-photosite`, or
- The built-in service account used by your PM2 service wrapper.

Grant that account:

| Path | Permission |
| --- | --- |
| `D:\inetpub\nitin-sonawane\app` | Read & execute |
| `D:\inetpub\nitin-sonawane\storage` | Modify |
| `D:\inetpub\nitin-sonawane\logs` | Modify |
| `D:\inetpub\nitin-sonawane\site` | Read & execute |
| MongoDB | Network access to 127.0.0.1:27017 |

The IIS application pool identity only needs read access to the site root and
`web.config`. It does not write uploads, because uploads are handled by NestJS.

If MongoDB runs on the same machine, bind it to `127.0.0.1` and enable
authentication for production. Put the credentialed connection string in
`MONGODB_URI`.

---

## 4. Node, PM2 and MongoDB

### Node.js

Install the 64-bit Node.js LTS MSI. Confirm the service account can run:

```powershell
node --version
npm --version
```

### PM2

```powershell
npm install -g pm2
pm2 --version
```

PM2 does not provide a native Windows service through `pm2 startup` (that command
is Linux-only). Use a maintained wrapper such as **pm2-installer** to register
PM2 as a Windows service, or run PM2 under NSSM/Task Scheduler. Whichever method
you choose, the service must start in the repository root so it can read
`ecosystem.config.cjs`, and it must preserve the PM2 home directory so
`pm2 save`/`pm2 resurrect` work.

Verify after a reboot:

```powershell
pm2 status
pm2 logs --lines 50
```

### MongoDB

Install MongoDB Community as a Windows service bound to loopback:

```yaml
# C:\Program Files\MongoDB\Server\<version>\bin\mongod.cfg
net:
  bindIp: 127.0.0.1
  port: 27017
storage:
  dbPath: D:\MongoDB\data
systemLog:
  destination: file
  path: D:\MongoDB\log\mongod.log
security:
  authorization: enabled
```

Create a database user and use a connection string such as:

```
mongodb://photosite:<password>@127.0.0.1:27017/nitin_sonawane_photography?authSource=nitin_sonawane_photography
```

---

## 5. Environment configuration

Copy the examples and edit them on the server:

```powershell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env.local
.\deploy\scripts\new-secrets.ps1
```

### `backend\.env`

Required production values:

```ini
NODE_ENV=production
PORT=4000
MONGODB_URI=mongodb://...
SITE_URL=https://nitinsonawanephotography.com

JWT_ACCESS_SECRET=<48+ random bytes, hex>
JWT_REFRESH_SECRET=<different 48+ random bytes, hex>
JWT_ACCESS_TTL=20m
JWT_REFRESH_TTL=7d

ADMIN_EMAIL=admin@nitinsonawanephotography.com
ADMIN_NAME=Nitin Sonawane
ADMIN_PASSWORD=<only needed for seeding/reset>

UPLOAD_DIR=D:/inetpub/nitin-sonawane/storage/uploads
MAX_UPLOAD_MB=40

REVALIDATE_URL=http://127.0.0.1:3000/revalidate
REVALIDATE_SECRET=<shared with frontend>
SETTINGS_ENCRYPTION_KEY=<64 hex characters>

SMTP_HOST=
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
SMTP_FROM_EMAIL=
SMTP_FROM_NAME=Nitin Sonawane Photography

BCRYPT_ROUNDS=12
```

SMTP can also be configured in **Studio → Settings**; values stored there are
encrypted with AES-256-GCM using `SETTINGS_ENCRYPTION_KEY` and are never returned
by the API. The environment values are only a fallback.

### `frontend\.env.local`

```ini
API_INTERNAL_URL=http://127.0.0.1:4000
NEXT_PUBLIC_SITE_URL=https://nitinsonawanephotography.com
REVALIDATE_SECRET=<same value as backend>
```

Notes:

- `API_INTERNAL_URL` is read by `next.config.ts` when the build creates rewrites.
  It must be present **at build time**; changing it later requires a rebuild.
- `NEXT_PUBLIC_SITE_URL` is compiled into metadata, canonicals, JSON-LD and the
  sitemap. Set the final HTTPS origin before building.
- `REVALIDATE_SECRET` is read at runtime by the revalidation route.
- Do not commit either file.

### Secrets

Generate and store:

```powershell
# 32-byte settings key
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# JWT / revalidation secrets
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Back up the settings key separately from the database: without it, stored SMTP
passwords cannot be decrypted. Losing it only forces re-entering SMTP credentials.

---

## 6. Build and first seed

```powershell
cd D:\inetpub\nitin-sonawane\app
npm ci
npm run build
```

### Demo content only

A fresh installation can be seeded with demo content:

```powershell
npm run fetch-placeholders -w backend
npm run seed
```

The seed deletes archive collections and replaces them. It refuses to run with
`NODE_ENV=production` unless forced:

```powershell
npm run seed -- --force
```

Never run it on a live archive.

### Real content

For a production site, skip the demo seed. Create the first administrator:

```powershell
$env:ADMIN_PASSWORD = 'A-Long-Unique-Password'
cd backend
npm run reset-admin -- admin@nitinsonawanephotography.com
```

Then create galleries, upload photographs, author the biography and configure
settings in the studio. The site can run with an empty archive; public pages show
empty states. Prefer the environment variable over a command-line password when
the value contains `!`, `$` or other shell metacharacters.

---

## 7. IIS configuration

Run PowerShell **as Administrator**:

```powershell
cd D:\inetpub\nitin-sonawane\app
.\deploy\scripts\setup-iis.ps1 `
  -HostName nitinsonawanephotography.com `
  -PhysicalPath D:\inetpub\nitin-sonawane\site
```

What the script does:

1. Verifies ARR and enables the proxy.
2. Creates an unmanaged, always-running application pool.
3. Copies `deploy\web.config` to the site root (backing up an existing file).
4. Creates the site and HTTP binding, and an HTTPS binding if one is absent.

Then:

1. Open **IIS Manager → Sites → NitinSonawanePhotography → Bindings**.
2. Edit the HTTPS binding and select the TLS certificate (SNI enabled).
3. Add `www` or additional host headers if required.
4. Run `iisreset` if bindings were changed manually.

The site root `web.config` is the routing contract:

```xml
/api/*      → http://127.0.0.1:4000/api/*
/uploads/*  → http://127.0.0.1:4000/uploads/*
everything  → http://127.0.0.1:3000/*
```

The catch-all rule is last and `stopProcessing="true"` prevents fall-through.
The 200 MB request limit is set under `system.webServer/security/requestFiltering`
and must stay above `MAX_UPLOAD_MB × number of files per batch`.

### HTTPS and cookies

Production cookies are `httpOnly`, `sameSite=lax` and `secure`. If the site is
served over plain HTTP, the browser will not store the session and the studio
will bounce between `/admin` and `/admin/login`. Terminate TLS at IIS and use the
final HTTPS `SITE_URL` and `NEXT_PUBLIC_SITE_URL`.

---

## 8. Start the applications

From the repository root:

```powershell
pm2 startOrReload ecosystem.config.cjs --update-env
pm2 save
pm2 status
pm2 logs --lines 50
```

Expected processes:

| Name | Port | Working directory |
| --- | --- | --- |
| `ns-api` | 4000 | `backend` |
| `ns-web` | 3000 | `frontend` |

Test locally on the server before touching IIS:

```powershell
curl.exe http://127.0.0.1:4000/api/health
curl.exe -I http://127.0.0.1:3000/
```

Then through IIS:

```powershell
curl.exe https://nitinsonawanephotography.com/api/health
curl.exe -I https://nitinsonawanephotography.com/
```

For subsequent deployments use:

```powershell
.\deploy\scripts\deploy.ps1
```

The script refuses to reload if the build fails, so the previous build keeps
running. It does not run the destructive seed unless `-Seed` is passed.

---

## 9. Firewall

Expose only:

| Port | Direction | Purpose |
| --- | --- | --- |
| 80 | inbound | HTTP (redirect to HTTPS at IIS) |
| 443 | inbound | HTTPS |

Block inbound 3000, 4000 and 27017 from everything except local administration.
The Node processes bind to `0.0.0.0` for compatibility but IIS only proxies from
loopback; the firewall must enforce that isolation.

Optional HTTPS redirect in IIS Manager: **URL Rewrite → Add Rule → Blank Rule**
or install the HTTP Redirect feature and enable *Redirect requests to this
destination* with `https://{host}{request_uri}` on the HTTP binding.

---

## 10. Smoke-test checklist

Run through this after the first deployment and after every upgrade.

```powershell
$base = "https://nitinsonawanephotography.com"
foreach ($path in @("/", "/galleries", "/video", "/bio", "/behind-the-scenes", "/contact", "/admin/login", "/sitemap.xml", "/robots.txt")) {
  $code = curl.exe -s -o NUL -w "%{http_code}" ($base + $path)
  "$code  $path"
}
```

- [ ] `/api/health` returns `{"data":{"status":"ok","database":"connected"}}`
- [ ] Home page shows hero, galleries and featured photographs
- [ ] A gallery page and an individual photograph page render images
- [ ] The lightbox opens, navigates and shows story/metadata
- [ ] `/video`, `/bio`, `/behind-the-scenes` and `/contact` return 200
- [ ] `/admin` redirects to `/admin/login` when signed out
- [ ] Sign in succeeds and `/admin` loads stats
- [ ] Upload one photograph, edit its caption, toggle featured, publish it
- [ ] Public page reflects the change after revalidation (≤ 5 minutes)
- [ ] Submit the contact form and confirm the inquiry appears in the studio
- [ ] Auto-reply is delivered if SMTP is configured
- [ ] CSV export downloads with `text/csv`
- [ ] `sitemap.xml` contains the production HTTPS origin
- [ ] View source: photograph pages contain `ImageGallery` JSON-LD
- [ ] Upload a file larger than 40 MB and confirm a clear rejection (not a 502)
- [ ] Restart the server and confirm PM2 resurrects both applications

---

## 11. Operations

### Logs

```powershell
pm2 logs ns-api --lines 100
pm2 logs ns-web --lines 100
```

PM2 also writes to `logs\api.out.log`, `logs\api.error.log`,
`logs\web.out.log` and `logs\web.error.log`. Rotate or archive these with your
normal server maintenance.

### Restart only one process

```powershell
pm2 restart ns-web
# or
pm2 restart ns-api --update-env
```

### Update the application

```powershell
cd D:\inetpub\nitin-sonawane\app
git pull            # or copy the new build
.\deploy\scripts\deploy.ps1
```

### Backups

Back up **all four** components:

1. **Database** — `mongodump --uri="<MONGODB_URI>" --out D:\inetpub\nitin-sonawane\backups\db\YYYYMMDD`
2. **Uploads** — `D:\inetpub\nitin-sonawane\storage` (originals and public derivatives)
3. **Environment** — `backend\.env` and `frontend\.env.local` (store encrypted)
4. **Settings key** — `SETTINGS_ENCRYPTION_KEY` from `backend\.env`

A restore without the settings key loses SMTP credentials only; all other data
is stored unencrypted in MongoDB and the uploads tree.

### Administrator recovery

**Self-service email reset.** Open `/admin/forgot-password`, enter the
administrator email and submit. The studio sends a single-use link that expires
after 60 minutes. The link is built from `SITE_URL`, so set that to the public
origin (for example `https://nitinsonawanephotography.com`) and configure SMTP in
**Studio → Settings → Email / SMTP**, otherwise no email can be delivered.

In development (`NODE_ENV=development`) the screen shows the reset link directly
when SMTP is missing or fails, so the flow can be tested without a mail account.
In production, no link is ever returned to the browser.

**Command-line reset.** If email is unavailable:

```powershell
$env:ADMIN_PASSWORD = 'New-Long-Password'
cd D:\inetpub\nitin-sonawane\app\backend
npm run reset-admin -- admin@nitinsonawanephotography.com
```

Existing sessions remain valid until their access token expires (8 hours) or the
refresh token is revoked (7 days). A password reset does not invalidate sessions
already signed in on other devices.

---

## 12. Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| **500.19** at site root | `web.config` section locked or malformed | Confirm URL Rewrite/ARR installed; compare with `deploy\web.config`; check `appcmd list config` |
| **502.3** / bad gateway | Node process not listening | `pm2 status`; `pm2 logs`; test `curl http://127.0.0.1:3000/` and `:4000/api/health` |
| **404** for `/api` or `/uploads` | Rewrite rules missing/disabled | Confirm `web.config` is in the site root, URL Rewrite module present, rule order API → uploads → catch-all |
| Login redirects back to login | Cookies rejected because HTTP or origin mismatch | Use HTTPS; set `SITE_URL`/`NEXT_PUBLIC_SITE_URL` to the exact HTTPS origin; clear old cookies |
| Upload returns **413** | Request exceeds IIS limit or `MAX_UPLOAD_MB` | Raise IIS `maxAllowedContentLength` and `MAX_UPLOAD_MB` together; restart API after env change |
| Upload returns **502** | Proxy timeout or process crash | Check PM2 logs and server memory; Sharp processing of very large files is CPU-heavy |
| Images 400 in `_next/image` | Unlisted quality value | Next 16 only allows qualities listed in `next.config.ts` (`75`, `82`, `90`) |
| Public pages stale after edit | Revalidation webhook failed | Confirm `REVALIDATE_URL` points to `http://127.0.0.1:3000/revalidate`, the shared secret matches, and the Next.js process is reachable from the API process |
| Sitemap has localhost URLs | Built without production env | Set `NEXT_PUBLIC_SITE_URL` and rebuild |
| Seed crashes with decorator errors | Run through `tsx`/esbuild | Use `npm run seed`; it compiles with `tsc` first |
| MongoDB connection refused | Service stopped or bound elsewhere | `Get-Service MongoDB`; check `bindIp` and `MONGODB_URI` |
| PM2 empty after reboot | No Windows service wrapper / `pm2 save` not run | Register PM2 as a service (pm2-installer/NSSM), then `pm2 save` |

---

## 13. Security checklist

- [ ] Replace every example secret; never reuse development values.
- [ ] Serve only HTTPS; production cookies are `secure`.
- [ ] Change the seeded administrator password, or create the admin with
      `reset-admin` and never run the demo seed in production.
- [ ] Keep MongoDB bound to loopback with authentication enabled.
- [ ] Block 3000/4000/27017 at the Windows firewall.
- [ ] Remove the default IIS page and any unused bindings.
- [ ] Restrict RDP to trusted addresses or a VPN.
- [ ] Keep Node.js, IIS modules and MongoDB patched.
- [ ] Set up database and uploads backups with restore drills.
- [ ] Review studio accounts; the current UI manages a single administrator role.
- [ ] Remember that right-click protection is a deterrent, not DRM; originals are
      never publicly served, but any image a browser can display can be copied.
