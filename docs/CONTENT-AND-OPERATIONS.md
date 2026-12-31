# Content and studio operations

This guide is for the photographer and studio editor. It covers replacing the
demo archive, publishing work and keeping the site healthy.

---

## 1. Replace the placeholder archive

The seeded records are demonstration content:

- photographs and gallery covers are random stock images from `picsum.photos`
- captions, stories, locations, camera metadata and credits are invented drafts
- the biography, timeline, exhibitions, press and awards are drafts
- films and behind-the-scenes journals are demo entries

Every seeded record is flagged `isPlaceholder: true`, which is shown in the
studio. The goal before launch is to have no placeholder records left on public
pages.

Recommended order:

1. **Settings** — studio name, tagline, contact email, phone, WhatsApp, city,
   social links, studio logo, home slider, SEO defaults.
2. **Bio** — portrait, narrative, quote, approach, causes, timeline, exhibitions,
   press, awards, published work. Turn off the placeholder flag only after every
   claim is verified.
3. **Gallery categories** — create broad groups (for example Documentary,
   Editorial, Archive) that organise the public galleries index.
4. **Galleries** — create the real series, write short and editorial
   descriptions, choose covers, assign a gallery category, set order and
   visibility.
5. **Photographs** — upload real work into each gallery; add captions, stories,
   locations, years, publications, credits, camera metadata and alt text.
6. **Video** — add real YouTube/Vimeo links with posters from the media library.
7. **Behind the scenes** — write journals and choose contact-sheet images.
8. **Auto-replies** — rewrite the acknowledgment email in the studio voice.
9. **Inquiries** — delete demo inquiries before launch.

To clear demo photographs: open **Photographs**, filter by gallery, and delete
each record. Deleting a photograph removes its derivatives and archived original.
Alternatively, on a fresh installation, drop and recreate the database, then
upload only real work. Do **not** run the seeder on a live archive.

---

## 2. Image specifications

The Sharp pipeline accepts JPEG, PNG, WebP, TIFF and AVIF.

| Use | Recommended source |
| --- | --- |
| Photographs | 2400–4000 px on the long edge, sRGB, JPEG quality 90+ |
| Gallery covers | Landscape, at least 2000 px wide |
| Portrait | Vertical, at least 2000 px tall |
| Video posters | 16:9, at least 1920×1080 |
| BTS images | 1600–2400 px on the long edge |
| Studio logo | Transparent PNG or WebP, 600–1200 px wide |
| Home slider | Landscape, 2400 px wide or larger |

For every upload the API generates:

- a thumbnail for grids and the studio
- a display-size WebP and AVIF for the site
- a full-size WebP for the lightbox
- a 1200×630 social crop
- a tiny blurred placeholder (LQIP) and dominant colour
- an archived original under `storage/uploads/originals` (never public)

EXIF is read for camera metadata. GPS coordinates are not published. Remove
sensitive metadata from originals before upload if the file contains private
location data.

Alt text matters. Write a short description of what is visible and why it
matters, not a repetition of the title. Captions and stories are sanitised HTML;
use paragraphs, emphasis, headings and blockquotes only.

---

## 3. Publishing workflow

1. **Upload** — Photographs → Batch upload. Choose a gallery, draft or published
   status, and up to 20 files. Processing happens before the response; large
   batches take time.
2. **Edit each record** — title, caption, story, location, year, publication,
   credits, alt text, tags, order.
3. **Feature** — use the star to place a photograph in the home page selection.
   Keep the featured set small and coherent (typically 6–12 images).
4. **Publish** — switch status from draft to published. Drafts never appear on
   the public site.
5. **Check** — open the public page. ISR revalidates immediately when the API
   notifies Next.js, otherwise within five minutes.

For a new series, create the gallery first, add a cover, then upload into it.
A gallery must be empty before it can be deleted.

### Ordering

Order is numeric and ascending. Gallery order controls the sequence on
`/galleries`; photo order controls the sequence within a gallery. Leave gaps
(10, 20, 30) if you expect to insert work later.

### Print editions

Each photograph can carry print availability, edition size, price, currency,
paper and notes. These are shown in the lightbox and on the photograph page.
Leave the print section off for work that is not for sale.

---

## 4. Biography, press and claims

The biography is a structured document. The studio editor exposes JSON arrays for
timeline, exhibitions, press, awards and published work. Keep the shapes shown in
the field hints. Invalid JSON blocks saving with a clear message.

Only publish verified claims. The seeded biography, press list and awards are
drafts and must not be presented as fact. When the page is final, turn off
**Demo placeholder biography**.

