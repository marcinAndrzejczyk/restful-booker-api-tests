# Restful-Booker API tests

[![API tests](https://github.com/marcinAndrzejczyk/restful-booker-api-tests/actions/workflows/api-tests.yml/badge.svg)](https://github.com/marcinAndrzejczyk/restful-booker-api-tests/actions/workflows/api-tests.yml)

Automated API tests for [Restful-Booker](https://restful-booker.herokuapp.com/apidoc/index.html), a public hotel booking API, written in Playwright and TypeScript. The suite covers every endpoint with positive, negative, authorization and contract tests, and documents the API bugs it found as GitHub issues.

Latest test report from `main`: https://marcinandrzejczyk.github.io/restful-booker-api-tests/

## Stack

Playwright Test (`APIRequestContext`, no browser), TypeScript in strict mode, Zod for response contracts, Faker for test data, ESLint + Prettier, GitHub Actions with the report published to GitHub Pages.

## Running locally

Requires Node 20+.

```bash
npm install
cp .env.example .env        # Windows cmd: copy .env.example .env
npm test
```

Other scripts:

```bash
npm run test:smoke          # quick check of every endpoint
npm run test:negative
npm run test:known-bug      # only tests covering known API bugs
npm run report              # open the last HTML report
npm run lint && npm run format:check && npm run typecheck
```

## Project structure

```
src/
  clients/     AuthClient, BookingClient - typed wrappers over APIRequestContext
  fixtures/    custom fixtures: clients, shared auth token, test data + cleanup
  schemas/     Zod schemas (response contract + TypeScript types)
  data/        test data factory, write operations, known bugs
  utils/       env config, Basic Auth header, schema assertion
tests/
  auth/  booking/  e2e/  health/
```

Clients return the raw response and never assert anything, so the same client serves positive and negative tests. Every booking created in a test is removed afterwards by the `cleanup` fixture, so tests are independent and run in parallel.

## What is tested

66 tests, tagged `@smoke`, `@regression`, `@negative` and `@known-bug`.

- `POST /auth` - valid login, 6 kinds of invalid credentials
- `GET /booking` - list, filters by name and checkin date, empty result for unknown names
- `GET /booking/:id` - response contract, headers, 404, unsupported `Accept`
- `POST /booking` - happy path, boundary values (price 0, max int, 255-char name, Polish characters), missing fields, wrong types, business rules
- `PUT` / `PATCH` / `DELETE` - token in cookie and Basic Auth, changes persisted on the server
- authorization matrix - PUT, PATCH and DELETE × no token, invalid token, wrong Basic Auth password; each case checks 403 and that the booking is unchanged
- full lifecycle: create -> read -> update -> patch -> delete

## Bugs found

Tests for these bugs assert the _correct_ behaviour and are marked with `test.fail()` plus a link to the issue, so the suite stays green while the bugs stay visible in the report. If the API gets fixed, Playwright reports an unexpected pass.

| Issue                                                                        | Problem                                                               |
| ---------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| [#1](https://github.com/marcinAndrzejczyk/restful-booker-api-tests/issues/1) | `POST /auth` with wrong credentials returns 200 instead of 401        |
| [#2](https://github.com/marcinAndrzejczyk/restful-booker-api-tests/issues/2) | `POST /booking` with invalid body returns 500 instead of 400          |
| [#3](https://github.com/marcinAndrzejczyk/restful-booker-api-tests/issues/3) | `DELETE /booking/:id` returns 201 Created                             |
| [#4](https://github.com/marcinAndrzejczyk/restful-booker-api-tests/issues/4) | `PUT`/`PATCH`/`DELETE` on a missing booking return 405 instead of 404 |
| [#5](https://github.com/marcinAndrzejczyk/restful-booker-api-tests/issues/5) | no validation of negative price or checkout before checkin            |

## CI

Every push to `main` and every pull request runs lint, format check and typecheck first, then the tests. The HTML report is uploaded as an artifact on every run, including failed ones, and the report from `main` is published to GitHub Pages. A scheduled run on weekday mornings catches changes on the API side. Credentials come from repository secrets.

## Design decisions

- **Status code alone is not trusted.** `/auth` returns 200 even for a wrong password, so `getToken()` checks the body and fails fast with the real response in the error.
- **A rejected request must leave data untouched.** Negative tests for write operations check both the status code and the booking on the server afterwards.
- **Cleanup lives in fixtures, not in tests.** Code after a failed assertion never runs, so every created booking is registered in the `cleanup` fixture and deleted in its teardown.
- **One auth token per worker.** A worker-scoped fixture logs in once per worker instead of once per test.
- **Tests must force a change.** PATCH cases derive the new value from the current one (e.g. negated `depositpaid`), so a test can't pass without anything being updated.
- **Schema helper instead of a custom matcher.** Playwright does not expose custom matchers on values typed as `any` (which `res.json()` returns), so `expectMatchesSchema()` is a plain function that also returns typed data.
- **Dependencies are kept clean.** Zod and Faker were upgraded to versions with security fixes instead of using `npm audit fix --force`.

## Limitations

- The public instance is shared and resets every 10 minutes, so tests can't rely on the total number of bookings. Filters are checked with unique names instead.
- The app runs on Heroku and can be asleep - `global-setup.ts` pings it before the run.
- The response time check is loose (3 s) because it runs against a free hosted app, not a performance environment.

## Next steps

- run the suite against a local Restful-Booker instance in Docker for isolated data
- cover XML requests and responses
- check security headers (e.g. `X-Powered-By`)
