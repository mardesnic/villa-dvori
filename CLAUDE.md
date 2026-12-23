# CLAUDE.md

Stack, deploy and the availability pipeline are described in README.md. This file lists the things that are easy to get wrong.

## Before you start

- Run `git pull` first. The deploy job, started every 30 minutes by the Cloudflare Worker in `worker/`, commits `data/availability.json` to `main` ("chore: update availability [skip ci]"), so a local `main` falls behind quickly and a push without a pull is rejected.
- Do not edit `data/availability.json` by hand. The next workflow run overwrites it from the Airbnb iCal feed (`ICAL_URL` secret).
- `worker/` is only a timer that starts the deploy workflow. A push does not deploy it; see README.md.

## Pages exist twice

- `app/[locale]/<page>/page.tsx` serves the prefixed locales (`/hr/`, `/de/`, ...).
- `app/<page>/page.tsx` serves English with no prefix (`/`, `/contact/`, ...) and calls `setRequestLocale('en')` itself.
- Both are thin wrappers. Put real markup and logic in `components/*PageContent.tsx` / `*Section.tsx`.
- Both take title, description, canonical and Open Graph tags from `lib/metadata.ts` (`pageMetadata`), which reads `pages.<namespace>` in `messages/*.json`. Do not hardcode metadata in a page.
- When you add a page, create both files.
- Then add it to `public/sitemap.xml`, which is static and holds the hreflang links for every locale.

## Translations

- 9 locales: en, hr, pl, fr, cs, de, sl, it, hu. Every new message key goes into all 9 `messages/*.json` files.
- To add a locale, update `i18n/routing.ts`, `lib/locales.ts` (plus a flag SVG in `public/images/flags/`), the language-suggestion text in `lib/languageSuggest.ts`, add `messages/<code>.json` and add the new entries to `public/sitemap.xml`.

## Static export

- `next.config.ts` uses `output: 'export'` with `trailingSlash: true` and unoptimized images. There are no API routes, server actions, middleware or runtime fetches. All data is read at build time.

## Checks

- `npm run check` runs everything: `npm test` (static checks: same message keys in all locales, locale lists, twin pages, sitemap hreflang), `npm run lint`, `npm run build`, then `npm run test:build` (every locale x page in `out/` has the right lang, title, description, canonical, og tags and no untranslated keys).
- Do not run `npm run build` (or `git stash`) while `npm run dev` is running: Turbopack in the dev server panics ("Next.js package not found") and the page keeps reloading. Stop the dev server, or restart it afterwards with `.next/dev` removed.
- `npm run health` checks the live site (all sitemap pages, robots/llms.txt, GA tag, HTTPS certificate, age of the Airbnb calendar data, last scheduled run, last deploy). The `/villa-dvori-provjera` skill runs it and adds Analytics, Ads and Search Console numbers via the browser.
- Tests use the built-in `node:test`; no test framework is installed.
- Format with Prettier (`.prettierrc`).

## llms.txt

- `public/llms.txt` is a plain summary of the villa for AI agents. It repeats facts from `messages/en.json` (capacity, rules, contact), so update it when those change. `npm test` checks that its links are in the sitemap.

## Analytics and Search Console

- Google Analytics (GA4 `G-8E0LXCYR05`) lives in `components/Analytics.tsx`. gtag.js loads only after the visitor accepts the cookie banner, and only on villadvori.com, so localhost sends nothing. Clicks on WhatsApp, phone, e-mail and Airbnb links send one `contact_click` event with a `method` parameter; free Saturdays in the calendar are WhatsApp links that also send the requested `week` (GA custom dimension "Week").
- Do not add Google scripts to the static HTML; `test:build` fails if one appears before consent.
- `GOOGLE_SITE_VERIFICATION` in `lib/metadata.ts` keeps the Search Console property verified. Do not remove it.
