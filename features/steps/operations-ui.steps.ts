import assert from "node:assert/strict";
import { Then, When } from "@cucumber/cucumber";
import { OperationsWorkQueuePage } from "../../src/pages/operations-work-queue";
import type { InsuranceWorld } from "../support/world";

const browserNote = "Browser-created synthetic note persists after reload.";
const dueInDays = (days: number) => new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);

function queue(world: InsuranceWorld) {
    assert.ok(world.browserFixture, "Add @ui to operations browser scenarios.");
    return new OperationsWorkQueuePage(world.browserFixture.page);
}

When("the isolated administrator opens the portal work queue", async function (this: InsuranceWorld) {
    assert.ok(this.admin.email && this.admin.password, "The isolated administrator was not provisioned by the runner.");
    await queue(this).signIn(this.admin);
    await queue(this).open(this.reference);
});

When("the administrator routes the case to themselves and adds a note", async function (this: InsuranceWorld) {
    this.caseDueDate = dueInDays(4);
    await queue(this).routeTo(this.reference, "urgent", this.admin.email, this.caseDueDate);
    await queue(this).addNote(browserNote);
});

When("the administrator reloads and reopens the operations case", async function (this: InsuranceWorld) {
    assert.ok(this.browserFixture);
    await this.browserFixture.page.reload();
    await queue(this).signIn(this.admin);
    await queue(this).open(this.reference);
});

Then("the urgent routing and browser note are still visible", async function (this: InsuranceWorld) {
    await queue(this).expectCase("urgent", this.admin.email, this.caseDueDate, browserNote);
});
