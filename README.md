# Mango Signups Page

Single-page signup landing page for Mango Casino. Handles inbound traffic from SMS, email, and affiliate campaigns.

**Live:** _(add Cloudflare Pages URL here after first deploy)_

## What this repo contains

```
Mambo Signups Page/
├── index.html    # the entire LP — HTML + CSS + JS inline, no build step
├── _headers      # Cloudflare Pages security + cache headers
├── .gitignore
└── README.md
```

Everything is in `index.html`. No dependencies to install, no bundler to run.

## How it works

- Reads campaign params from the URL (UTM, click_id, ref, bonus, name, ma_token, channel_id)
- Persists them to a first-party cookie + `localStorage` (30-day expiry, first-touch wins)
- Personalizes the offer amount, hero prize badge, greeting, and referrer code field from the URL
- Captures signups to `localStorage` (last 20 kept)
- Optionally POSTs each signup to a configurable webhook URL (e.g. webhook.site) for live demos
- Fully responsive — mobile, tablet portrait, desktop, wide desktop, landscape phones
- AU/NZ compliance: 18+ badge, RG helpline numbers, cookie consent banner, license badge

## Local development

**Just double-click `index.html`** — opens in your default browser.

Or serve with any static server:

```bash
npx serve .
# then open http://localhost:3000
```

No build step, no `npm install`, no dependencies.

## Deploying to Cloudflare Pages

**One-time setup:**

1. Push this repo to GitHub
2. In Cloudflare Dashboard → **Pages** → **Create a project** → **Connect to Git**
3. Pick your GitHub repo
4. Build settings:
   - **Framework preset:** _None_
   - **Build command:** _(leave empty)_
   - **Build output directory:** `/` (root)
5. Deploy

Every push to `main` auto-deploys. Preview deployments per branch/PR come for free.

**Custom domain:**
- Cloudflare Pages → your project → **Custom domains** → add e.g. `signup.mambo.casino`
- Cloudflare handles the SSL cert automatically

## URL parameters this LP responds to

| Param | Example | What it does |
|---|---|---|
| `utm_source` | `sms`, `email`, `affiliate` | Traffic source (captured for attribution) |
| `utm_medium` | `promotional`, `retention` | Campaign type |
| `utm_campaign` | `black_friday` | Specific campaign name |
| `utm_content` | `variant_a` | A/B test variant |
| `click_id` | `abc123` | Unique per SMS/email send |
| `sub_id` | `blog_top10` | Sub-segment tracking |
| `ref` / `affiliate` | `PARTNER_XYZ` | Referrer code — auto-fills form field |
| `bonus` | `WELCOME750` | Offer code — updates headline + prize badge (parses `\d+` for amount) |
| `name` | `Sarah` | First name — shows "Welcome back, Sarah!" |
| `ma_token`, `channel_id` | (any) | Extra attribution tokens (96.com-style) |

**Example campaign URL:**

```
https://signup.mambo.casino/?utm_source=sms&utm_campaign=black_friday&click_id=abc123&bonus=WELCOME500&name=Sarah&ref=PARTNER_XYZ
```

## Where signup data goes

**Right now:** all client-side. No backend.

| Location | What's captured |
|---|---|
| `localStorage['mg_signups']` | Last 20 signups with full payload |
| `localStorage['mg_attribution']` | Captured campaign params |
| Cookie `mg_attribution` | Same, as backup |
| Cookie `mg_consent` | User's cookie choice |
| **Optional** webhook.site POST | Real HTTP POST to a configured URL |

**Before shipping to real players**, wire the form submit to a real backend endpoint. See the "Backend integration" section below.

## Debug panel (dev-only reference)

Bottom-right 🐛 button toggles a live view of:
- URL params captured
- Persisted attribution
- Consent state
- Captured signups (from localStorage)
- Webhook URL configuration
- Last webhook POST result

**⚠️ For production**, consider stripping the debug panel out of `index.html` before deploy — search for `<!-- DEBUG PANEL -->` and remove that block and its JS handlers. Or keep it behind a query flag like `?debug=1`.

## Backend integration (TODO before production)

The form currently only writes to `localStorage`. To make signups real:

**In `index.html`, find the `submitSignup(e)` function** and replace the mock body with:

```js
const res = await fetch('https://api.mambo.casino/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(payload),
})
if (!res.ok) { /* show error */ return }
const { sessionToken } = await res.json()
// set session cookie, redirect to /deposit
```

**Backend needs to:**
1. Validate all fields (email, password strength, DOB > 18, country allowed)
2. Hash password (bcrypt/argon2)
3. Insert into `players` table with all attribution fields
4. Send verification email/SMS
5. Fire postbacks to affiliate platform (e.g. Cellxpert) + SMS/email marketing tool
6. Return a session token / cookie
7. Redirect the user to `/deposit`

See `../Mambo Landing Page/affiliate-tracking-plan.md` for the full backend architecture (postback contracts, DB schema, vendor integration).

## Compliance checklist before shipping

- [ ] 18+ badge in header AND footer
- [ ] Responsible gambling helpline (AU: 1800 858 858, NZ: 0800 654 655)
- [ ] License badge + regulator info
- [ ] Terms & Conditions link (route to real page)
- [ ] Privacy Policy link (route to real page)
- [ ] Cookie consent banner (currently opts-in on first visit)
- [ ] Geo-restriction check (backend — block signups from disallowed regions)
- [ ] Bot / fraud detection (Cloudflare Turnstile is free and integrates with Pages)

## Performance notes

- Tailwind is loaded via CDN — fine for a prototype, but for production consider compiling a minimal Tailwind CSS file to reduce initial payload from ~50KB (JIT) to ~10KB (compiled)
- Google Fonts are loaded from CDN — same tradeoff, self-hosting is faster
- Everything else is inline — one HTTP request for the whole LP

## Design credits + brand

- Colors: Mango pink → orange gradient (`#ffb833`, `#ff8a3d`, `#ff2d92`)
- Layout pattern: inspired by [96.com](https://96livegames.com) — inline register form over hero art
- Font: Inter (Google Fonts)
- Icons/mascot: emoji placeholders (👑 ⚡ 💰) — replace with real illustrations before ship

## Contact

For LP changes, contact the campaign owner. For backend integration, see `casino-master` repo.
