---
name: provjera
description: Health and traffic check for villadvori.com — is the site working, how many visitors and inquiries, how the Google Ads campaign is doing, what Search Console shows — as one short report in Croatian, compared with the previous check. Use when asked "provjeri stranicu", "provjeri reklame", "kako ide posjećenost", or /provjera.
---

# Provjera stranice i reklama

Read-only. Change nothing in Ads, Analytics, Search Console or the Business Profile; list suggested changes in the report and let the user decide.

Answer in Croatian. Keep the report short: numbers, what changed since last time, what needs attention.

## 1. Tehnička provjera (always)

Run `npm run health`. It checks that every sitemap page loads, robots.txt and llms.txt, the GA tag in the JS, the HTTPS certificate, the hourly availability run and the last deploy. Report any FAIL line with its likely cause.

## 2. Google servisi (browser)

Use Claude in Chrome (load the tools first, open a new tab, close it at the end). The user is signed in as marin.desnica@gmail.com. If a page asks to sign in or verify, stop and ask the user.

Default period: last 7 days, and compare with the 7 days before. If the user names a period, use that.

**Google Analytics** — property 399891504 (account a76676855), `https://analytics.google.com/analytics/web/#/a76676855p399891504/reports/intelligenthome`
- Users, views, sessions; top countries; traffic sources (Organic Search, Paid, Direct, Referral). Note visits from AI tools (chatgpt.com, perplexity.ai, gemini, copilot) as a separate line.
- Key event `contact_click`: total and by `method` (whatsapp, phone, email, airbnb); the `week` dimension shows which Saturdays people asked about.
- Visitors who decline cookies are not counted, so the numbers are a lower bound.

**Google Ads** — account 242-345-8148 (ocid 8737922100, `__c=5936362900`), campaign "Private Villa for 12, Croatia" (Performance Max, campaignId 24651794095, asset group 6787133066). The campaign is mama's (Sanda); the user is admin.
- `https://ads.google.com/aw/campaigns?ocid=8737922100&__c=5936362900&authuser=0`
- Status and any policy or disapproval notes; impressions, clicks, cost, conversions, cost per conversion; spend vs. the daily budget.
- Ad strength; asset performance labels (Low/Good/Best) once Google shows them, usually after 1–2 weeks. Name Low assets as candidates to replace.
- Results by country (Insights or the locations report) if there is enough data.
- "Conversion tracking setup is incomplete" only means no conversion yet; do not press "Set up".
- The campaign learns for the first 1–2 weeks after a change. Do not suggest large changes in that window.

**Search Console** — property `https://villadvori.com/` (URL prefix), `https://search.google.com/search-console?resource_id=https%3A%2F%2Fvilladvori.com%2F`
- Clicks, impressions, average position; top queries and pages.
- Page indexing: indexed count and any errors.

**Business Profile** (optional, when asked or once a month) — `https://business.google.com/locations`, Villa Dvori: new reviews, profile views.

## 3. Izvještaj

Save the report to `.temp/provjere/YYYY-MM-DD.md` (gitignored). Before writing, read the newest earlier file there and compare with it.

Format:

```
Provjera DD.MM.YYYY (zadnjih 7 dana)

Stranica: radi / problem: …
Posjete: X korisnika (±% u odnosu na prošli tjedan), top zemlje …
Upiti (contact_click): X — WhatsApp X, telefon X, e-mail X, Airbnb X; traženi tjedni …
Reklame: status …, X prikaza, X klikova, X €, X konverzija (X € po konverziji)
Google tražilica: X klikova, X prikaza, top upiti …

Treba pažnju:
- …

Prijedlozi (ništa nije promijenjeno):
- …
```

If there is nothing to flag, say so in one line.
