# Authentication integration tests

These tests call the real `/api/auth/register`, `/api/auth/login`, `/api/auth/me`, and `/api/auth/logout` routes and use PostgreSQL. They do not mock the auth controllers or database.

## Safety rules

- Configure `TEST_DATABASE_URL` explicitly for a dedicated database whose name ends in `_test`, for example `the_open_shelf_test`.
- The tests never fall back to `DB_NAME`, a local `.env`, or another database. Missing, malformed, or non-`_test` URLs cause the integration test to be skipped. A configured but unreachable test database causes a failure.
- Create the dedicated database yourself. The tests do not create, drop, truncate, or reset a database. They create required tables/columns if missing, without sample-data seeding.
- Registration creates uniquely named test accounts. Cleanup deletes only users registered by the current test run and library rows owned by those exact users.
- Do not use a development or production connection string. Do not commit credentials or put real credentials in documentation.

## Windows PowerShell setup

From `backend`, set the connection string for your dedicated test database in the current PowerShell session. Replace the placeholders locally; URL-encode reserved characters in the username or password.

```powershell
$env:TEST_DATABASE_URL = "postgresql://<test-user>:<url-encoded-password>@localhost:5432/the_open_shelf_test"
```

Run only the auth integration test:

```powershell
npm run test:auth-integration
```

Run the full backend suite (includes the integration test):

```powershell
npm test
```

The test scripts preload `disable-dotenv-preload.js` so backend modules that import `dotenv/config` cannot load a developer's `.env` during tests. `TEST_DATABASE_URL` is the only connection source used by the integration test.

## Covered scenarios

Reader and library registration, duplicate registration, successful and invalid login, rejection of pending and suspended accounts, `/auth/me` with and without an auth cookie, and logout cookie clearing. The integration test also checks public response fields and performs exact-email cleanup after the run.
