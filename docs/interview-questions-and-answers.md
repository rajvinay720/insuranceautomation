# Insurance automation interview questions and answers

Question numbers match the supplied PDF. Scenario tags link representative questions to executable evidence. Live cases use the insurance API and portal. The `@lab` scenario uses synthetic content, and proposals for missing endpoints or tooling are interview design examples. See [CI and tooling](interview-ci-and-tooling.md) and [the project walkthrough](interview-walkthrough.md).

## API foundations

**Q001. What is API testing?**

Test the HTTP contract directly; GET /plans checks headers, fields and insurance data.

**Q002. Why do we test APIs if UI testing is already there?**

Use API tests for rejection rules and seed the hybrid browser scenario through POST /register.

**Q003. What HTTP methods have you used?**

GET /plans reads and POST /register writes. PUT, PATCH and DELETE are design examples here because this API exposes no corresponding policy routes.

**Q004. What is the difference between PUT and PATCH?**

For a future policy resource, PUT replaces its representation and PATCH changes selected fields, such as a mailing address.

**Q005. What do you validate in an API response?**

Check status, content type, field types and business values; Standard plus accident totals 208 USD.

**Q006. What is a request?**

POST /estimates sends JSON planId and riderIds to the test API origin.

**Q007. What is a response?**

The estimate response includes a status and JSON with component premiums and the total.

**Q008. What is a status code?**

Take the status from the HTTP response: plans 200, policy submission 201, incompatible rider 400.

**Q009. What is 200 vs 201 vs 204?**

A list can return 200, submission 201, and a future bodyless operation 204; never parse a 204 as JSON.

**Q010. What is 400?**

Send an unsupported rider combination and assert 400 with the expected error.

**Q011. What is the difference between 401 and 403?**

Without a bearer token the application listing returns 401. A signed-in agent is forbidden from the admin policy route (403).

**Q012. What is 404?**

A missing route returns 404; a future policy lookup should also return 404 for an unknown reference.

**Q013. What is 409?**

Reusing an idempotency key with a different policy payload should return 409; the identical-payload retry is covered end to end.

**Q014. What is 500?**

An unexpected server failure can return 500. Use the synthetic catalog outage browser scenario to demonstrate error handling; it stubs 503.

**Q015. Can POST return 200?**

Registration and estimates return 200 according to their current contracts.

**Q016. What is a header?**

The catalog checks response Content-Type; submissions send Authorization and Idempotency-Key.

**Q017. What is Content-Type?**

Quote requests contain application/json, so Express can parse the body.

**Q018. What is Accept header?**

The catalog API client can send Accept: application/json when requesting JSON.

**Q019. What is a path parameter?**

A future GET /applications/{reference} would put the reference in the path; today use GET /my-applications.

**Q020. What is a query parameter?**

The Playwright API client passes page through its params option to GET /my-applications.

**Q021. Path parameter vs query parameter?**

A path identifies a resource; page=2 controls the collection view independently.

**Q022. What is JSON?**

The quote JSON includes nested and array values, such as riderIds, and uses numbers for premiums.

**Q023. What is API chaining?**

Register, sign in, extract the token, submit a policy, then find its returned reference in the agent listing.

**Q024. What is idempotency?**

Two simultaneous policy submissions with the same key and payload return one reference and create one record.

**Q025. What is authentication?**

Sign in with synthetic agent credentials and pass the returned bearer token to the submission endpoint.

**Q026. Authentication vs authorization?**

Login establishes an agent identity; authorization determines whether that agent can use a route.

**Q027. How do you handle a token that changes?**

Use the token returned from POST /login inside the scenario World.

**Q028. How do you test negative scenarios?**

Use the invalid-email test, estimate Scenario Outline and invalid-page test to show distinct negative cases.

**Q029. API returns 200 but wrong data. Is the test passed?**

A 200 estimate with a total other than 208 fails the business assertion.

**Q030. How do you validate API data against a database?**

For a DB test, query the run-specific test database by policyNumber and compare product and issue state. The suite checks persistence through the public listing.

**Q031. What is response time testing in functional API testing?**

A functional timeout is a bound for the test; use a separate repeated load test and agreed percentile for a performance claim.

**Q032. What is API contract testing?**

The plan contract scenario checks required JSON fields, types and response headers.

**Q033. What is schema validation?**

Check the list, object properties and rider arrays at runtime after parsing; TypeScript types alone do not validate JSON.

**Q034. What is pagination?**

Use page=1 for an empty fresh account and page=0 for input validation. A full boundary test would seed more than 20 policies.

**Q035. How do you test sorting and filtering?**

The UI catalog checks sorted and filtered plan cards. The listing API exposes pagination and has a fixed sort order.

## Postman

**Q036. What is Postman?**

Use the included Postman collection to explore registration, login, listing and estimates.

**Q037. How do you create a request in Postman?**

Import the collection, choose Register agent, and send the generated JSON to the local baseUrl.

**Q038. What are collections in Postman?**

The included Insurance interview collection groups the agent workflow and plan estimates.

**Q039. What are folders inside a collection?**

The collection folders separate Agent account from Plans.

**Q040. What are environment variables?**

Set baseUrl to the desired test API origin for a Postman environment; the collection defaults to the local test port.

