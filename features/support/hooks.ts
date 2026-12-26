import { mkdir, readFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";
import { randomUUID } from "node:crypto";
import { basename, join } from "node:path";
import { After, AfterAll, AfterStep, Before, Status, setDefaultTimeout } from "@cucumber/cucumber";
import environment from "../../config/environment.cjs";
import { BrowserFixture } from "../../src/fixtures/browser.fixture";
import { createApiScenario } from "../../src/fixtures/api.fixture";
import type { InsuranceWorld } from "./world";

const browser = new BrowserFixture();
setDefaultTimeout(environment.stepTimeoutMs);

Before({ tags: "@ui" }, async function (this: InsuranceWorld, { pickle }) {
    const record = pickle.tags.some(tag => tag.name === "@agent");
    this.browserFixture = await browser.createScenario(record ? async (page, action) => {
        await this.attach(await page.screenshot({ type: "jpeg", quality: 75 }), { mediaType: "image/jpeg", fileName: action + ".jpg" });
        await delay(650);
    } : undefined);
});

AfterStep({ tags: "@agent and @ui" }, async function (this: InsuranceWorld, { pickleStep }) {
    const page = this.browserFixture?.page;
    if (page && !page.isClosed()) {
        await this.attach(await page.screenshot({ type: "jpeg", quality: 75 }), {
            mediaType: "image/jpeg", fileName: pickleStep.text + ".jpg"
        });
        await delay(650);
    }
});

Before({ tags: "@api or @hybrid" }, async function (this: InsuranceWorld, { pickle }) {
    const record = pickle.tags.some(tag => tag.name === "@agent");
    this.apiFixture = await createApiScenario(record ? evidence => this.attach(evidence, "text/plain") : undefined);
});

After(async function (this: InsuranceWorld, { result }) {
    const scenario = this.browserFixture;
    const video = scenario?.page.video();
    try {
        if (scenario && result?.status === Status.FAILED) {
            const directory = join("reports", "traces");
            await mkdir(directory, { recursive: true });
            const trace = join(directory, randomUUID() + ".zip");
            await scenario.context.tracing.stop({ path: trace });
            await this.attach("Playwright trace: " + trace, "text/plain");
            if (!scenario.page.isClosed()) await this.attach(await scenario.page.screenshot(), "image/png");
        } else {
            await scenario?.context.tracing.stop();
        }
    } finally {
        await Promise.all([scenario?.context.close(), this.apiFixture?.dispose()]);
        if (video) {
            const path = await video.path();
            await this.attach(await readFile(path), { mediaType: "video/webm", fileName: basename(path) });
            console.log("Agent Specification recording: " + path);
        }
    }
});

AfterAll(async () => { await browser.close(); });
