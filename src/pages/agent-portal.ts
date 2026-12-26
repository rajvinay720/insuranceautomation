import type { Locator, Page } from "playwright";
import type { Agent } from "../data/agent-data";

export class AgentPortal {
    readonly registration: Locator;
    readonly signInHeading: Locator;
    readonly advisorName: Locator;
    readonly signInEmail: Locator;
    readonly workspace: Locator;
    readonly newApplication: Locator;

    constructor(private readonly page: Page, private readonly capture?: (action: string) => Promise<void>) {
        this.signInHeading = page.getByRole("heading", { name: "Agent sign-in" });
        this.advisorName = page.getByLabel("Financial advisor name");
        this.registration = page.getByRole("heading", { name: "Create your account" });
        this.signInEmail = page.getByRole("textbox", { name: "Email", exact: true });
        this.workspace = page.getByRole("navigation", { name: "Agent workspace" });
        this.newApplication = page.getByRole("heading", { name: "New annuity application" });
    }

    async openRegistration() {
        await this.page.goto("/");
        await this.capture?.("01 - Open portal");
        await this.page.getByRole("button", { name: "Register", exact: true }).click();
        await this.capture?.("02 - Open registration");
    }

    async register({ name, email, password }: Agent) {
        await this.page.getByLabel("Full name").fill(name);
        await this.capture?.("03 - Enter full name");
        await this.signInEmail.fill(email);
        await this.capture?.("04 - Enter email");
        await this.page.getByLabel("Password", { exact: true }).fill(password);
        await this.capture?.("05 - Enter registration password");
        await this.page.getByRole("button", { name: "Create agent account" }).click();
        await this.capture?.("06 - Submit registration");
    }

    async signIn(password: string) {
        await this.page.getByLabel("Password", { exact: true }).fill(password);
        await this.capture?.("07 - Enter sign-in password");
        await this.page.getByRole("button", { name: "Sign in", exact: true }).click();
        await this.capture?.("08 - Submit sign-in");
    }
}