**Q041. What is the difference between collection and environment variables?**

Collection token belongs to this workflow; an environment baseUrl can switch between approved synthetic test environments.

**Q042. What is a global variable?**

A global baseUrl would affect unrelated collections; keep the insurance baseUrl scoped instead.

**Q043. How do you pass a value from one API to another in Postman?**

The login post-response script saves token, and the next request uses it as a bearer token.

**Q044. How do you validate status code in Postman?**

The registration script checks pm.response.to.have.status(200).

**Q045. How do you validate response body in Postman?**

The estimate script checks pm.response.json().monthlyTotal equals 208.

**Q046. What are pre-request scripts?**

The collection generates a unique synthetic email and password before registration.

**Q047. What are Tests scripts?**

Login assertions run after the response, then store the token for the following request.

**Q048. How do you handle dynamic data in Postman?**

Create a synthetic unique email per collection iteration so registration remains repeatable.

**Q049. How do you handle bearer token in Postman?**

The listing uses a bearer token populated by login; credentials and token are task-local values.

**Q050. What is Collection Runner?**

Run the included collection in order to perform register, login, list, and estimate.

**Q051. What is Newman?**

Newman is a CLI runner for a compatible exported collection; the optional command is in the guides.

**Q052. Can Postman be used in Jenkins or GitHub Actions?**

Use Newman after starting the isolated API in Jenkins or GitHub Actions. The included workflow runs Cucumber.

**Q053. How do you test multiple data sets in Postman?**

For quote combinations, loop CSV/JSON rows through the Runner and reference the variables in the JSON payload.

**Q054. How do you debug a Postman request?**

Use the Postman Console to confirm URL, params and status while keeping token and password out of shared logs.

**Q055. How do you test file upload in Postman?**

For a future supporting-document endpoint, use Body > form-data and choose File. The current browser lab supplies the upload example.

**Q056. How do you test form-data?**

Choose text fields such as reference plus a file field; let Postman set the multipart boundary. The insurance API currently accepts JSON.

**Q057. How do you send raw JSON?**

The collection sends raw JSON with application/json for registration, login and estimate.

**Q058. How do you test query parameters in Postman?**

Use the Params tab for page=1 on the agent application listing.

**Q059. How do you test path parameters in Postman?**

For a future GET /applications/{{reference}}, substitute reference in the path. The live API uses the collection listing.

**Q060. How do you compare Postman and REST Assured?**

Explore /estimates in Postman; automate the same contract in this project's Playwright HTTP client or a Java REST Assured suite.

**Q061. When would you use Postman even if REST Assured automation exists?**

Use Postman to reproduce the incompatible rider error and compare it with the automated Scenario Outline.

**Q062. What do you export from Postman?**

Export the collection and environment defaults without populated agent passwords or session tokens.

**Q063. How do you avoid exposing secrets in Postman?**

Generate ephemeral credentials and clear collection session variables after the listing; keep shared exports free of real credentials.

## REST Assured

**Q064. What is REST Assured?**

REST Assured is a Java HTTP test DSL; the same insurance workflow here uses Playwright's TypeScript request client.

**Q065. Explain given-when-then in REST Assured.**

Translate preconditions, call and assertions to Cucumber Given/When/Then or REST Assured given().when().then().

**Q066. How do you send a GET request?**

The Java equivalent is given().baseUri(base).when().get("/plans").then().statusCode(200).

**Q067. How do you send a POST request?**

For the estimate, configure JSON, pass the request object to body(), post("/estimates"), and assert 200 plus the total.

**Q068. How do you pass a path parameter?**

For a future detail endpoint use pathParam("reference", reference).get("/applications/{reference}").

**Q069. How do you pass a query parameter?**

The Java equivalent is queryParam("page", 1).get("/my-applications").

**Q070. How do you pass headers?**

Use header("Accept", "application/json") or keep it in the reusable request specification.

**Q071. How do you pass a bearer token?**

Use auth().oauth2(token) with the synthetic agent token for the listing.

**Q072. How do you extract a value from response?**

Extract the submission reference with response.path("policyNumber"); the TypeScript steps parse response.json().

**Q073. What is JSONPath?**

For the estimate, JSONPath can select monthlyTotal or the first entry of riderIds.

**Q074. How do you perform API chaining in REST Assured?**

Extract the login token, apply it to submission, then extract policyNumber for the list assertion.

**Q075. What is RequestSpecification?**

A Java RequestSpecification centralizes base URI and reusable JSON settings; see the API fixture and client analog.

**Q076. Why use RequestSpecification?**

It keeps the same base URI and default headers across the plan, rider and account calls.

**Q077. What is ResponseSpecification?**

A JSON response specification can assert common content type while endpoints retain their own status expectations.

**Q078. What is serialization?**

Passing the estimate object as data produces JSON; Java would serialize a POJO using its configured mapper.

**Q079. What is deserialization?**

Parse the quote JSON into a usable object, then validate its fields because parsing alone does not prove the contract.

**Q080. Why use POJO classes?**

A typed Agent model keeps shape and intent readable when calling register, analogous to a Java POJO.

**Q081. How do you send a POJO as request body?**

For a Java quote request use contentType(JSON).body(quoteRequest).post("/estimates").

