import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { Given, Then, When } from "@cucumber/cucumber";
import { sampleApplication } from "../../src/data/application-data";
import type { InsuranceWorld } from "../support/world";

When("the agent validates a policy with only 50 percent allocated", async function (this: InsuranceWorld) {
    const application = sampleApplication();
    application.beneficiaries[0].share = 50;
    this.response = await this.api.validateApplication(this.token, application);
});

Then("HTTP 200 carries a rejected application decision", async function (this: InsuranceWorld) {
    const status = this.response.status();
    const body = await this.response.json();
    console.log("POST /applications/validate -> HTTP %d, valid=%s, %s", status, body.valid, body.errors?.[0]?.code);
    assert.equal(status, 200);
    assert.equal(body.valid, false);
    assert.equal(body.errors.length, 1);
    assert.equal(body.errors[0].code, "APPLICATION_INVALID");
    assert.match(body.errors[0].message, /100%/);
    assert.deepEqual(await (await this.api.applications(this.token)).json(), { items: [], hasNext: false });
});

Given("the agent creates a draft and captures its location", async function (this: InsuranceWorld) {
    const response = await this.api.createDraft(this.token, sampleApplication());
    assert.equal(response.status(), 201);
    this.reference = (await response.json()).policyNumber;
    assert.match(this.reference, /^DRAFT-/);
    assert.equal(response.headers().location, "/applications/" + this.reference);
});

When("the agent updates only the draft note", async function (this: InsuranceWorld) {
    assert.equal((await this.api.patchDraft(this.token, this.reference, "PATCH practice note")).status(), 200);
});

Then("GET shows the new note with the original funding amount", async function (this: InsuranceWorld) {
    const response = await this.api.application(this.token, this.reference);
    assert.equal(response.status(), 200);
    const { application } = await response.json();
    assert.equal(application.status, "draft");
    assert.equal(application.order.notes, "PATCH practice note");
    assert.equal(application.order.funding.amount, sampleApplication().order.funding.amount);
});

When("the agent replaces the draft with an updated application", async function (this: InsuranceWorld) {
    const replacement = sampleApplication();
    replacement.order.funding.amount = 60000;
    assert.equal((await this.api.replaceDraft(this.token, this.reference, replacement)).status(), 200);
});

Then("GET shows the replacement funding and clears the previous note", async function (this: InsuranceWorld) {
    const response = await this.api.application(this.token, this.reference);
    assert.equal(response.status(), 200);
    const { application } = await response.json();
    assert.equal(application.order.funding.amount, 60000);
    assert.equal(application.order.notes, "");
});

When("the agent deletes the draft twice", async function (this: InsuranceWorld) {
    for (let attempt = 0; attempt < 2; attempt++) {
        const response = await this.api.deleteDraft(this.token, this.reference);
        console.log("DELETE /application-drafts/:reference -> HTTP %d", response.status());
        assert.equal(response.status(), 204);
        assert.equal((await response.body()).byteLength, 0);
    }
});

Then("GET for the deleted draft returns HTTP 404", async function (this: InsuranceWorld) {
    const response = await this.api.application(this.token, this.reference);
    assert.equal(response.status(), 404);
    assert.match((await response.json()).message, /not found/);
});

When("the client requests the application listing without signing in", async function (this: InsuranceWorld) {
    this.response = await this.api.applications();
});

When("the signed-in agent requests the admin policy list", async function (this: InsuranceWorld) {
    this.response = await this.api.adminPolicies(this.token);
});

Then("the API returns HTTP {int}", function (this: InsuranceWorld, status: number) {
    console.log("API response: HTTP %d", this.response.status());
    assert.equal(this.response.status(), status);
});

When("the agent reuses a submission key for different funding", async function (this: InsuranceWorld) {
    const key = randomUUID();
    const application = sampleApplication();
    const first = await this.api.submitApplication(this.token, application, key);
    assert.equal(first.status(), 201);
    this.reference = (await first.json()).policyNumber;
    application.order.funding.amount += 1000;
    this.response = await this.api.submitApplication(this.token, application, key);
});

Then("the original application remains the only submitted record", async function (this: InsuranceWorld) {
    const list = await this.api.applications(this.token);
    assert.equal(list.status(), 200);
    const { items } = await list.json();
    assert.deepEqual(items.map((item: { policyNumber: string }) => item.policyNumber), [this.reference]);
    const detail = await this.api.application(this.token, this.reference);
    assert.equal(detail.status(), 200);
    assert.equal((await detail.json()).application.order.funding.amount, sampleApplication().order.funding.amount);
});
