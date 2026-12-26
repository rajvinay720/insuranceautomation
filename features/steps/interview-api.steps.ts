import assert from "node:assert/strict";
import { Given, Then, When } from "@cucumber/cucumber";
import type { InsuranceWorld } from "../support/world";

When("the client requests the insurance plan catalog", async function (this: InsuranceWorld) {
    this.response = await this.api.plans();
});

Then("the catalog satisfies the plan response contract", async function (this: InsuranceWorld) {
    assert.equal(this.response.status(), 200);
    assert.match(this.response.headers()["content-type"], /^application\/json\b/);
    const plans: unknown = await this.response.json();
    assert.ok(Array.isArray(plans));
    assert.deepEqual(plans.map(plan => plan.id), [1, 2, 3]);
    for (const plan of plans) {
        assert.equal(typeof plan.name, "string");
        assert.ok(Number.isInteger(plan.monthlyPremium) && plan.monthlyPremium > 0);
        assert.ok(Number.isInteger(plan.coverage) && plan.coverage > 0);
        assert.ok(Number.isInteger(plan.termYears) && plan.termYears > 0);
        assert.ok(Array.isArray(plan.riderIds) && plan.riderIds.every((id: unknown) => typeof id === "string"));
    }
});

When("the client requests a Standard Plan estimate with the accident rider", async function (this: InsuranceWorld) {
    this.response = await this.api.estimate(2, ["accident"]);
});

Then("the API returns a 208 dollar monthly total with its component prices", async function (this: InsuranceWorld) {
    assert.equal(this.response.status(), 200);
    assert.deepEqual(await this.response.json(), {
        planId: 2, riderIds: ["accident"], currency: "USD", basePremium: 200, riderPremium: 8, monthlyTotal: 208
    });
});

When("the client estimates plan {int} with rider IDs {string}", async function (this: InsuranceWorld, planId: number, riders: string) {
    this.response = await this.api.estimate(planId, riders.split(","));
});

Then("the estimate request returns status {int}", async function (this: InsuranceWorld, status: number) {
    assert.equal(this.response.status(), status);
    assert.match((await this.response.json()).message, /valid plan|compatible riders/i);
});

When("the client requests application page {int}", async function (this: InsuranceWorld, page: number) {
    this.response = await this.api.applications(this.token, page);
});

Then("the empty page has no next page", async function (this: InsuranceWorld) {
    assert.equal(this.response.status(), 200);
    assert.deepEqual(await this.response.json(), { items: [], hasNext: false });
});

Then("the page number is rejected", async function (this: InsuranceWorld) {
    assert.equal(this.response.status(), 400);
    assert.match((await this.response.json()).message, /page/i);
});
