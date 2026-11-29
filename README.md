# allright-task

Playwright + TypeScript automation for SauceDemo (UI) and Restful Booker (API).

## Setup

```bash
npm ci
npx playwright install chromium
```

## Run

```bash
npm test                     # all projects
npm run test:saucedemo       # UI (includes auth setup)
npm run test:restful-booker  # API
npm run report               # last HTML report
```

## Projects

| Project | Specs | Notes |
|---|---|---|
| `saucedemo-setup` | `tests/setup` | Writes `.auth/saucedemo-user.json` |
| `saucedemo` | `tests/ui` | Depends on setup; `data-test` as test id |
| `restful-booker` | `tests/api` | Shared public API |

Sandbox credentials live in `src/data/saucedemo` and `src/data/booking`.  
Base URLs live in `playwright.config.ts`.