**Q082. How do you deserialize response to POJO?**

Map the estimate to EstimateResponse with as(EstimateResponse.class) when using Java and a matching mapper.

**Q083. How do you validate a JSON schema?**

Use a checked-in schema with Java's schema matcher for GET /plans. Here the runtime contract scenario checks headers and field types.

**Q084. How do you validate response time?**

Use the API request timeout for a functional bound; define a separate performance SLA and use a load tool to measure it.

**Q085. How do you log request and response?**

On failures, attach only sanitized request/response metadata. Never log agent passwords or bearer tokens.

**Q086. How do you handle different environments?**

Read loopback ports and browser settings from local.properties and override per environment.

**Q087. How do you handle secrets?**

The local runner generates a synthetic JWT secret and the workflow can use a read-only checkout secret for private sibling repos.

**Q088. How do you test negative cases?**

Use outline rows for unknown plan, incompatible rider and duplicate rider. Assert 400 and the business error message.

**Q089. How do you test headers in response?**

Read the content-type header and check the expected application/json media type even if a charset is present.

**Q090. How do you validate nested JSON?**

Read the policy reference from the nested items array in the authenticated listing.

**Q091. How do you validate arrays in a response?**

Check the catalog is an array and verify each plan's rider IDs are strings.

**Q092. What is Hamcrest used for?**

In Java, equalTo(208) is a Hamcrest matcher for monthlyTotal; the TypeScript suite uses Node assert.

**Q093. How do you create reusable API methods?**

InsuranceApi keeps reusable endpoint calls so scenarios can focus on the business assertion.

**Q094. How would you structure a REST Assured framework?**

The analogous Java layers are services, models, fixtures and tests. Show the separate client, typed agent data and Cucumber state here.

**Q095. Where do you keep endpoints?**

InsuranceApi owns endpoint paths; local.properties owns ports.

**Q096. How do you handle authentication for many tests?**

Authenticate in the scenario with its synthetic agent and reuse its token for that workflow. Use scoped worker caching only for safe read-only tests.

**Q097. How do you validate a created record?**

After submission, find the returned policyNumber in the agent's list and assert the persisted status and count.

**Q098. How do you clean up test data?**

Use a new local test database per run; keep it for inspection. A future cleanup job would remove only databases owned by that run.

**Q099. How do you handle random test data?**

Generate a UUID for the agent email and idempotency key; keep sample product and ownership values readable.

**Q100. How do you test API errors?**

The estimate outline checks code and error text; a future invalid-submission persistence check compares the listing before and after.

**Q101. What is the difference between hard assertion and soft assertion in API testing?**

Use hard assertions for authentication and status. For independent catalog fields, aggregate errors only if that improves diagnosis.

**Q102. How do you run REST Assured tests from Maven?**

Use mvn test for a Java suite. This TypeScript automation project uses npm run test:api.

**Q103. How do you run REST Assured in CI?**

A Java pipeline installs a JDK and calls mvn test; the supplied GitHub workflow installs Node and calls the Cucumber scripts.

**Q104. What would you do if the same API test passes locally but fails in CI?**

Compare configured ports, Mongo health, checkout refs, Node and dependency versions, and look at the CI report.

**Q105. How do you avoid dependent API tests?**

Each agent scenario creates its own account. Registration, login and submission stay together within one dependent workflow.

**Q106. What is a common mistake in API automation frameworks?**

Keep raw HTTP calls in InsuranceApi and business assertions in step definitions rather than collecting everything in a mega-test.

## Cucumber and BDD

**Q107. What is Cucumber?**

Cucumber executes the business-readable registration and insurance API features.

**Q108. What is BDD?**

Describe expected behavior with examples, such as an agent seeing their registered email on sign-in.

**Q109. What is Gherkin?**

Gherkin is the syntax used in the UI and API feature files.

**Q110. What is a feature file?**

A feature groups runnable examples, such as the catalog and agent registration in the UI feature.

**Q111. What is Given, When and Then?**

Given prepares an agent account, When signs in, and Then verifies the workspace.

**Q112. What is And?**

And adds that a returned policy reference appears in the submitted applications list.

**Q113. What is a step definition?**

A step binds insurance feature text to a TypeScript function that delegates to a client or page.

**Q114. How does Cucumber map a feature step to Java code?**

Java uses annotations; here Cucumber.js registers expressions with Given, When and Then.

**Q115. What is Scenario Outline?**

The invalid estimate outline runs the same expectation for multiple plan/rider combinations.

**Q116. Scenario vs Scenario Outline?**

One scenario is one business example; each Examples row is a separate execution of the outline.

**Q117. What is Examples?**

Examples supplies the plan IDs, rider IDs and expected status for the estimate outline.

**Q118. What is DataTable?**

DataTable passes the expected sorted plan list as one argument to a single UI step.

**Q119. Scenario Outline vs DataTable?**

The estimate outline repeats the test; the catalog table compares several values in one test.

**Q120. What are hooks?**

Hooks provision or dispose resources around scenarios; see the tagged World setup.

**Q121. What is @Before hook used for?**

Before creates a browser or API fixture based on the scenario tags.

**Q122. What is @After hook used for?**

After captures browser failure evidence and disposes scenario resources.

