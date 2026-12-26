import { expect, type Page } from "@playwright/test";
import environment from "../../config/environment.cjs";

type Credentials = { email: string; password: string };

export class OperationsWorkQueuePage {
    constructor(private readonly page: Page) {}

    async signIn(credentials: Credentials) {
        await this.page.goto("/");
        await this.page.getByRole("button", { name: "Admin Login", exact: true }).click();
        await this.page.getByLabel("Email", { exact: true }).fill(credentials.email);
        await this.page.getByLabel("Password", { exact: true }).fill(credentials.password);
        await this.page.getByRole("button", { name: "Sign in", exact: true }).click();
        await expect(this.page.getByRole("navigation", { name: "Administrator workspace" })).toBeVisible();
    }

    async open(reference: string) {
        await this.page.getByRole("button", { name: "Work queue", exact: true }).click();
        await this.page.getByRole("button", { name: reference, exact: true }).click();
        await expect(this.page.getByRole("heading", { name: new RegExp("^" + reference) })).toBeVisible();
    }

    async routeTo(reference: string, priority: "normal" | "high" | "urgent", email: string, dueDate: string) {
        const panel = this.page.getByRole("region", { name: "Case management" });
        await panel.getByLabel("Case priority").selectOption(priority);
        await panel.getByLabel("Assigned staff email").fill(email);
        await panel.getByLabel("Case due date").fill(dueDate);
        await panel.getByLabel("Routing reason").fill("Browser-created synthetic operations triage.");
        const [response] = await Promise.all([
            this.page.waitForResponse(item => item.url() === environment.apiUrl + "/administration/policies/" + encodeURIComponent(reference) + "/case-management" && item.request().method() === "PATCH"),
            panel.getByRole("button", { name: "Save case routing" }).click()
        ]);
        expect(response.status()).toBe(200);
    }

    async addNote(text: string) {
        const panel = this.page.getByRole("region", { name: "Case management" });
        await expect(panel.getByText(/Priority urgent/)).toBeVisible();
        await panel.getByLabel("Case note").fill(text);
        const [response] = await Promise.all([
            this.page.waitForResponse(item => item.url().endsWith("/case-notes") && item.request().method() === "POST"),
            panel.getByRole("button", { name: "Add case note" }).click()
        ]);
        expect(response.status()).toBe(201);
        await expect(panel.getByText(text, { exact: false })).toBeVisible();
    }

    async expectCase(priority: string, email: string, dueDate: string, note: string) {
        const panel = this.page.getByRole("region", { name: "Case management" });
        await expect(panel.getByText(new RegExp("Priority " + priority + ".*Assigned to " + email.replaceAll(".", "\\.") + ".*Due " + dueDate))).toBeVisible();
        await expect(panel.getByText(note, { exact: false })).toBeVisible();
    }
}
