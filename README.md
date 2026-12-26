# Insurance Playwright + Cucumber automation

This standalone TypeScript project uses Cucumber.js to run Gherkin scenarios, Playwright for browser and HTTP automation, and the Page Object Model for reusable browser actions and locators.

## Run locally

Use Node.js 22 or newer and local MongoDB on port 27017. Set `MONGO_PORT` if your local listener uses a different port. Keep insurance-automation, insurance-ui, and insurance-api as sibling folders. Run `npm ci` in all three folders, then run the following from insurance-automation.

    npx playwright install chromium
    npm run typecheck
    npm test

To use Microsoft Edge in PowerShell, set `$env:PLAYWRIGHT_CHANNEL = 'msedge'` before running the tests.

Run either grouped suite with one command:

    npm run test:smoke
    npm run test:regression

On Windows, double-click **Run Smoke Tests.cmd** or **Run Regression Tests.cmd** to run the same groups without entering a command. Double-click **Run Insurance Tests.cmd** for the daily practice suite or **Watch Insurance UI.cmd** to see the operations browser scenario. The latter is also available as `npm run watch:ui`. These use the same runner and reports as the terminal commands. When API dependencies or browser binaries are in custom locations, set `INSURANCE_API_NODE_PATH` or `PLAYWRIGHT_BROWSERS_PATH` in the ignored `config/machine.local.properties` file. An explicit environment variable takes precedence.

- **Smoke** is the fast critical-path gate: service readiness, public catalog and estimates, agent registration/sign-in, and application submission through both API and UI.
- **Regression** runs every stable scenario, including smoke plus negative validation, authorization, retry, draft, pagination, browser recovery, and operations work-queue coverage.
- Smoke reports are written to `reports/cucumber-smoke.*`; regression reports are written to `reports/cucumber-regression.*`.

- `npm run practice` runs the daily smoke, practical and operations scenarios.
- `npm run practice:api` runs the daily API-only subset.
- `npm run test:ui` runs the browser scenarios.
- `npm run test:api` runs API scenarios and starts only the backend.
- Local executions automatically open the HTML report for the selected profile. Set `OPEN_REPORT=false` to skip the browser launch. CI saves reports without opening them. The full-suite report is `reports/cucumber.html`. Machine-readable results are in `reports/cucumber.json`. Failed browser scenarios save a Playwright trace and attach a screenshot to the report.

Each run uses a separate MongoDB database with the prefix `insurance_e2e_`. Test records remain there for inspection. The runner starts and stops its own instances on ports 3100 (UI) and 5101 (API); keep those ports free.

## Configuration and project layout

See [the interview walkthrough](docs/interview-walkthrough.md) for the screen-share order and questions.

- `config/local.properties` contains browser, timeout, and port defaults. Environment variables of the same name take precedence.
- `src/fixtures` creates isolated browser and API resources for the tagged Cucumber hooks.
- `src/data/application-data.ts` provides the application submission payload.

- `features/*.feature` contains Gherkin scenarios and UI/API tags.
- `features/steps` contains step definitions and assertions.
- `features/support` contains scenario state and lifecycle hooks.
- `src/pages/agent-portal.ts` contains the page object.
- `src/api/insurance-api.ts` contains the reusable API client.
- `src/data/agent-data.ts` provides unique synthetic agents.
- `scripts/run.cjs` manages isolated services and runs Cucumber.

## Interview practice

Start with [the 340 numbered questions and answers](docs/interview-questions-and-answers.md), then use the tagged API and UI features to demonstrate runnable examples. [CI and tooling](docs/interview-ci-and-tooling.md) covers GitHub Actions, the Postman collection, and REST Assured equivalents.

## Run the new practical examples

    npm run test:api -- --tags @practical
    npm run test:ui -- --tags @practical

The application validation scenario prints HTTP 200 with valid=false and APPLICATION_INVALID. The same API feature exercises POST, GET, PATCH, PUT and DELETE on real drafts. The UI feature submits a policy through the real portal and checks the reference in the submitted applications table.

## Feature files and interview coverage

| Feature | Contents |
| --- | --- |
| [Agent Specification](features/agent-specification.feature) | Normal portal registration and sign-in. |
| [Agent QA](features/agent-qa.feature) | Normal API regression for readiness, agent accounts, and duplicate submission retries. |
| [Interview Questions API](features/interview-questions-api.feature) | Tagged API interview exercises. |
| [Interview Questions UI](features/interview-questions-ui.feature) | Tagged Playwright interview exercises. |
| [Operations work queue](features/operations-work-queue.feature) | Staff routing, queue filters, note persistence, role checks, stale revisions and browser reopen. |

Run npm test for all features, then npm run report:coverage to generate reports/interview-coverage.md. The coverage report lists each distinct question ID and the scenario or examples that exercise it. To practice only interviews, run npm run test:api -- --tags @interview or npm run test:ui -- --tags @interview.
