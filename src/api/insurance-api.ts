import type { APIRequestContext, APIResponse } from "playwright";
import type { Agent, Staff } from "../data/agent-data";

export class InsuranceApi {
    constructor(
        private readonly request: APIRequestContext,
        private readonly capture?: (evidence: string) => Promise<void> | void
    ) {}

    private async inspect(method: string, pending: Promise<APIResponse>) {
        const response = await pending;
        if (this.capture) {
            const { pathname, search } = new URL(response.url());
            const contentType = response.headers()["content-type"] ?? "";
            const body = contentType.includes("application/json") ? await response.json() : {};
            const summary = {
                status: body.status,
                message: body.message,
                role: body.user?.role,
                tokenIssued: body.token ? true : undefined,
                reference: body.policyNumber,
                itemCount: Array.isArray(body.items) ? body.items.length : undefined,
                hasNext: body.hasNext
            };
            await this.capture(method + " " + pathname + search + " -> HTTP " + response.status() +
                "\nContent-Type: " + contentType + "\n" + JSON.stringify(summary, null, 2));
        }
        return response;
    }

    health() {
        return this.inspect("GET", this.request.get("/health"));
    }

    register(agent: Agent) {
        return this.inspect("POST", this.request.post("/register", { data: agent }));
    }

    signIn({ email, password }: Pick<Agent, "email" | "password">) {
        return this.inspect("POST", this.request.post("/login", { data: { email, password } }));
    }

    createStaff(token: string, staff: Staff) {
        return this.inspect("POST", this.request.post("/administration/staff", { headers: this.agentHeaders(token), data: staff }));
    }

    submitApplication(token: string, application: object, key: string) {
        return this.inspect("POST", this.request.post("/submit-policy", {
            headers: { Authorization: "Bearer " + token, "Idempotency-Key": key },
            data: { application }
        }));
    }

    plans() {
        return this.request.get("/plans", { headers: { Accept: "application/json" } });
    }

    estimate(planId: number, riderIds: string[]) {
        return this.request.post("/estimates", { data: { planId, riderIds } });
    }

    validateApplication(token: string, application: object) {
        return this.request.post("/applications/validate", { headers: this.agentHeaders(token), data: { application } });
    }

    createDraft(token: string, application: object) {
        return this.request.post("/application-drafts", { headers: this.agentHeaders(token), data: { application } });
    }

    application(token: string, reference: string) {
        return this.inspect("GET", this.request.get("/applications/" + encodeURIComponent(reference), { headers: this.agentHeaders(token) }));
    }

    patchDraft(token: string, reference: string, notes: string) {
        return this.request.patch("/application-drafts/" + encodeURIComponent(reference), { headers: this.agentHeaders(token), data: { notes } });
    }

    replaceDraft(token: string, reference: string, application: object) {
        return this.request.put("/application-drafts/" + encodeURIComponent(reference), { headers: this.agentHeaders(token), data: { application } });
    }

    deleteDraft(token: string, reference: string) {
        return this.request.delete("/application-drafts/" + encodeURIComponent(reference), { headers: this.agentHeaders(token) });
    }

    adminPolicies(token: string) {
        return this.request.get("/policies", { headers: this.agentHeaders(token) });
    }

    administrationPolicies(token: string, params?: Record<string, string | number>) {
        return this.inspect("GET", this.request.get("/administration/policies", { headers: this.agentHeaders(token), params }));
    }

    administrationPolicy(token: string, reference: string) {
        return this.inspect("GET", this.request.get("/administration/policies/" + encodeURIComponent(reference), { headers: this.agentHeaders(token) }));
    }

    updateCase(token: string, reference: string, data: object) {
        return this.inspect("PATCH", this.request.patch("/administration/policies/" + encodeURIComponent(reference) + "/case-management",
            { headers: this.agentHeaders(token), data }));
    }

    addCaseNote(token: string, reference: string, text: string, revision: number) {
        return this.inspect("POST", this.request.post("/administration/policies/" + encodeURIComponent(reference) + "/case-notes",
            { headers: this.agentHeaders(token), data: { text, revision } }));
    }

    private agentHeaders(token?: string) {
        return token ? { Authorization: "Bearer " + token } : undefined;
    }

    applications(token?: string, page?: number) {
        return this.inspect("GET", this.request.get("/my-applications", { params: page === undefined ? undefined : { page }, headers: this.agentHeaders(token) }));
    }
}
