import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { Given, Then, When } from "@cucumber/cucumber";
import { sampleApplication } from "../../src/data/application-data";
import type { InsuranceWorld } from "../support/world";

const futureDate = (days: number) => new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);

Given("a submitted synthetic application exists for case management", async function (this: InsuranceWorld) {
    assert.equal((await this.api.register(this.agent)).status(), 200);
    const login = await this.api.signIn(this.agent);
    assert.equal(login.status(), 200);
    this.token = (await login.json()).token;
    const submitted = await this.api.submitApplication(this.token, sampleApplication(), randomUUID());
    assert.equal(submitted.status(), 201);
    this.reference = (await submitted.json()).policyNumber;
});

Given("the isolated administrator is signed in through the API", async function (this: InsuranceWorld) {
    assert.ok(this.admin.email && this.admin.password, "The isolated administrator was not provisioned by the runner.");
    const response = await this.api.signIn(this.admin);
    assert.equal(response.status(), 200);
    const body = await response.json();
    assert.equal(body.user.role, "admin");
    this.adminToken = body.token;
});

Given("an underwriter staff account is ready", async function (this: InsuranceWorld) {
    assert.equal((await this.api.createStaff(this.adminToken, this.staff)).status(), 201);
    const response = await this.api.signIn(this.staff);
    assert.equal(response.status(), 200);
    const body = await response.json();
    assert.equal(body.user.role, "underwriter");
    this.staffToken = body.token;
});

When("the administrator routes the case urgently to the underwriter", async function (this: InsuranceWorld) {
    this.caseDueDate = futureDate(5);
    this.response = await this.api.updateCase(this.adminToken, this.reference, {
        priority: "urgent", assignedTo: this.staff.email, dueDate: this.caseDueDate, revision: 0,
        reason: "Synthetic high-value review requires underwriting ownership."
    });
    assert.equal(this.response.status(), 200);
    assert.equal((await this.response.json()).revision, 1);
});

When("the underwriter adds a synthetic case note", async function (this: InsuranceWorld) {
    this.response = await this.api.addCaseNote(this.staffToken, this.reference, "Synthetic income evidence reviewed; decision pending.", 1);
    assert.equal(this.response.status(), 201);
    assert.equal((await this.response.json()).revision, 2);
});

Then("the case detail retains the routing and note", async function (this: InsuranceWorld) {
    const response = await this.api.administrationPolicy(this.staffToken, this.reference);
    assert.equal(response.status(), 200);
    const body = await response.json();
    assert.deepEqual({ priority: body.caseManagement.priority, assignedTo: body.caseManagement.assignedTo,
        dueDate: body.caseManagement.dueDate, revision: body.caseManagement.revision },
    { priority: "urgent", assignedTo: this.staff.email, dueDate: this.caseDueDate, revision: 2 });
    assert.equal(body.caseManagement.notes.length, 1);
    assert.equal(body.caseManagement.notes[0].text, "Synthetic income evidence reviewed; decision pending.");
    assert.deepEqual(body.events.slice(-2).map((event: { action: string }) => event.action), ["case_updated", "case_note_added"]);
});

Then("the underwriter work queue filter returns the case", async function (this: InsuranceWorld) {
    const response = await this.api.administrationPolicies(this.staffToken, { module: "work", priority: "urgent", assignment: "mine" });
    assert.equal(response.status(), 200);
    const body = await response.json();
    assert.deepEqual(body.items.map((item: { reference: string }) => item.reference), [this.reference]);
    assert.equal(body.items[0].caseAssignedTo, this.staff.email);
});

Then("case routing and notes stay private from the submitting agent", async function (this: InsuranceWorld) {
    assert.equal((await this.api.administrationPolicies(this.token, { module: "work" })).status(), 403);
    assert.equal((await this.api.addCaseNote(this.token, this.reference, "Agent note must be rejected.", 2)).status(), 403);
    const detail = await this.api.administrationPolicy(this.token, this.reference);
    assert.equal(detail.status(), 200);
    const body = await detail.json();
    assert.equal(body.caseManagement, undefined);
    assert.equal(body.events.some((event: { action: string }) => event.action.startsWith("case_")), false);
});

When("the agent attempts to route the operations case", async function (this: InsuranceWorld) {
    this.response = await this.api.updateCase(this.token, this.reference, {
        priority: "high", assignedTo: "", dueDate: "", revision: 0, reason: "Agent must not route operations work."
    });
});

Then("case routing is forbidden with HTTP {int}", async function (this: InsuranceWorld, status: number) {
    assert.equal(this.response.status(), status);
    assert.match((await this.response.json()).message, /access denied/i);
});

When("the administrator uses an unknown assignee", async function (this: InsuranceWorld) {
    this.response = await this.api.updateCase(this.adminToken, this.reference, {
        priority: "high", assignedTo: "missing-staff@example.test", dueDate: futureDate(3), revision: 0, reason: "Validation practice."
    });
});

When("the administrator uses a past due date", async function (this: InsuranceWorld) {
    this.response = await this.api.updateCase(this.adminToken, this.reference, {
        priority: "high", assignedTo: this.staff.email, dueDate: futureDate(-2), revision: 0, reason: "Validation practice."
    });
});

Then("case routing is rejected with HTTP {int}", async function (this: InsuranceWorld, status: number) {
    assert.equal(this.response.status(), status);
    assert.equal(typeof (await this.response.json()).message, "string");
});

When("the administrator saves a current case revision and replays the stale revision", async function (this: InsuranceWorld) {
    const command = { priority: "high", assignedTo: this.staff.email, dueDate: futureDate(3), revision: 0, reason: "Initial triage." };
    const saved = await this.api.updateCase(this.adminToken, this.reference, command);
    assert.equal(saved.status(), 200);
    this.response = await this.api.updateCase(this.adminToken, this.reference, { ...command, priority: "urgent", reason: "Stale overwrite attempt." });
});

Then("the stale case change returns HTTP {int}", async function (this: InsuranceWorld, status: number) {
    assert.equal(this.response.status(), status);
    assert.match((await this.response.json()).message, /changed.*reload/i);
    const detail = await this.api.administrationPolicy(this.adminToken, this.reference);
    assert.equal((await detail.json()).caseManagement.priority, "high");
});
