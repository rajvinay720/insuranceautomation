import { chromium, type Browser, type Page } from "playwright";
import environment from "../../config/environment.cjs";
import { AgentPortal } from "../pages/agent-portal";

export class BrowserFixture {
    private browser?: Browser;

    async createScenario(captureAction?: (page: Page, action: string) => Promise<void>) {
        this.browser ??= await chromium.launch({
            ...(environment.executablePath ? { executablePath: environment.executablePath } : { channel: environment.channel }),
            headless: environment.headless
        });
        const context = await this.browser.newContext({
            baseURL: environment.uiUrl,
            ...(captureAction && {
                viewport: { width: 1280, height: 800 },
                recordVideo: { dir: "reports/videos", size: { width: 1280, height: 800 } }
            })
        });
        try {
            await context.tracing.start({ screenshots: true, snapshots: true });
            const page = await context.newPage();
            return { context, page, portal: new AgentPortal(page, captureAction && (action => captureAction(page, action))) };
        } catch (error) {
            await context.close();
            throw error;
        }
    }

    async close() {
        await this.browser?.close();
        this.browser = undefined;
    }
}

export type BrowserScenario = Awaited<ReturnType<BrowserFixture["createScenario"]>>;
