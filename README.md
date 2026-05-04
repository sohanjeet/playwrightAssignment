# DemoQA Playwright Assignment

This project contains Playwright tests (JavaScript) for the UI assignment (DemoQA Books) and API assignment (reqres.in).

Quick steps

1. Manually create a new user on https://demoqa.com (registration not automated).
2. Copy `.env.example` to `.env` or set environment variables `TEST_USER` and `TEST_PASS`.

Install and run

```powershell
cd "d:\playwright assignment"
npm install
npx playwright install

# Run API tests only (no UI credentials required)
npm run test:api

# Run UI tests (requires TEST_USER/TEST_PASS)
npm run test:ui

# After tests, open HTML report
npx playwright show-report
```

Outputs

- `output/book-info.txt` — saved Title, Author, Publisher (from UI test)
- `output/ui-test-screenshot.png` — screenshot captured during UI test
- `playwright-report/` — Playwright HTML report (if generated)
