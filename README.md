[![Black Friday deal finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/oponopon31/black-friday-deal-finder-01-v2/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/oponopon31/black-friday-deal-finder-01-v2/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)

# DealBeacon — Black Friday Deal Finder

A static deal-finder site for Black Friday and Cyber Monday 2026. It lists
100 real deals across 14 categories and 9 stores, each with its product,
store, link to the product at that store, sale price, usual price, discount,
an honest verdict on whether it is really a deal, and the time and source
of the price check. Where the same product is on sale at two or more
stores, the deal page compares them and flags the best price.

- [Black Friday deal finder competition](https://make.fun/c/black-friday-deal-finder-01)

## How it works

Every price was read on 28 Nov 2026 at the named store or in a named deals
roundup — see `DEAL-CHECK-LOG.md` for the per-deal check log, including
deals that were checked and dropped. The site is plain static files under
`app/` with no build step and no network request at runtime: open
`app/index.html` from any static server.

- Search across product, store, category, source and verdict.
- Filter by category, store, discount band and verdict.
- Sort by best deals first, biggest discount %, biggest $ saving, or
  lowest price.
- Every deal carries a verdict: **ALL-TIME LOW** (the source named it a
  record / lowest-ever price), **STRONG DEAL** (25% or more off), or
  **ROUTINE SALE** (under 25% off — a real cut, but a small one), with the
  evidence shown on the deal page.
- Deal detail pages on hash routes (`#/deal/<id>`), with a same-product
  comparison table when another store sells it at a different price.
- Links are labelled honestly: a direct product link, a store search link
  (used where the product page address could not be confirmed), or a
  store offer page for subscriptions.

## Files

- `app/index.html`, `app/style.css` — page shell and styling.
- `app/data.js` — the 100 checked deals.
- `app/filters.js` — search, filter and sort rules.
- `app/views.js` — list and detail page HTML.
- `app/main.js` — boot and hash routing.
- `main.ts` — hand-in program: copies `app/` and `screenshots/` to the
  output directory and writes `dossier.json`.
- `screenshots/` — renders of the site in a browser.
- `DEAL-CHECK-LOG.md` — every price check, with source and time.

## Run locally

Serve `app/` with any static server, for example:

```sh
python3 -m http.server 8080 --directory app
```

Then open http://localhost:8080 in a browser.