---

## 5. Contact form and email

The contact form stores every inquiry in MongoDB with:

- name, organisation, email, phone, inquiry type, timeline and message
- the photograph slug when the inquiry starts from a photograph page
- source, user agent and a hashed IP (never the raw address)
- auto-reply delivery status
- internal studio notes

### Auto-replies

Templates support:

| Variable | Replaced with |
| --- | --- |
| `{{clientName}}` | The sender's name |
| `{{inquiryType}}` | The selected inquiry type |
| `{{date}}` | The inquiry date |
| `{{studioName}}` | Studio name from Settings |
| `{{message}}` | The sender's message |

A template for a specific inquiry type takes precedence over the general
template. If SMTP is not configured, the auto-reply is marked as skipped and the
inquiry is still saved.

### SMTP

Configure SMTP in **Settings → Email / SMTP** and send a test message. The
password is stored encrypted and never returned to the browser. The environment
SMTP values are a fallback; studio settings win when a host is set.

Common providers require an app password rather than the account password, and
port 465 with TLS or port 587 with STARTTLS. If delivery fails, check the studio
logs and the provider's sending limits.

The same SMTP account sends administrator password-reset emails. Open
`/admin/forgot-password`, enter the administrator email and follow the single-use
link, which expires after 60 minutes. If email delivery is unavailable, use the
`reset-admin` maintenance script described in the deployment guide.

### Inquiries and CSV

Statuses are **new**, **in discussion**, **confirmed** and **archived**. Use the
internal notes field for context that should not be emailed. CSV export includes
the inquiry fields for studio records; it is a protected endpoint and requires a
signed-in session.

---

## 6. SEO

- **Settings → SEO** sets the default title, description and social image.
- Each gallery has its own SEO title and description.
- Photograph pages use the title, caption and image to build metadata and
  `ImageGallery` JSON-LD.
- `sitemap.xml` and `robots.txt` are generated from the running site.
- `NEXT_PUBLIC_SITE_URL` must be the final HTTPS origin **before the build**;
  changing it requires a rebuild.
- The default social card is `frontend/public/og-default.png` (1200×630).
  Replace it when a final branded card is available; keep the filename or update
  the SEO helper.

Open Graph previews are cached aggressively by social platforms. After changing
the default card or a gallery cover, re-scrape the URL in the platform's debugger.

---

## 7. Settings reference

| Setting | Effect |
| --- | --- |
| Studio name, tagline | Header, footer, emails, structured data |
| Contact email, phone, city | Contact page, footer, inquiry emails |
| WhatsApp number + toggle | Floating/contact link when enabled |
| Social links | Header icons and footer buttons for Instagram, LinkedIn, X, Facebook, YouTube |
| Studio logo | Replaces the wordmark in the header, footer and browser icon |
| Home slider | Auto-playing hero slideshow on the home page; falls back to featured photographs |
| Image protection | Blocks right-click and drag on photographs |
| Default SEO title/description | Fallback metadata |
| Default social image | Open Graph fallback |
| SMTP | Auto-reply delivery |
| SMTP password | Write-only; encrypted at rest |

Image protection is a deterrent. It does not prevent screenshots, browser
developer tools or network downloads. The real protection is that originals are
archived outside the public tree and only web-optimised derivatives are served.

---

## 8. Routine maintenance

### Weekly

- Open the studio dashboard; review new inquiries and placeholder counts.
- Check that auto-replies are being delivered if SMTP is enabled.
- Spot-check the home page and one gallery on a phone.

### Monthly

- Back up MongoDB and the uploads directory.
- Review storage usage on the dashboard.
- Delete archived inquiries that are no longer needed.
- Check server disk space, PM2 restarts and error logs.

### After an upgrade

- Run `npm run typecheck` and `npm run build` before reloading.
- Follow the smoke-test checklist in `docs/WINDOWS-DEPLOYMENT.md`.
- Verify studio login, one upload, one public page and CSV export.

---

## 9. Limits and behaviour

- **Per-file upload**: `MAX_UPLOAD_MB` (default 40 MB).
- **Batch**: up to 20 files per request.
- **IIS request ceiling**: 200 MB (`deploy/web.config`).
- **Session**: 8-hour access cookie, 7-day refresh cookie.
- **ISR**: five-minute revalidation window; edits normally trigger immediate
  revalidation through the API webhook.
- **Deletion**: deleting a photograph removes its media variants and original.
  Deletion is permanent; use drafts instead of deleting work you may restore.
- **Demo seed**: destructive; never run it against a live archive.
