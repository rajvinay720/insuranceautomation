import type { Page } from "playwright";

const pageMarkup = `<!doctype html><html lang="en"><title>Insurance automation lab</title>
<h1>Policy document practice</h1>
<a href="/interview-lab/receipt" target="_blank" rel="noopener">Open policy receipt</a>
<iframe title="Policy preview" srcdoc="<h2>Sample policy preview</h2>"></iframe>
<label>Supporting document <input type="file" onchange="document.querySelector('output').textContent=this.files[0].name"></label>
<output></output>
<a download="policy-summary.txt" href="data:text/plain,Synthetic%20policy%20summary">Download sample summary</a>
<button onclick="document.body.dataset.confirmed=confirm('Submit sample policy?')">Confirm sample policy</button>
</html>`;

export class InterviewLab {
    constructor(private readonly page: Page) {}

    async open() {
        await this.page.route("**/interview-lab", route => route.fulfill({ contentType: "text/html", body: pageMarkup }));
        await this.page.context().route("**/interview-lab/receipt", route => route.fulfill({
            contentType: "text/html", body: "<h1>Sample policy receipt</h1>"
        }));
        await this.page.goto("/interview-lab");
    }

    async openReceipt() {
        const [receipt] = await Promise.all([
            this.page.waitForEvent("popup"),
            this.page.getByRole("link", { name: "Open policy receipt" }).click()
        ]);
        return receipt.getByRole("heading", { name: "Sample policy receipt" });
    }

    get preview() {
        return this.page.frameLocator('iframe[title="Policy preview"]').getByRole("heading", { name: "Sample policy preview" });
    }

    async upload() {
        await this.page.getByLabel("Supporting document").setInputFiles({
            name: "sample-policy.txt", mimeType: "text/plain", buffer: Buffer.from("Synthetic file")
        });
        return this.page.getByText("sample-policy.txt", { exact: true });
    }

    async download() {
        const [download] = await Promise.all([
            this.page.waitForEvent("download"),
            this.page.getByRole("link", { name: "Download sample summary" }).click()
        ]);
        return download;
    }

    async confirm() {
        const answer = this.page.waitForEvent("dialog").then(async dialog => {
            const message = dialog.message();
            await dialog.accept();
            return message;
        });
        const [message] = await Promise.all([answer, this.page.getByRole("button", { name: "Confirm sample policy" }).click()]);
        return message;
    }

    get confirmation() { return this.page.locator("body"); }
}
