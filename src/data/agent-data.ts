import { randomUUID } from "node:crypto";

export type Agent = {
    name: string;
    email: string;
    password: string;
    role: "agent";
};

export type Staff = {
    name: string;
    email: string;
    password: string;
    role: "underwriter" | "new_business_processor" | "policy_admin" | "agency_manager";
    agencyId?: string;
};

export function newAgent(): Agent {
    const id = randomUUID();
    return { name: "Test Agent", email: "agent-" + id + "@example.test", password: "Test-" + id, role: "agent" };
}

export function newStaff(role: Staff["role"] = "underwriter"): Staff {
    const id = randomUUID();
    return { name: "Synthetic " + role.replaceAll("_", " "), email: role + "-" + id + "@example.test",
        password: "Practice-" + id, role, ...(role === "agency_manager" && { agencyId: "agency-e2e" }) };
}