**Q123. What are tags?**

Tags group tests. The framework uses @ui, @api, @hybrid, @smoke and @lab.

**Q124. How do you run only smoke scenarios?**

Use npm test -- --tags @smoke to select the critical live examples.

**Q125. Can one scenario have multiple tags?**

A hybrid scenario uses @hybrid in addition to the UI feature tag.

**Q126. What is glue?**

Cucumber glue connects feature text to code; cucumber.cjs declares require globs for steps and support.

**Q127. What is dryRun?**

Use npm test -- --dry-run to resolve step definitions without executing scenario actions; this wrapper still starts services.

**Q128. What is monochrome?**

Monochrome is a Java-runner output option. In the Node terminal use NO_COLOR=1 for plain diagnostic output where supported.

**Q129. What is plugin in Cucumber options?**

Cucumber format entries configure progress, HTML and JSON outputs; Java has its plugin option.

**Q130. What happens if a step definition is missing?**

A missing registration step is undefined and causes the suite to exit unsuccessfully.

**Q131. What happens if two step definitions match the same step?**

Two matching expressions make the step ambiguous; use one clearly named expression.

**Q132. How do you avoid duplicate step definitions?**

Reuse common steps such as the annuity workspace assertion and keep expressions focused on business terms.

**Q133. Should Selenium or Playwright code be written directly in step definitions?**

Delegate catalog actions and file events to page objects; retain scenario logic and assertions in steps.

**Q134. How do Cucumber and Page Object Model work together?**

Gherkin calls the registration steps, which use AgentPortal for browser interaction.

**Q135. How do you share data between steps?**

The fresh InsuranceWorld stores this scenario's agent, response and token.

**Q136. How do you manage WebDriver or browser per scenario?**

The browser fixture shares a process within the worker and creates a fresh BrowserContext and Page per scenario.

**Q137. How do you take screenshot when a Cucumber scenario fails?**

The failure hook captures a screenshot and attaches it to the HTML report.

**Q138. Can Cucumber run in parallel?**

Run npm test -- --parallel 2 for Cucumber worker parallelism; the suite defaults to sequential execution.

**Q139. What issues happen in parallel execution?**

Shared accounts and records can collide; each scenario creates a unique email and context.

**Q140. What is Background?**

Background is a shared visible precondition. The registered-agent rule groups scenarios that need a signed-in agent.

**Q141. When should you avoid Background?**

Keep selective login setup under its rule or scenario so public quote and readiness tests remain independent.

**Q142. What is Rule in Gherkin?**

Rule groups API cases by an explicit business rule, such as signed-in access to paginated applications.

**Q143. Can Cucumber be used for API testing?**

The API feature drives the Playwright request context directly without opening a browser.

**Q144. Why use Cucumber instead of plain TestNG/JUnit?**

Use Cucumber when stakeholders benefit from reading the insurance examples; plain runner tests can suit lower-level checks.

**Q145. What are disadvantages of Cucumber?**

Gherkin adds translation and maintenance overhead; avoid turning every click into a step.

**Q146. What makes a good Gherkin scenario?**

A good scenario communicates one behavior such as rejection of an incompatible rider.

**Q147. Give an example of a bad Gherkin step.**

A brittle example is “click the second green button and wait three seconds.”

**Q148. Give an example of a good Gherkin step.**

A business example is “the customer requests a Standard Plan estimate with accident coverage.”

**Q149. How do you handle login reuse in Cucumber?**

Use the API to prepare accounts for unrelated UI checks and preserve the true registration test for the sign-up requirement.

**Q150. How do you manage test data in Cucumber?**

Use a fresh agent factory, a sample application payload and Gherkin Examples for variation.

**Q151. How do Cucumber tests run in CI?**

The GitHub workflow installs dependencies and Chromium, starts MongoDB and runs tagged Cucumber profiles.

**Q152. Your step-definition class has become 2,000 lines. What will you do?**

Split by portal, catalog and API behavior and extract locator/HTTP details to reusable objects.

**Q153. Should every UI click have a Cucumber step?**

Use one business action for requesting the estimate, even though it selects a plan, picks a rider and submits.

## Playwright

**Q154. What is Playwright?**

Playwright drives the insurance portal and calls its HTTP API from the same TypeScript framework.

**Q155. Why Playwright when Selenium exists?**

Playwright offers web-first assertions, network interception and isolated browser contexts that fit this app; Selenium remains viable.

**Q156. What is Browser in Playwright?**

Browser is the underlying Chromium process, reused by the UI fixture within a worker.

**Q157. What is BrowserContext?**

BrowserContext stores isolated cookies and storage for one UI scenario.

**Q158. What is Page?**

Page is one tab. The policy lab opens a second Page for the receipt.

**Q159. What locator strategy do you prefer?**

Prefer roles and accessible names, such as the button named Calculate estimate.

**Q160. Why avoid long XPath?**

A long position-based XPath breaks when plan cards move; scope a button to the Standard Plan by role and heading.

**Q161. What is auto-waiting?**

Playwright waits for actionability, such as the estimate button becoming enabled.

**Q162. Do you use waitForTimeout?**

Use the quote response event and visibility assertions instead of sleeps.

**Q163. What are web-first assertions?**

