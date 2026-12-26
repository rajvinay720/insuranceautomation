import { sampleApplication } from "../../src/data/application-data";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { Given, Then, When } from "@cucumber/cucumber";
import type { InsuranceWorld } from "../support/world";

When("the client checks API readiness", async function (this: InsuranceWorld) {
    this.response = await this.api.health();
});

Then("the API reports ready", async function (this: InsuranceWorld) {
    assert.equal(this.response.status(), 200);
    assert.deepEqual(await this.response.json(), { status: "ready" });
});

Given("a new agent is registered through the API", async function (this: InsuranceWorld) {
    const response = await this.api.register(this.agent);
    assert.equal(response.status(), 200);
});

When("the agent signs in through the API", async function (this: InsuranceWorld) {
    this.response = await this.api.signIn(this.agent);
});

Then("the API returns an agent session and a public profile", async function (this: InsuranceWorld) {
    assert.equal(this.response.status(), 200);
    const { token, user } = await this.response.json();
    assert.ok(typeof token === "string" && token.length > 0);
    assert.deepEqual(user, { id: user.id, name: this.agent.name, email: this.agent.email, role: "agent" });
});

When("the client tries to register an agent with an invalid email", async function (this: InsuranceWorld) {
    this.response = await this.api.register({ ...this.agent, email: "invalid-email" });
});

When("the client registers the same agent again", async function (this: InsuranceWorld) {
    this.response = await this.api.register(this.agent);
});

Then("the API rejects the registration with status {int}", async function (this: InsuranceWorld, status: number) {
    assert.equal(this.response.status(), status);
    assert.equal(typeof (await this.response.json()).message, "string");
});

Then("the response says the email is already registered", async function (this: InsuranceWorld) {
    assert.match((await this.response.json()).message, /already registered/i);
});

Given("the agent has signed in through the API", async function (this: InsuranceWorld) {
    const response = await this.api.signIn(this.agent);
    assert.equal(response.status(), 200);
    this.token = (await response.json()).token;
});

When("the agent submits a valid application twice with the same request key", async function (this: InsuranceWorld) {
    const application = sampleApplication();
    const key = randomUUID();
    [this.response, this.retryResponse] = await Promise.all([
        this.api.submitApplication(this.token, application, key),
        this.api.submitApplication(this.token, application, key)
    ]);
});

Then("both submission responses return the same application reference", async function (this: InsuranceWorld) {
    assert.equal(this.response.status(), 201);
    assert.equal(this.retryResponse.status(), 201);
    const receipt = await this.response.json();
    assert.equal(receipt.status, "submitted_for_review");
    assert.ok(typeof receipt.policyNumber === "string" && receipt.policyNumber.startsWith("APP-"));
    assert.deepEqual(await this.retryResponse.json(), receipt);
    this.reference = receipt.policyNumber;
});

Then("the agent application list contains exactly that reference", async function (this: InsuranceWorld) {
    const response = await this.api.applications(this.token);
    assert.equal(response.status(), 200);
    const { items } = await response.json();
    assert.equal(items.length, 1);
    assert.equal(items[0].policyNumber, this.reference);
    assert.equal(items[0].status, "submitted_for_review");
});
