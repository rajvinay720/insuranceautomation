import type { Page } from "playwright";
import environment from "../../config/environment.cjs";

export class InsuranceCatalog {
    constructor(private readonly page: Page) {}

    get planCards() { return this.page.getByRole("article").filter({ has: this.page.getByRole("button", { name: /select plan|selected/i }) }); }
    get failure() { return this.page.getByRole("alert").filter({ hasText: "load the catalog" }); }
    get standardPlan() { return this.planCards.filter({ has: this.page.getByRole("heading", { name: "Standard Plan" }) }); }
    get estimate() { return this.page.getByText("$208 / month", { exact: true }); }

    open() { return this.page.goto("/"); }

    async browsePlans(budget: string, sort: string) {
        await this.page.getByLabel("Monthly base premium").selectOption(budget);
        await this.page.getByLabel("Sort plans").selectOption(sort);
    }

    async estimateAccidentCoverage() {
        await this.standardPlan.getByRole("button", { name: "Select plan" }).click();
        await this.page.getByRole("checkbox", { name: /accidental death benefit/i }).check();
        const [response] = await Promise.all([
            this.page.waitForResponse(r => r.url() === environment.apiUrl + "/estimates" && r.request().method() === "POST"),
            this.page.getByRole("button", { name: "Calculate estimate" }).click()
        ]);
        return response;
    }

    async simulateCatalogOutage() {
        const url = environment.apiUrl + "/plans";
        await this.page.route(url, route => route.fulfill({
            status: 503,
            json: { message: "Synthetic catalog outage" },
            headers: { "Access-Control-Allow-Origin": environment.uiUrl }
        }));
    }

    async retry() {
        await this.page.unroute(environment.apiUrl + "/plans");
        await this.failure.getByRole("button", { name: "Try again" }).click();
    }
}