toBeVisible and toHaveText retry while the portal loads results.

**Q164. What is Page Object Model?**

Page objects encapsulate the catalog, agent portal and synthetic document controls.

**Q165. Why use POM?**

The Standard Plan button can change its markup without changing the Gherkin estimate step.

**Q166. What are fixtures in Playwright?**

Fixtures provide fresh browser or HTTP contexts, owned by the Cucumber hooks in this project.

**Q167. What is playwright.config.ts used for?**

Playwright Test uses playwright.config.ts; this Cucumber suite uses cucumber.cjs plus local.properties.

**Q168. How do you handle multiple environments?**

Override safe loopback ports and browser settings through environment variables.

**Q169. How do you handle login for many tests?**

Use API account creation for faster UI sign-in scenarios. The app keeps its token in memory, so storageState alone will not restore that session.

**Q170. What is storageState?**

storageState snapshots supported browser storage. The agent token is held in React state, so use the login action instead of reusing a stale storage file.

**Q171. How do you handle a new tab?**

Start waitForEvent('popup') before the sample receipt click and await both.

**Q172. How do you handle iframe?**

Use frameLocator to reach the sample policy preview heading in the synthetic lab.

**Q173. How do you upload a file?**

Use setInputFiles with a synthetic in-memory supporting document.

**Q174. How do you handle download?**

Start the download listener before clicking the sample summary link and check its filename and completion.

**Q175. How do you handle alerts or dialogs?**

Capture and accept the sample submit dialog, then verify its message and the page state.

**Q176. How do you handle dropdowns?**

Use selectOption for the budget and sort controls.

**Q177. How do you handle dynamic elements?**

Scope locators by accessible roles and wait on the actual displayed plan or quote.

**Q178. How do you handle tables?**

For submitted applications, use a row scoped by policy reference and inspect its status cell; the current persistence test checks this via the API list.

**Q179. How do you take screenshots?**

The Cucumber failure hook calls page.screenshot and attaches the image.

**Q180. What is Playwright trace?**

A failure ZIP records actions, network, screenshots and snapshots; open it with playwright show-trace.

**Q181. What is video recording used for?**

For a future CI-only recording, set recordVideo on the scenario context and keep failed videos after context close.

**Q182. How do retries work?**

Pass --retry 1 to Cucumber for diagnosis; fix the actual catalog or synchronization issue.

**Q183. How do you run tests in parallel?**

Pass --parallel 2 to Cucumber and keep contexts and synthetic data independent.

**Q184. What problem can parallel execution create?**

Shared test ports need distinct values across separate runs; shared scenario data is avoided with UUIDs.

**Q185. How do you tag tests?**

Use @smoke for a fast gate and @lab to run the synthetic browser exercises.

**Q186. How do you skip a test?**

At runtime use Cucumber World pending/skip behavior only when intentional; prefer tag selection and track temporary exclusions.

**Q187. How do you run one test file?**

Use npm run test:ui -- features/agent-specification.feature to run that feature.

**Q188. How do you run in headed mode?**

Set HEADLESS=false in local properties or the process environment.

**Q189. How do you debug a Playwright test?**

Use the failure trace, report, screenshots and HEADLESS=false. PWDEBUG can enable Playwright debugging locally.

**Q190. What is network interception?**

The outage case intercepts GET /plans and verifies the real retry path after the stub is removed.

**Q191. What is route in Playwright?**

The catalog object fulfills mocked 503 responses until the retry step removes the route through page.route.

**Q192. How do you wait for an API response from the UI?**

Register waitForResponse before clicking Calculate estimate and assert the result and displayed total.

**Q193. Can Playwright do API testing?**

The API feature uses Playwright APIRequestContext through InsuranceApi.

**Q194. How do you combine API and UI testing?**

The hybrid scenario creates an agent with HTTP and signs in through the real UI.

**Q195. What is APIRequestContext?**

APIRequestContext issues HTTP requests and is disposed by the API fixture after each scenario.

**Q196. How do you manage test data?**

Keep synthetic application payloads in src/data and generate a unique agent per World.

**Q197. How do you handle secrets in Playwright?**

The runner creates an ephemeral signing secret; the GitHub workflow uses secret storage for private checkout credentials.

**Q198. How do you generate reports?**

Cucumber config emits HTML and JSON; Playwright supplies screenshot and trace evidence.

**Q199. How do you configure screenshots only on failure?**

The After hook captures a screenshot only for a failed browser scenario.

**Q200. How do you configure trace?**

Start tracing on the scenario context and save a ZIP only on failure.

**Q201. Test passes locally but fails in CI. What do you check?**

Compare Node/browser versions and fixtures and open the uploaded failure evidence; confirm MongoDB and both checkout refs.

**Q202. How do you reduce flaky Playwright tests?**

Use auto-waiting, semantic locators, observable signals and isolated data instead of fixed sleeps.

**Q203. How would you design a Playwright framework?**

Show features, steps, POM, API client, data, fixtures, environment and runner layers.

**Q204. What would your Playwright folder structure look like?**

Open the README's project map. Cucumber config controls execution, and application objects live under src.

**Q205. How do you decide what belongs in a page object?**

Keep form actions and locators in AgentPortal, with the prefilled-email assertion in the step.

