import { World, setWorldConstructor } from "@cucumber/cucumber";
import type { APIResponse, Response } from "playwright";
import type { BrowserScenario } from "../../src/fixtures/browser.fixture";
import type { ApiScenario } from "../../src/fixtures/api.fixture";
import { newAgent, newStaff } from "../../src/data/agent-data";

export class InsuranceWorld extends World {
    readonly agent = newAgent();
    readonly staff = newStaff("underwriter");
    readonly admin = { email: process.env.E2E_ADMIN_EMAIL ?? "", password: process.env.E2E_ADMIN_PASSWORD ?? "" };
    browserFixture?: BrowserScenario;
    apiFixture?: ApiScenario;
    response!: APIResponse;
    browserResponse!: Response;
    retryResponse!: APIResponse;
    token!: string;
    adminToken!: string;
    staffToken!: string;
    reference!: string;
    caseDueDate!: string;

    get portal() {
        if (!this.browserFixture) throw new Error("Add @ui to scenarios using the browser fixture.");
        return this.browserFixture.portal;
    }

    get api() {
        if (!this.apiFixture) throw new Error("Add @api to scenarios using the API fixture.");
        return this.apiFixture.api;
    }
}

setWorldConstructor(InsuranceWorld);
