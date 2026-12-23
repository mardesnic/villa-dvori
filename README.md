# Villa Dvori

Website for Villa Dvori — a luxury holiday villa in Podobuče, Pelješac, Croatia.

Live: [villadvori.com](https://villadvori.com)

## Stack

- [Next.js](https://nextjs.org) (App Router, static export)
- [Bootstrap 5](https://getbootstrap.com)
- [yet-another-react-lightbox](https://yet-another-react-lightbox.com) for gallery
- Fonts: EB Garamond + Josefin Sans via `next/font/google`

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build

```bash
npm run build
```

Output is generated in `./out/` (static HTML/CSS/JS).

## Deployment

Pushes to `main` automatically build and deploy to GitHub Pages using GitHub Actions. The site is served via GitHub's CDN at [villadvori.com](https://villadvori.com).

GitHub Pages must be enabled under **Settings → Pages → Source: GitHub Actions**.

One repository secret is required for automatic availability updates — see the [Availability calendar](#availability-calendar) section below.

## Availability calendar

The availability calendar on the contact page is driven by `data/availability.json`. This file is committed to the repo and is also automatically regenerated on every deploy from an iCal feed.

### How it works

1. The GitHub Actions workflow (`.github/workflows/deploy.yml`) runs `node scripts/fetch-availability.mjs` before the build.
2. The script fetches the iCal URL stored in the `ICAL_URL` repository secret, parses `DTSTART`/`DTEND` date ranges from each `VEVENT`, and writes them to `data/availability.json`.
3. Next.js imports that file at build time — no runtime API calls, no server needed.
4. A small Cloudflare Worker (`worker/`) starts the workflow **every 30 minutes**, so the calendar stays up to date even without a code push. GitHub's own schedule is kept only as a backup, because it runs hours late. `npm run health` fails if the last read is more than 3 hours old.
5. If the feed fails, is incomplete or has no bookings, the run stops and the live site stays as it was.

### The Cloudflare Worker

The Worker only calls GitHub's API to start `deploy.yml`. It has no public address and does not serve any part of the site; if it stops, the site keeps working and the GitHub schedule still refreshes the calendar a few times a day.

- Deploy after a change in `worker/`: `npx wrangler deploy --config worker/wrangler.toml` (needs `npx wrangler login` once). Pushing to `main` does not deploy it.
- It needs one secret, `GITHUB_TOKEN`: a fine-grained GitHub token for this repository only, with **Actions: Read and write**. Set it in the Cloudflare dashboard: **Workers → villa-dvori-availability → Settings → Variables and Secrets**.
- If the token expires, make a new one and replace the secret. The Worker's logs in the dashboard then show `GitHub returned HTTP 401`.

### Setting up the iCal secret

1. Get your iCal export URL from Airbnb: **Account → Listings → Availability → Export Calendar**.
2. Go to your GitHub repo → **Settings → Secrets and variables → Actions → New repository secret**.
3. Name: `ICAL_URL`, Value: the full iCal URL (keep it private).

If `ICAL_URL` is not set, the script exits cleanly and the existing `data/availability.json` is used as-is (safe for local development).

### Updating availability manually

Edit `data/availability.json` directly and push. Each entry is a `{ "start": "YYYY-MM-DD", "end": "YYYY-MM-DD" }` range where `end` is exclusive (the checkout day itself is shown as available).

### Testing the iCal fetch locally

```bash
ICAL_URL='https://example.com/calendar.ics' node scripts/fetch-availability.mjs
```

Use single quotes around the URL — the `&` in Airbnb's iCal URLs is interpreted by the shell as a background operator if unquoted, causing the variable to appear empty.

A test ICS file matching the current data is available at `public/availability-test.ics` and is served from the live site at `/availability-test.ics`.
