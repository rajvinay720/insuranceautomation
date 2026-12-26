export function sampleApplication() {
    return {
        productId: "fixed-deferred",
        issueState: "NY",
        annuitant: { firstName: "Sample", lastName: "Annuitant", dob: "1980-01-01" },
        owner: { type: "individual", sameAsAnnuitant: true },
        beneficiaries: [{ tier: "primary", kind: "person", name: "Sample Recipient", share: 100 }],
        order: {
            advisor: { name: "Sample Advisor", repCode: "QA-001" },
            planType: "nonqualified",
            funding: { method: "check", amount: 50000 },
            replacement: "no",
            reviewConfirmed: true
        }
    };
}
