import assert from "node:assert/strict";
import { Then, When } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { sampleApplication } from "../../src/data/application-data";
import { PolicyApplicationPage } from "../../src/pages/policy-application";
import type { InsuranceWorld } from "../support/world";

function applicationPage(world: InsuranceWorld) {
    const browser = world.browserFixture;
    if (!browser) throw new Error("The application flow requires the browser fixture.");
    return new PolicyApplicationPage(browser.page);
}

When("the agent completes and submits a fixed deferred annuity in the portal", async function (this: InsuranceWorld) {
    const page = applicationPage(this);
    await page.completeFixedDeferred(sampleApplication());
    await submitForReview(this);
});

async function submitForReview(world: InsuranceWorld) {
    const page = applicationPage(world);
    await expect(page.review).toBeVisible();
    const response = await page.submit();
    console.log("Portal POST /submit-policy -> HTTP %d", response.status());
    assert.equal(response.status(), 201);
    const receipt = await response.json();
    assert.equal(receipt.status, "submitted_for_review");
    assert.match(receipt.policyNumber, /^APP-/);
    world.reference = receipt.policyNumber;
}

Then("the portal receipt and submitted table show the same policy reference", async function (this: InsuranceWorld) {
    const page = applicationPage(this);
    await expect(page.receipt).toHaveText("Reference " + this.reference);
    await page.openSubmitted();
    const row = page.submittedRow(this.reference);
    await expect(row.getByRole("cell", { name: "Fixed Deferred Annuity" })).toBeVisible();
    await expect(row.getByRole("cell", { name: "NY", exact: true })).toBeVisible();
    await expect(row.getByRole("cell", { name: "Submitted for review" })).toBeVisible();
});

When("the agent enters the advisor, product, state and ownership", async function (this: InsuranceWorld) {
    const page = applicationPage(this);
    await page.enterParties(sampleApplication());
    await expect(page.beneficiaryHeading).toBeVisible();
});

When("the agent enters a primary beneficiary share of {int} percent", async function (this: InsuranceWorld, share: number) {
    await applicationPage(this).enterBeneficiary(sampleApplication().beneficiaries[0].name, share);
});

Then("the application blocks progress until primary shares total 100 percent", async function (this: InsuranceWorld) {
    const page = applicationPage(this);
    await expect(page.allocationError).toBeVisible();
    await expect(page.beneficiaryHeading).toBeVisible();
    await expect(page.receipt).toHaveCount(0);
});

When("the agent enters funding and reviews the application", async function (this: InsuranceWorld) {
    const page = applicationPage(this);
    await page.completeFundingAndReview(sampleApplication().order);
    await expect(page.review).toBeVisible();
});

When("the agent submits the reviewed application", async function (this: InsuranceWorld) {
    await submitForReview(this);
});
When("the agent saves and resumes the application draft", async function (this: InsuranceWorld) {
    const page = applicationPage(this);
    assert.equal((await page.saveDraft()).status(), 201);
    await page.resumeDraft();
});

Then("the application returns to the beneficiary step", async function (this: InsuranceWorld) {
    await expect(applicationPage(this).beneficiaryHeading).toBeVisible();
});

When("the agent saves the draft and signs back in after reload", async function (this: InsuranceWorld) {
    assert.equal((await applicationPage(this).saveDraft()).status(), 201);
    const page = this.browserFixture!.page;
    await page.reload();
    await page.getByRole("button", { name: "Agent Login", exact: true }).click();
    await this.portal.signInEmail.fill(this.agent.email);
    await this.portal.signIn(this.agent.password);
    await applicationPage(this).resumeDraft();
});

Then("the reopened draft retains the beneficiary details", async function (this: InsuranceWorld) {
    const page = this.browserFixture!.page;
    await expect(applicationPage(this).beneficiaryHeading).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Beneficiary full name" })).toHaveValue(sampleApplication().beneficiaries[0].name);
    await expect(page.getByRole("spinbutton", { name: "Share (%)" })).toHaveValue("50");
});
