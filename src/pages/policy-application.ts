import type { Page } from "playwright";
import type { sampleApplication } from "../data/application-data";
import environment from "../../config/environment.cjs";

export class PolicyApplicationPage {
    constructor(private readonly page: Page) {}

    private next() {
        return this.page.getByRole("button", { name: "Continue", exact: true }).click();
    }

    async completeFixedDeferred(application: ReturnType<typeof sampleApplication>) {
        await this.enterParties(application);
        await this.enterBeneficiary(application.beneficiaries[0].name, application.beneficiaries[0].share);
        await this.completeFundingAndReview(application.order);
    }

    async enterParties(application: ReturnType<typeof sampleApplication>) {
        const { order, annuitant } = application;
        await this.page.getByLabel("Financial advisor name").fill(order.advisor.name);
        await this.page.getByLabel("Representative code").fill(order.advisor.repCode);
        await this.next();

        await this.page.getByRole("radio", { name: /fixed deferred annuity/i }).check();
        await this.next();
        await this.page.getByLabel("U.S. issue state or district").selectOption(application.issueState);
        await this.next();

        await this.page.getByLabel("First name", { exact: true }).fill(annuitant.firstName);
        await this.page.getByLabel("Last name", { exact: true }).fill(annuitant.lastName);
        await this.page.getByLabel("Date of birth").fill(annuitant.dob);
        await this.next();

        await this.page.getByLabel("Ownership type").selectOption(application.owner.type);
        await this.page.getByRole("checkbox", { name: "First owner is the annuitant" }).check();
        await this.next();

    }

    async enterBeneficiary(name: string, share: number) {
        await this.page.getByRole("textbox", { name: "Beneficiary full name" }).fill(name);
        await this.page.getByRole("spinbutton", { name: "Share (%)" }).fill(String(share));
        await this.next();
    }

    async completeFundingAndReview(order: ReturnType<typeof sampleApplication>["order"]) {
        await this.page.getByLabel("Funding source").selectOption(order.funding.method);
        await this.page.getByLabel("Purchase amount (USD)").fill(String(order.funding.amount));
        await this.next();
        await this.next();

        await this.page.getByLabel("Will this purchase replace an existing policy or annuity?").selectOption(order.replacement);
        await this.next();
        await this.next();
        await this.page.getByRole("checkbox", { name: /reviewed the application details/i }).check();
    }

    async saveDraft() {
        const [response] = await Promise.all([
            this.page.waitForResponse(r => r.url() === environment.apiUrl + "/intake-drafts" && r.request().method() === "POST"),
            this.page.getByRole("button", { name: "Save draft", exact: true }).click()
        ]);
        return response;
    }

    async resumeDraft() {
        await this.page.getByRole("button", { name: "Saved drafts", exact: true }).click();
        await this.page.getByRole("button", { name: "Resume draft", exact: true }).click();
    }

    get beneficiaryHeading() { return this.page.getByRole("heading", { name: "Beneficiaries", exact: true }); }
    get allocationError() { return this.page.getByRole("alert").filter({ hasText: /100%/ }); }
    get review() { return this.page.getByRole("heading", { name: "Review", exact: true }); }
    get receipt() { return this.page.getByRole("status").filter({ hasText: /^Reference APP-/ }); }

    async submit() {
        const [response] = await Promise.all([
            this.page.waitForResponse(r => r.url() === environment.apiUrl + "/submit-policy" && r.request().method() === "POST"),
            this.page.getByRole("button", { name: "Submit for review" }).click()
        ]);
        return response;
    }

    openSubmitted() { return this.page.getByRole("button", { name: "Submitted applications" }).click(); }

    submittedRow(reference: string) {
        return this.page.getByRole("row").filter({ has: this.page.getByRole("cell", { name: reference, exact: true }) });
    }
}