**Q206. Should page objects contain test data?**

Pass a synthetic agent from the World into the page object instead of embedding credentials.

**Q207. How do you reduce execution time for a large suite?**

Seed agents through the API where registration itself is outside the behavior under test; measure gains before increasing workers.

**Q208. You have 500 tests taking 3 hours. What will you do?**

Keep smoke tests on PRs, run broader cases separately and investigate the slowest tests before splitting workers.

**Q209. How would you migrate Selenium tests to Playwright?**

Migrate a high-value flow like agent registration first and compare it to the legacy Selenium result before scaling.

**Q210. What should not be automated?**

Keep visual judgment and exploratory suitability review manual when the expected result is subjective.

**Q211. How do you review a Playwright PR from a team member?**

Review whether the quote test checks both the response and display, uses stable labels, keeps data isolated and avoids sleeps.

**Q212. What is a bad Playwright locator example?**

A brittle selector would use article:nth-child(2); this suite identifies Standard Plan by its heading.

**Q213. What is a common Playwright framework mistake?**

Avoid combining selectors, authentication, payloads and every assertion in a single step file.

## TypeScript

**Q214. Why TypeScript with Playwright?**

TypeScript catches mismatched page actions and payload types before the insurance scenarios run.

**Q215. JavaScript vs TypeScript?**

TypeScript adds compile-time checks; tsx runs the transpiled code on Node.

**Q216. What is let?**

Use let for a reassigned worker browser or scenario-local counter.

**Q217. What is const?**

Use const for an immutable variable binding, such as the reference returned from submission.

**Q218. What is var and why do you avoid it?**

Use const or let for predictable block scope in the step and fixture modules.

**Q219. What is a data type?**

Types describe values; a premium is numeric and an application reference is a string.

**Q220. What is an interface?**

An interface could capture the stable shape of a quote response; runtime JSON still requires validation.

**Q221. What is a type alias?**

The Agent type alias names the synthetic account shape shared by the page and client.

**Q222. Interface vs type?**

Use an interface for an extendable contract or a type alias for a union of ownership rules.

**Q223. What is optional property?**

InsuranceWorld's browserFixture is optional because API-only scenarios never allocate a browser.

**Q224. What is a union type?**

An ownership union can allow individual, joint, trust or corporate and reject unknown values.

**Q225. What is an array?**

riderIds is an array of strings and application items is an array of records.

**Q226. What is an object?**

The sample application object groups product, annuitant, owner, beneficiaries and funding.

**Q227. What is a function?**

sampleApplication is a reusable function that creates a fresh policy payload.

**Q228. What is an arrow function?**

The API plan contract uses an arrow callback when mapping plans to IDs.

**Q229. What is async?**

An async step returns a promise; use it for browser or HTTP work.

**Q230. What is await?**

Await the estimate result and its JSON before checking monthlyTotal.

**Q231. Why is async/await important in Playwright?**

Await registration before asserting the sign-in email; otherwise the next action may race it.

**Q232. What is a Promise?**

The quote action uses Promise.all to join the request listener and click.

**Q233. What is try/catch?**

The browser fixture catches setup errors to close the context, then rethrows.

**Q234. Should every Playwright action be inside try/catch?**

Let locator failures surface with their diagnostics; catch only for cleanup or meaningful recovery.

**Q235. What is destructuring?**

The estimate action destructures the HTTP response from Promise.all.

**Q236. What is spread operator?**

Use spread to copy the synthetic agent before replacing the email for a negative test.

**Q237. What is rest parameter?**

The runner forwards extra CLI arguments with spread; a helper with ...args would collect them into an array.

**Q238. What is map?**

Map the plan catalog into its plan IDs before comparing [1, 2, 3].

**Q239. What is filter?**

Filter plan cards by the Standard Plan heading or the expected button within the card.

**Q240. What is find?**

Use find when looking for a returned policy reference in the agent list.

**Q241. What is forEach?**

Use forEach for a side effect such as logging sanitized statuses. Use for...of when awaiting assertions.

**Q242. What is reduce?**

The portal uses reduce to sum selected rider prices; the test checks the server total.

**Q243. What is class?**

AgentPortal is a class that groups locators and operations for the web page.

**Q244. What is constructor?**

Its constructor receives the Playwright Page supplied by the fixture.

**Q245. What is public/private?**

A private Page stays inside the object; the public registration method is available to steps.

**Q246. What is readonly?**

Readonly prevents reassigning locator fields after the constructor initializes them.

**Q247. What is inheritance?**

InsuranceWorld extends Cucumber World; use composition for page objects and HTTP clients.

**Q248. What is a module?**

The InsuranceApi file is a module with an exported class.

**Q249. What are import and export?**

The step imports sampleApplication, which is exported by the test-data module.

**Q250. What is undefined?**

The browser fixture remains undefined in an API-only scenario.

**Q251. What is null?**

download.failure returns null after a successful download, indicating no failure.

**Q252. What is strict equality (===)?**

Use strict equality for status === 200 and avoid silently matching "200".

**Q253. What is template literal?**

A template literal can build a readable failure reason including an insurance status without coercion surprises.

**Q254. What is enum?**

