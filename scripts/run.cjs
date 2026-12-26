const { spawn } = require("node:child_process");
const { randomBytes } = require("node:crypto");
const { existsSync, readFileSync } = require("node:fs");
const { mkdir, stat } = require("node:fs/promises");
const { delimiter, resolve } = require("node:path");
const { setTimeout: delay } = require("node:timers/promises");
const { parseEnv } = require("node:util");

const root = resolve(__dirname, "..");
const machinePath = resolve(root, "config/machine.local.properties");
if (existsSync(machinePath)) {
    const machine = parseEnv(readFileSync(machinePath, "utf8"));
    for (const key of ["INSURANCE_API_NODE_PATH", "PLAYWRIGHT_BROWSERS_PATH"]) {
        if (machine[key]) process.env[key] ??= machine[key];
    }
}
const profile = process.argv[2] ?? "default";
const args = process.argv.slice(3);
if (args[0] === "--headed" || args[0] === "--headless") {
    process.env.HEADLESS = String(args.shift() === "--headless");
}
const environment = require("../config/environment.cjs");
const ui = environment.uiUrl;
const api = environment.apiUrl;
const children = [];
const env = { ...process.env };
const apiDependencies = process.env.INSURANCE_API_NODE_PATH;
if (apiDependencies && !existsSync(apiDependencies)) throw new Error("INSURANCE_API_NODE_PATH does not exist.");
if (apiDependencies && !(env.NODE_PATH ?? "").split(delimiter).includes(apiDependencies)) {
    env.NODE_PATH = [apiDependencies, env.NODE_PATH].filter(Boolean).join(delimiter);
}

function start(script, args, cwd, settings) {
    const child = spawn(process.execPath, [script, ...args], { cwd, env: { ...env, ...settings }, stdio: "inherit" });
    children.push(child);
    const done = new Promise((resolveExit, reject) => {
        child.once("error", reject);
        child.once("exit", (code, signal) => resolveExit(code ?? (signal ? 1 : 0)));
    });
    done.catch(() => {});
    return { child, done };
}

async function response(url) {
    return fetch(url, { signal: AbortSignal.timeout(1000) }).catch(() => null);
}

async function ensureFree(url) {
    if (await response(url)) throw new Error("Test server port already in use: " + url);
}

async function ready(url, server, milliseconds) {
    const deadline = Date.now() + milliseconds;
    while (Date.now() < deadline) {
        if (server.child.exitCode !== null || server.child.signalCode !== null) throw new Error("Test server stopped: " + url);
        if ((await response(url))?.ok) return;
        await Promise.race([delay(250), server.done.then(() => { throw new Error("Test server stopped: " + url); })]);
    }
    throw new Error("Test server did not become ready: " + url);
}

function stop() {
    for (const child of children.reverse()) if (child.exitCode === null && child.signalCode === null) child.kill();
}

async function reportModifiedAt(path) {
    try {
        return (await stat(path)).mtimeMs;
    } catch (error) {
        if (error.code === "ENOENT") return undefined;
        throw error;
    }
}

async function openReport(path, previousModifiedAt) {
    if (process.env.CI || process.env.OPEN_REPORT === "false") return;

    try {
        const modifiedAt = await reportModifiedAt(path);
        if (modifiedAt === undefined || modifiedAt === previousModifiedAt) return;

        const command = { win32: "explorer.exe", darwin: "open" }[process.platform] ?? "xdg-open";
        await new Promise((resolveOpen, reject) => {
            const opener = spawn(command, [path], { detached: true, stdio: "ignore" });
            opener.once("error", reject);
            opener.once("spawn", () => {
                opener.unref();
                resolveOpen();
            });
        });
        console.log("Opened HTML report: " + path);
    } catch (error) {
        console.warn("Could not open the HTML report automatically: " + error.message);
    }
}

async function main() {
    if (!["default", "smoke", "regression", "api", "ui", "agent", "daily", "daily-api"].includes(profile)) throw new Error("Unknown Cucumber profile: " + profile);
    const browserNeeded = !["api", "daily-api"].includes(profile);
    await ensureFree(api + "/health");
    if (browserNeeded) await ensureFree(ui);
    await mkdir(resolve(root, "reports"), { recursive: true });

    const database = environment.mongoUrl + "/insurance_e2e_" + randomBytes(8).toString("hex");
    const adminId = randomBytes(8).toString("hex");
    env.E2E_ADMIN_EMAIL = "admin-" + adminId + "@example.test";
    env.E2E_ADMIN_PASSWORD = "Practice-" + adminId + "-Admin";
    const apiSettings = {
        PORT: String(environment.apiPort), API_HOST: environment.host, UI_ORIGIN: ui,
        MONGO_URI: database,
        JWT_SECRET: randomBytes(32).toString("hex")
    };
    const apiServer = start("server.js", [], resolve(root, "../insurance-api"), apiSettings);
    const services = [ready(api + "/health", apiServer, environment.apiStartTimeoutMs)];
    if (browserNeeded) {
        const uiServer = start("node_modules/react-scripts/scripts/start.js", [], resolve(root, "../insurance-ui"), {
            BROWSER: "none", HOST: environment.host, PORT: String(environment.uiPort), REACT_APP_API_URL: api, FAST_REFRESH: "false"
        });
        services.push(ready(ui, uiServer, environment.uiStartTimeoutMs));
    }
    await Promise.all(services);
    const provisioner = start("scripts/provision-admin.js", [], resolve(root, "../insurance-api"), {
        ...apiSettings, INSURANCE_ADMIN_EMAIL: env.E2E_ADMIN_EMAIL, INSURANCE_ADMIN_PASSWORD: env.E2E_ADMIN_PASSWORD,
        INSURANCE_ACCOUNT_NAME: "Synthetic E2E Administrator", INSURANCE_ACCOUNT_ROLE: "admin"
    });
    if (await provisioner.done) throw new Error("Could not provision the isolated E2E administrator.");
    const htmlFormat = require("../cucumber.cjs")[profile].format.find(format => format.startsWith("html:"));
    const reportPath = resolve(root, htmlFormat.slice("html:".length));
    const previousReport = await reportModifiedAt(reportPath);
    const cucumber = start("node_modules/@cucumber/cucumber/bin/cucumber.js", ["--profile", profile, ...args], root);
    const result = await cucumber.done;
    process.exitCode ??= result;
    const finalReport = await reportModifiedAt(reportPath);
    if (finalReport !== undefined && finalReport !== previousReport) console.log("HTML report: " + reportPath);
    await openReport(reportPath, previousReport);
}

for (const signal of ["SIGINT", "SIGTERM"]) process.once(signal, () => {
    stop();
    process.exitCode = signal === "SIGINT" ? 130 : 143;
});
main().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
}).finally(stop);
