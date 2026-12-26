const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { parseEnv } = require("node:util");

const properties = parseEnv(readFileSync(join(__dirname, "local.properties"), "utf8"));

function value(key) {
    return process.env[key] ?? properties[key] ?? "";
}

function positiveInteger(key, maximum = Number.MAX_SAFE_INTEGER) {
    const raw = value(key);
    const number = Number(raw);
    if (!/^\d+$/.test(raw) || !Number.isSafeInteger(number) || number < 1 || number > maximum) {
        throw new Error(key + " must be an integer between 1 and " + maximum);
    }
    return number;
}

const uiPort = positiveInteger("UI_PORT", 65535);
const apiPort = positiveInteger("API_PORT", 65535);
const mongoPort = positiveInteger("MONGO_PORT", 65535);
if (new Set([uiPort, apiPort, mongoPort]).size !== 3) throw new Error("UI, API, and MongoDB must use distinct ports.");

const headless = value("HEADLESS");
if (headless !== "true" && headless !== "false") throw new Error("HEADLESS must be true or false.");

const channel = value("PLAYWRIGHT_CHANNEL") || undefined;

module.exports = Object.freeze({
    host: "127.0.0.1",
    uiPort,
    apiPort,
    uiUrl: "http://127.0.0.1:" + uiPort,
    apiUrl: "http://127.0.0.1:" + apiPort,
    mongoUrl: "mongodb://127.0.0.1:" + mongoPort,
    channel,
    executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined,
    headless: headless === "true",
    stepTimeoutMs: positiveInteger("STEP_TIMEOUT_MS"),
    apiStartTimeoutMs: positiveInteger("API_START_TIMEOUT_MS"),
    uiStartTimeoutMs: positiveInteger("UI_START_TIMEOUT_MS")
});
