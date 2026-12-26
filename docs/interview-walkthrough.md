# Interview walkthrough

## Five-minute screen-share order

1. **Open the automation root.** Show that it is a separate TypeScript project with its own package manifest, lockfile, and runner. The UI and API are sibling applications.
2. **Start with the business requirement.** Open `features/agent-specification.feature` and read the Given, When, and Then for registration, prefilled email, and arrival at the application workspace.
3. **Follow one step into code.** Open `features/steps/agent-ui.steps.ts`. The step describes intent and asserts the result. Follow the registration call into `src/pages/agent-portal.ts` to show accessible locators and reusable browser actions.
4. **Explain isolation.** Show `src/fixtures`, `features/support/hooks.ts`, and `features/support/world.ts`. Tags opt into the browser or HTTP fixture. Each scenario receives a fresh World and context. The browser process is reused within a worker. Hooks dispose of contexts after each scenario.
5. **Show configuration and data.** Open `config/local.properties` and its validating loader. Environment variables override file values. Then show `src/data` for unique agents and the reusable application payload. The runner starts loopback services and generates a database name and signing secret per run.
6. **Show the API counterpart.** Open `features/agent-qa.feature` and `src/api/insurance-api.ts`. Point out the readiness check, positive and negative registration, sign-in, and concurrent submission retries. Duplicate submission coverage checks that both responses share the same reference and that the list contains one record.
7. **Run and show evidence.** Run `npm test`. Open `reports/cucumber.html` and trace the scenario back to the feature and steps. For a targeted demo use `npm run test:ui` or `npm run test:api`.

## Questions you can answer with this code

| Question | Answer |
| --- | --- |
| Why Cucumber with Playwright? | Cucumber runs the Gherkin scenarios and owns hooks and scenario state. Playwright drives the browser, makes HTTP calls, and provides web-first locator assertions. |
| Where are the fixtures? | `src/fixtures` owns resource creation. Tagged Cucumber hooks call the fixtures. There is a fresh browser context or API request context per scenario. |
| What does Page Object Model buy you? | Locators and reusable browser actions are centralized in `src/pages`. UI changes usually affect the page object while observable behavior and assertions stay in the steps. |
| How do you reduce flaky tests? | Use user-facing role and label locators, Playwright's auto-waiting and retrying assertions, service readiness checks, and unique test data. |
| How do you avoid shared state? | A fresh World and agent per scenario, separate contexts, and a run-specific MongoDB database. Records remain in that test database for inspection. |
| How do you troubleshoot a failure? | Read the failing step in the HTML report, inspect its screenshot, and open its Playwright trace with `npx playwright show-trace <zip-path>`. |
| What is parallel-safe today? | The browser is shared only in the worker, while contexts and agent identities are fresh per scenario. Concurrent independent runs need different UI and API ports. Default runs are sequential. |
| What is covered end to end? | Browser registration and sign-in use the real API and database. The browser test stops at the workspace, while policy submission and retry behavior are covered by the API scenario. |
