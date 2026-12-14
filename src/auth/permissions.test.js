import { describe, expect, it } from "vitest";
import { can, PERMISSIONS, ROLE_LIST } from "shared";
import { users } from "@/test/users";

const expected = {
    admin: Object.keys(PERMISSIONS),
    manager: [
        "catalog.view",
        "catalog.edit",
        "catalog.viewPurchasePrice",
        "warehouse.view",
        "warehouse.edit",
        "documents.view",
        "documents.edit",
        "documents.payment",
        "inventory.view",
        "inventory.count",
        "inventory.manage",
    ],
    storekeeper: [
        "catalog.view",
        "warehouse.view",
        "documents.view",
        "documents.edit",
        "inventory.view",
        "inventory.count",
    ],
};

describe("can", () => {
    it.each(ROLE_LIST)("matches the permission matrix for %s", (role) => {
        const allowed = Object.keys(PERMISSIONS).filter((action) => can({ role }, action));
        expect(allowed).toEqual(expected[role]);
    });

    it("denies everything to an anonymous user", () => {
        expect(can(null, "catalog.view")).toBe(false);
    });

    it("denies an unknown action", () => {
        expect(can(users.admin, "catalog.edti")).toBe(false);
    });
});
