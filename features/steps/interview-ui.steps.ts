import assert from "node:assert/strict";
import { Given, Then, When, type DataTable } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { InsuranceCatalog } from "../../src/pages/insurance-catalog";
import { InterviewLab } from "../../src/pages/interview-lab";
import type { InsuranceWorld } from "../support/world";

function catalog(world: InsuranceWorld) { return new InsuranceCatalog(world.browserFixture!.page); }

Given("the customer opens the insurance catalog", async function (this: InsuranceWorld) {
    await catalog(this).open();
});

When("the customer filters to a {string} budget and sorts by {string}", async function (this: InsuranceWorld, budget: string, sort: string) {
    await catalog(this).browsePlans(budget, sort);
});

Then("the visible plans are in this order:", async function (this: InsuranceWorld, plans: DataTable) {
    await expect(catalog(this).planCards.getByRole("heading")).toHaveText(plans.raw().flat());
});

When("the customer requests a Standard Plan estimate with accident coverage", async function (this: InsuranceWorld) {
    this.browserResponse = await catalog(this).estimateAccidentCoverage();
});

Then("the server and portal show a monthly estimate of 208 dollars", async function (this: InsuranceWorld) {
    assert.equal(this.browserResponse.status(), 200);
    assert.equal((await this.browserResponse.json()).monthlyTotal, 208);
    await expect(catalog(this).estimate).toBeVisible();
});

Given("plan requests are stubbed to return a service error until retry", async function (this: InsuranceWorld) {
    await catalog(this).simulateCatalogOutage();
});

Then("the portal reports that the catalog could not load", async function (this: InsuranceWorld) {
    await expect(catalog(this).failure).toBeVisible();
});

When("the customer retries the catalog request", async function (this: InsuranceWorld) {
    await catalog(this).retry();
});

Then("the Standard Plan loads from the real catalog", async function (this: InsuranceWorld) {
    await expect(catalog(this).standardPlan).toBeVisible();
});

Given("an agent account is prepared using the API", async function (this: InsuranceWorld) {
    assert.equal((await this.api.register(this.agent)).status(), 200);
});

When("the prepared agent logs in using the portal", async function (this: InsuranceWorld) {
    const page = this.browserFixture!.page;
    await page.goto("/");
    await page.getByRole("button", { name: "Agent Login", exact: true }).click();
    await this.portal.signInEmail.fill(this.agent.email);
    await this.portal.signIn(this.agent.password);
});

Given("the synthetic policy document lab is open", async function (this: InsuranceWorld) {
    await new InterviewLab(this.browserFixture!.page).open();
});

Then("the browser can open a receipt tab and inspect the policy iframe", async function (this: InsuranceWorld) {
    const lab = new InterviewLab(this.browserFixture!.page);
    await expect(await lab.openReceipt()).toBeVisible();
    await expect(lab.preview).toBeVisible();
});

Then("the browser can upload and download sample files and confirm a dialog", async function (this: InsuranceWorld) {
    const lab = new InterviewLab(this.browserFixture!.page);
    await expect(await lab.upload()).toBeVisible();
    const download = await lab.download();
    assert.equal(download.suggestedFilename(), "policy-summary.txt");
    assert.equal(await download.failure(), null);
    assert.equal(await lab.confirm(), "Submit sample policy?");
    await expect(lab.confirmation).toHaveAttribute("data-confirmed", "true");
});
