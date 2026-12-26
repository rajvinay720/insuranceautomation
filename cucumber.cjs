const common = {
    requireModule: ["tsx/cjs"],
    require: ["features/support/**/*.ts", "features/steps/**/*.ts"],
    strict: true
};

const format = suffix => ["progress", "html:reports/cucumber" + suffix + ".html", "json:reports/cucumber" + suffix + ".json"];

module.exports = {
    default: { ...common, format: format("") },
    smoke: { ...common, tags: "@smoke", format: format("-smoke") },
    regression: { ...common, tags: "@regression", format: format("-regression") },
    daily: { ...common, tags: "@daily or @practical or @smoke", format: format("-daily") },
    "daily-api": { ...common, tags: "@api and (@daily or @practical or @smoke)", format: format("-daily-api") },
    agent: { ...common, tags: "@agent", format: format("-agent") },
    ui: { ...common, tags: "@ui", format: format("-ui") },
    api: { ...common, tags: "@api", format: format("-api") }
};
