import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { Then, When } from "@cucumber/cucumber";
import { sampleApplication } from "../../src/data/application-data";
import type { InsuranceWorld } from "../support/world";

When("the agent submits a fixed deferred insurance application", async function (this: InsuranceWorld) {
    this.response = await this.api.submitApplication(this.token, sampleApplication(), randomUUID());
});

Then("the API issues and stores a submitted application reference", async function (this: InsuranceWorld) {
    assert.equal(this.response.status(), 201);
    const receipt = await this.response.json();
    assert.match(receipt.policyNumber, /^APP-/);
    assert.equal(receipt.status, "submitted_for_review");

    const detail = await this.api.application(this.token, receipt.policyNumber);
    assert.equal(detail.status(), 200);
    const stored = (await detail.json()).application;
    const expected = sampleApplication();
    assert.equal(stored.status, "submitted_for_review");
    assert.equal(stored.productId, expected.productId);
    assert.equal(stored.issueState, expected.issueState);
    assert.deepEqual(stored.annuitant, expected.annuitant);
    assert.equal(stored.order.funding.amount, expected.order.funding.amount);
    assert.deepEqual(stored.beneficiaries, expected.beneficiaries);
});

When("the agent submits an application with primary shares of {int} percent", async function (this: InsuranceWorld, share: number) {
    const application = sampleApplication();
    application.beneficiaries[0].share = share;
    this.response = await this.api.submitApplication(this.token, application, randomUUID());
});

Then("the API rejects the allocation and stores no submitted application", async function (this: InsuranceWorld) {
    assert.equal(this.response.status(), 400);
    assert.match((await this.response.json()).message, /100%/);
    const list = await this.api.applications(this.token);
    assert.equal(list.status(), 200);
    assert.deepEqual(await list.json(), { items: [], hasNext: false });
});