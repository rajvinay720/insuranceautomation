import { request } from "playwright";
import environment from "../../config/environment.cjs";
import { InsuranceApi } from "../api/insurance-api";

export async function createApiScenario(capture?: (evidence: string) => Promise<void> | void) {
    const requestContext = await request.newContext({ baseURL: environment.apiUrl });
    return { api: new InsuranceApi(requestContext, capture), dispose: () => requestContext.dispose() };
}

export type ApiScenario = Awaited<ReturnType<typeof createApiScenario>>;
