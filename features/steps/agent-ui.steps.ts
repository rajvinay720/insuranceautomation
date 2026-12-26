import { Given, Then, When } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import type { InsuranceWorld } from "../support/world";

Given("a new agent opens the registration page", async function (this: InsuranceWorld) {
    await this.portal.openRegistration();
    await expect(this.portal.registration).toBeVisible();
});

When("the agent creates an account in the portal", async function (this: InsuranceWorld) {
    await this.portal.register(this.agent);
});

Then("the sign-in screen shows the registered email", async function (this: InsuranceWorld) {
    await expect(this.portal.signInHeading).toBeVisible();
    await expect(this.portal.signInEmail).toHaveValue(this.agent.email);
});

When("the agent signs in through the portal", async function (this: InsuranceWorld) {
    await this.portal.signIn(this.agent.password);
});

Then("the new annuity application workspace is available", async function (this: InsuranceWorld) {
    await expect(this.portal.workspace).toBeVisible();
    await expect(this.portal.newApplication).toBeVisible();
    await expect(this.portal.advisorName).toBeVisible();
});
