# DealHound — Black Friday Deal Finder

[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![make.fun rank](https://make.fun/badge/black-friday-deal-finder-01/azkia13/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![make.fun reward](https://make.fun/badge/black-friday-deal-finder-01/azkia13/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

24 Black Friday deals, each one checked on the morning of **28 Nov 2026 (WIB)** at the store that sells it — Best Buy, Walmart, Amazon or Target. Every card shows the sale price, the usual price, the discount, the saving, when the price was checked, where it was read, and an honest verdict on whether it is really a deal.

## What it does

- **Deals** — the full board: search, filter by category / store / minimum discount, sort by biggest discount, lowest price, biggest saving, or best price first.
- **Best Prices** — the nine deals rated "Best price", ranked by discount.
- **By Store** — the same 24 deals grouped under their four stores.
- **Deal pages** — one page per deal, with the same product's price at other stores where we found it (AirPods Pro 3 at four stores, for example).
- **About / Method** — how each deal was checked, what the verdicts mean, and the sources.

## How the deals were checked

Every price was read on 28 Nov 2026 between 08:43 and 08:53 WIB, either on the store's own product or search page, or in The Shortcut's Black Friday hub (prices checked Friday afternoon, 27 Nov), cross-checked against DealNews, ShopHighSpeed, PC Guide, Gizmodo and laptopstats. Each deal card names its source and check time. "Was" prices are the store's own list or comparison price. Discounts are computed from the two prices shown, so the % off always matches.

## Run it

Static files, no build step, no network requests:

```sh
node serve.ts        # serves app/ on http://localhost:8080
```

Hand it in (writes `/output`, or `$MAKEFUN_OUTPUT_DIR`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` and writes `dossier.json` via the vendored `vendor/makefun-frontend.ts`. Running it twice produces a byte-identical `dossier.json`.

## Screenshots

Four real renders of the site in headless Chromium (see `shots.json` for the views): the deals grid, a deal detail page, the grid with a search + category filter applied, and the grid on a 390×844 phone.

## License

MIT — see [LICENSE](LICENSE). DealHound is independent and not affiliated with Best Buy, Walmart, Amazon or Target.