A role enum can name a fixed set, though Agent uses the narrower literal role "agent".

**Q255. What is generic in TypeScript?**

A reusable typed API envelope could use a generic such as ResponseBody<T>; runtime verification is still needed.

**Q256. What is any?**

Avoid any for the plans list because it hides mistakes such as treating the premium as a string.

**Q257. What is unknown?**

Treat untrusted catalog JSON as unknown until Array.isArray or another runtime guard narrows it.

**Q258. What is a callback?**

Playwright's route handler callback fulfills the synthetic catalog failure.

**Q259. What is scope?**

The token lives in one scenario World and should stay out of process-global state.

**Q260. What is hoisting?**

Use const or let and initialize values before reading them, such as creating the API context before calling register.

## Git, pull requests and CI/CD

**Q261. What is Git?**

Git versions the feature, step, data and report configuration source together.

**Q262. What is GitHub?**

GitHub hosts the separate projects and can run the insurance workflow on pull requests.

**Q263. What is a branch?**

Use a feature branch for changing commission or quote coverage independently.

**Q264. What is a commit?**

A commit records the insurance scenario and compatible step additions as one reviewable change.

**Q265. What is push?**

Push sends the reviewed automation branch to the GitHub remote for CI.

**Q266. What is pull?**

Pull retrieves upstream changes and integrates them according to team workflow.

**Q267. What is a pull request?**

A PR proposes changes such as adding an incompatible rider test and exposes its CI result.

**Q268. What is your normal PR flow?**

Branch, run typecheck and tests, push, open PR, address feedback, then merge after review and checks.

**Q269. Do you raise a new PR after review comments?**

Push corrections to the same branch, for example a stronger quote contract assertion.

**Q270. What do you review in automation PRs?**

Check the Gherkin intent, stability of locators, request assertions, synthetic account isolation and CI artifacts.

**Q271. What is approve vs request changes?**

Approve when coverage and quality are sufficient; request changes for issues such as committed credential data.

**Q272. What is a merge conflict?**

If two changes touch the estimate outline, resolve the conflicting rows and rerun the suite.

**Q273. What is rebase in simple words?**

Replay your branch on updated main according to team policy, then verify the insurance tests.

**Q274. What is CI?**

CI automatically installs and executes the synthetic insurance test suite for changes.

**Q275. What is CD?**

CD uses review and gated builds for delivery or deployment. This example workflow performs QA checks.

**Q276. What is GitHub Actions?**

The workflow checks out the three sibling projects, starts MongoDB, runs automation and uploads evidence.

**Q277. What triggers your Playwright pipeline?**

This example uses pull_request, pushes to main and manual workflow_dispatch.

**Q278. What does checkout do in GitHub Actions?**

Checkout places each repo in its expected sibling directory on the runner.

**Q279. Why do you use npm ci in CI?**

npm ci uses the committed lockfile so each insurance project installs reproducibly.

**Q280. Why install Playwright browsers in CI?**

Install Chromium and Linux dependencies because a fresh runner may lack them.

**Q281. What is headless execution?**

CI runs Chromium headlessly; use HEADLESS=false locally for a screen-share demo.

**Q282. How does a test failure fail the pipeline?**

Cucumber failures return a nonzero code through scripts/run.cjs, failing the job.

**Q283. What is an artifact?**

The uploaded reports directory contains Cucumber HTML and JSON plus traces where available.

**Q284. Why upload reports even when tests fail?**

Artifact upload uses always() so a failing quote scenario still has evidence.

**Q285. What is a CI status check on a PR?**

Require the insurance automation job check before merging a PR if the repo is configured for it.

**Q286. Why protect main branch?**

Protect main with required reviews and checks rather than relying on manual execution alone.

**Q287. How would you explain your CI/CD experience in an interview?**

Describe what this demo actually does and distinguish local verification from an executed GitHub-hosted run.

## Senior QA, leadership and metrics

**Q288. How do you explain your role as Senior Associate with lead activities?**

Explain your real ownership. As an example, say which annuity module you tested, reviewed or coordinated if that matches your work.

**Q289. How do you assign tasks to team members?**

Split the annuity work into ownership, beneficiary, quote and pipeline tracks according to risk and team capacity.

**Q290. How do you track assigned work?**

Track the application flow, quote and API coverage on the board with dependencies and blockers visible.

**Q291. What do you do when a team member is blocked?**

For stalled quote testing, check the catalog, mock only the targeted failure, and route backend issues to the responsible owner.

**Q292. How do you review automation code?**

Review the registration feature, locator stability, assertions, unique synthetic data and passing checks.

**Q293. How do you give code-review feedback?**

For example, request waiting on the estimate response and explain that a fixed delay can fail on CI.

**Q294. What do you do if you disagree with a team member's implementation?**

Compare the data-isolation and maintenance impact of both approaches, then agree on a documented convention.

**Q295. How do you handle one module independently?**

Own the coverage, environment readiness and defect follow-up for an area such as beneficiary allocation.

**Q296. What is a test plan?**

An annuity release test plan defines scope, environments, ownership rules, risks and sign-off criteria.

**Q297. What is test strategy?**

A strategy sets the API-first approach, browser smoke coverage and exploratory review.

**Q298. Test plan vs test strategy?**

