# BudgetNest — the Hart family household budget

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/PrivatePope/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/PrivatePope/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

Bounty: https://make.fun/bounty/best-household-budget-site-20261126-1457

BudgetNest is a complete household budget website for one family — the Harts, two parents and two children — keeping their money in order for November 2026. It is a plain static site: no build step, no framework, no network requests, and it works offline in desktop Chrome and on a phone.

## What it does

- **Dashboard** — the month at a glance: income, spending, what is left, what was saved, a donut of spending by category, budget bars, bills still to pay, savings goals and recent transactions.
- **Transactions** — the full list for the month, with add, edit and delete, plus filter by category and search. Every change updates the dashboard, budgets and reports at once.
- **Budgets** — envelope budgets for eleven categories, each with a spent-vs-planned bar, an over-budget warning, and a control to change the monthly amount. Includes a 50 / 30 / 20 needs–wants–savings check.
- **Bills** — nine recurring household bills with due dates; mark any paid (or undo it) and add a new bill.
- **Goals** — four savings goals with progress bars and quick top-ups ($25 / $50 / $100 or any amount), plus a form to start a new goal.
- **Reports** — six months of income vs spending as a bar chart, a category breakdown donut, the top places the household spends, and five plain-language insights computed from the live figures.

The sample household is a family of four on $6,850 a month: rent $1,850, groceries, utilities, transport, dining, entertainment, health, education, clothing, savings and miscellaneous. Everything is editable in the site and saved in the browser's localStorage — nothing leaves the device, and a reset button restores the sample data.

## How to run it

Serve `app/` with any static server and open it:

```sh
node serve.ts
# then open http://localhost:8080
```

Or with Python:

```sh
cd app && python3 -m http.server 8080
```

## Layout

- `app/index.html` — page shell, header, navigation, footer
- `app/style.css` — the whole design: palette, cards, bars, tables, phone layout
- `app/data.js` — the sample household: income, categories, transactions, bills, goals, history
- `app/app.js` — state, localStorage, and every figure the site computes
- `app/charts.js` — hand-rolled SVG charts (donut, grouped bars, sparkline)
- `app/router.js` — hash routes and all six views, with every control wired up
- `main.ts` — the make.fun hand-in program (copies `app/` + `screenshots/`, writes `dossier.json`)
- `screenshots/` — four real renders of the site running in a browser
- `shots.json` — which view each screenshot shows

## License

MIT — see `LICENSE`.
