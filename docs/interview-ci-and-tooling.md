# CI and tooling demonstrations

## GitHub Actions walkthrough

Open [.github/workflows/insurance-automation.yml](../.github/workflows/insurance-automation.yml). The workflow checks out three repositories into sibling directories, provisions a disposable MongoDB service, installs locked dependencies and Chromium, and publishes Cucumber evidence even when tests fail. PRs run smoke scenarios. Pushes to main and manually dispatched runs execute the full suite.

Set repository variables INSURANCE_UI_REPOSITORY and INSURANCE_API_REPOSITORY to owner/repo. Optionally provide INSURANCE_UI_REF and INSURANCE_API_REF to target known revisions. For private sibling repositories, provide INSURANCE_READ_TOKEN with read-only access to both. Fork PRs generally cannot use repository secrets. Use a trusted branch or publicly readable test repositories for that case. Keep this workflow on pull_request and avoid running untrusted fork code in a secret-bearing event.

The three local folders are already isolated. This is a workflow example awaiting hosted repository configuration. For production branch protections, make the cucumber check required after a successful configured run. For failure diagnosis, open the uploaded report and trace, then compare the sibling refs, lockfiles, database readiness and runner versions.

## Postman and Newman

Import [insurance.postman_collection.json](postman/insurance.postman_collection.json). Set baseUrl to an isolated API you control. Use the request folder ordering to show generated registration data, a login post-response script that captures the token, and the listing query parameter. The Plans folder demonstrates the same 208 USD calculation as the Cucumber feature.

With a compatible Newman installation and a running isolated API:

    npx newman run docs/postman/insurance.postman_collection.json --env-var baseUrl=http://127.0.0.1:5101

Do not point this collection at a production environment. It creates a synthetic account. The local Cucumber runner creates and stops its test API for its own test commands, so the collection needs an independently running isolated API.

## REST Assured equivalent

These examples show how the same contract would look in Java. The runnable project uses TypeScript and Playwright's HTTP client.

    given().baseUri(base).accept(ContentType.JSON)
        .when().get("/plans")
        .then().statusCode(200).contentType(ContentType.JSON);

    given().baseUri(base).contentType(ContentType.JSON)
        .body(Map.of("planId", 2, "riderIds", List.of("accident")))
        .when().post("/estimates")
        .then().statusCode(200).body("monthlyTotal", equalTo(208));

    given().baseUri(base).auth().oauth2(token).queryParam("page", 1)
        .when().get("/my-applications")
        .then().statusCode(200).body("hasNext", equalTo(false));

In a Maven project, keep reusable request setup in a RequestSpecification and run through mvn test. In this project, the analogous layers are the Playwright API fixture, InsuranceApi client and Cucumber profiles.

## Interview examples for capabilities outside the portal

- **PUT, PATCH and DELETE.** Run the draft lifecycle scenario in the API feature. It creates a draft, updates only the note with PATCH, replaces the full application with PUT, then checks repeated DELETE returns 204 and GET returns 404.
- **Path parameters and multipart.** GET /applications/{reference} returns the signed-in agent's application by reference. A proposed POST /applications/{reference}/documents would accept multipart fields and validate document type. The browser-only lab exercises file selection and downloads.
- **Direct MongoDB validation.** Resolve the isolated run database, find one policy by returned reference, then compare its product and issue state. The existing suite verifies persistence by reading the agent application list.
- **Latency and load.** A functional test can enforce an agreed request deadline. A separate load test would measure quote throughput and latency percentiles on controlled infrastructure. Keep a benchmark claim tied to real measurements.
- **Video and authentication state.** To record a failure, enable recordVideo when constructing the browser context and retain failed videos after it closes. The current app holds the auth token in React state, so this suite signs in through the portal after API setup. storageState is useful when an app persists supported browser storage.
- **PR review example.** Ask a reviewer to inspect the scoped Standard Plan locator, verify the request listener starts before the click, check the 208 USD business assertion, and review failed artifacts rather than adding a fixed wait.