The strategy defines the approach across releases; the plan details this release's annuity and quote work.

**Q299. What is test scenario?**

A scenario is a high-level behavior such as retrying an unavailable plan catalog.

**Q300. What is a test case?**

A test case specifies setup, inputs, action and expected result, such as Standard plus accident totaling 208 USD.

**Q301. What is requirement traceability matrix?**

Map each insurance requirement and PDF question ID to its scenario, implementation or documented design example.

**Q302. What is severity?**

Severity is impact, such as a policy being attributed to the wrong owner.

**Q303. What is priority?**

Priority is urgency, such as fixing an incorrect launch-day plan label before a public demo.

**Q304. Give high severity low priority example.**

A serious issue on an unreleased product can have low immediate priority if that product is disabled.

**Q305. Give Iow severity high priority example.**

A minor branding typo on the public launch page can be high priority.

**Q306. What is defect leakage?**

A leaked defect escaped pre-release detection, for example a rejected valid rider combination first found after release.

**Q307. What is defect rejection?**

If an ownership report is rejected as expected behavior, check the contract, evidence and acceptance criteria.

**Q308. What is defect triage?**

Triage clarifies impact, urgency, owner and next action for funding or quote defects.

**Q309. What is regression testing?**

Regression checks that existing flows still work after changing policy records or pricing rules.

**Q310. What is smoke testing?**

Smoke checks whether critical flows such as API readiness, agent sign-in and quoting work.

**Q311. Smoke vs sanity?**

Smoke covers system readiness; sanity focuses narrowly on a change such as the rider total fix.

**Q312. What is exploratory testing?**

Explore unusual ownership combinations and repeated edits before submitting a policy.

**Q313. How do you decide what to automate?**

Automate deterministic high-value paths such as agent onboarding and policy submission retries.

**Q314. How do you decide regression scope?**

Retest impacted flows and related risks, such as beneficiary totals plus submission after changing allocations.

**Q315. How do you handle production defect analysis?**

Gather impact and logs, reproduce using synthetic data, add a regression at the correct layer and verify the fix.

**Q316. What metrics have you worked with?**

Report scenario status, coverage of critical workflows, defect escape metrics and flaky reruns with denominators.

**Q317. How do you report daily testing status?**

Summarize tested flows, failures, blockers and release risk with links to the report and defect records.

**Q318. What is test execution percentage?**

Executed divided by planned tests, such as 9 of 12 annuity cases equals 75%.

**Q319. What is pass percentage?**

Passed divided by the stated denominator, such as 9 of 10 executed equals 90%.

**Q320. What is defect density?**

Use a consistent size unit, such as confirmed defects per module or rule, and compare like for like.

**Q321. What is defect leakage percentage?**

Use an agreed denominator, such as escaped defects divided by all confirmed defects for the same release.

**Q322. What is automation coverage?**

Measure automated requirements against the identified automatable scope, including rider and ownership rules.

**Q323. What is automation pass rate?**

Report passes divided by executed automated tests and explain how retries and skips are counted.

**Q324. How do you handle flaky-test metrics?**

Track first-run failures that pass on rerun, link them to owners, and fix repeated quote synchronization issues.

**Q325. How do you handle missed deadlines?**

Call out risk early, protect critical registration/quote coverage, then agree on revised scope and dates.

**Q326. How do you estimate automation tasks?**

Estimate data setup, locator work, implementation, environment, review and debugging for the scenario.

**Q327. How do you handle team workload?**

Balance ownership, estimate and CI work against available capacity and dependencies.

**Q328. How do you mentor a junior tester?**

Pair on one catalog example and let the junior tester add an outline row with review feedback.

**Q329. How do you handle a conflict between QA and developer?**

Use expected acceptance criteria, a reproducible example and evidence rather than personal preference.

**Q330. How do you communicate a release risk?**

Explain the affected users, likelihood and mitigation if quote totals or ownership records are wrong.

**Q331. What is entry criteria?**

Require a reachable test environment, readable acceptance criteria, fixtures and a healthy database before execution.

**Q332. What is exit criteria?**

Require critical regression passes and explicit disposition of remaining defects before sign-off.

**Q333. What is risk-based testing?**

Focus on high-impact wrong premiums, incorrect ownership and duplicate policy submissions.

**Q334. How do you handle changing requirements?**

Update the criteria, examples and traceability when a new rider or ownership rule is approved.

**Q335. How do you handle a requirement that is not clear?**

Ask the product owner for examples and error behavior, such as eligibility of a joint withdrawal benefit.

**Q336. What would you do if a developer asks you to close a defect without fixing it?**

Ask for the reason and evidence and get the appropriate risk acceptance before closing a reproducible issue.

**Q337. How do you decide which tests run on every PR?**

Require fast smoke checks for registration, quote and API readiness on a PR; run wider regression separately.

**Q338. How do you handle automation failures after a deployment?**

Start with deployment health and the failing trace, then determine whether the issue is app behavior or environment.

**Q339. What would you do if 50 tests fail at once?**

Check shared infrastructure first, such as MongoDB, API readiness and UI bundle loading, before triaging each test.

**Q340. How do you prioritize defects before release?**

Rank by customer and business impact, likelihood, workaround and release constraints.
