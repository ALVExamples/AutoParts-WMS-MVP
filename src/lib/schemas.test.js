import { describe, expect, it } from "vitest";
import { loginSchema } from "./schemas";

describe("loginSchema", () => {
    it("trims the username", () => {
        expect(loginSchema.parse({ username: "  manager1 ", password: "secret" })).toEqual({
            username: "manager1",
            password: "secret",
        });
    });

    it("returns translation keys for empty fields", () => {
        const result = loginSchema.safeParse({ username: "   ", password: "" });
        expect(result.success).toBe(false);
        expect(result.error.issues.map((issue) => [issue.path[0], issue.message])).toEqual([
            ["username", "validation.required"],
            ["password", "validation.required"],
        ]);
    });
});
