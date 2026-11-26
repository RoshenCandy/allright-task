# allright-task

Playwright + TypeScript automation for SauceDemo (UI) and Restful Booker (API).

## Setup

```bash
npm ci
npx playwright install chromium
cp .env.example .env   # optional — public sandbox defaults apply without it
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
| `saucedemo-setup` | `tests/ui/*.setup.ts` | Writes `.auth/saucedemo-user.json` |
| `saucedemo` | `tests/ui` | Depends on setup; `data-test` as test id |
| `restful-booker` | `tests/api` | Shared public API |

Env overrides (credentials only): `SAUCE_USERNAME`, `SAUCE_PASSWORD`, `API_USERNAME`, `API_PASSWORD`.  
Base URLs live in `playwright.config.ts`.
