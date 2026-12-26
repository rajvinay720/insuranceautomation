const { readFileSync, writeFileSync } = require("node:fs");
const { basename, join } = require("node:path");

const reports = join(__dirname, "../reports");
const features = JSON.parse(readFileSync(join(reports, "cucumber.json"), "utf8"));
const sections = ["interview-questions-api.feature", "interview-questions-ui.feature"];
const allQuestions = new Set();
const lines = [
    "# Interview coverage",
    "",
    "Each distinct @qNNN tag counts once. Scenario Outline example rows count as separate executions.",
    "",
    "| Feature | Scenario executions | Question IDs covered | IDs with every mapped execution passing |",
    "| --- | ---: | ---: | ---: |"
];
const details = [];

for (const file of sections) {
    const feature = features.find(item => basename(item.uri.replace(/\\/g, "/")) === file);
    if (!feature) throw new Error("Run the full suite before generating coverage. Missing " + file);
    const scenarios = feature.elements.filter(item => item.type === "scenario");
    const questions = new Map();
    for (const scenario of scenarios) {
        const passed = scenario.steps.every(step => step.result?.status === "passed") &&
            [...(scenario.before ?? []), ...(scenario.after ?? [])].every(hook => hook.result?.status === "passed");
        for (const { name } of scenario.tags ?? []) {
            if (!/^@q\d{3}$/.test(name)) continue;
            const entries = questions.get(name) ?? [];
            entries.push({ name: scenario.name, passed });
            questions.set(name, entries);
        }
    }
    for (const name of questions.keys()) allQuestions.add(name);
    const passing = [...questions].filter(([, entries]) => entries.every(entry => entry.passed));
    lines.push(`| ${feature.name} | ${scenarios.length} | ${questions.size} | ${passing.length} |`);
    details.push("", "## " + feature.name, "");
    for (const [id, entries] of [...questions].sort(([a], [b]) => a.localeCompare(b))) {
        const names = [...new Set(entries.map(entry => entry.name))].join("; ");
        details.push(`- ${id.slice(1).toUpperCase()} — ${names}`);
    }
}

lines.push("", `**Total distinct interview questions covered: ${allQuestions.size}.**`, ...details, "");
writeFileSync(join(reports, "interview-coverage.md"), lines.join("\n"));
console.log(lines.slice(4, 9).join("\n"));
