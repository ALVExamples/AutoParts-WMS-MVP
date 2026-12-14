import { describe, expect, it } from "vitest";
import { parseActual } from "shared";
import { inventoryLineSchema, inventoryStartSchema } from "./schemas";

const messages = (schema, values) =>
    schema.safeParse(values).error.issues.map((issue) => [issue.path.join("."), issue.message]);

describe("inventory schemas", () => {
    it("converts the start form", () => {
        expect(
            inventoryStartSchema.parse({ warehouse: "1", zone: " a1 ", comment: " Year end " }),
        ).toEqual({ warehouse: 1, zone: "A1", comment: "Year end" });
        expect(inventoryStartSchema.parse({ warehouse: "1", zone: "", comment: "" }).zone).toBe("");
    });

    it("needs a warehouse and a Latin zone", () => {
        expect(messages(inventoryStartSchema, { warehouse: "", zone: "АБ", comment: "" })).toEqual([
            ["warehouse", "validation.required"],
            ["zone", "inventory.validation.zone"],
        ]);
    });

    it("validates a found product", () => {
        expect(inventoryLineSchema.parse({ product: "7", cell: "3", actual: "2" })).toEqual({
            product: 7,
            cell: 3,
            actual: 2,
        });
        expect(messages(inventoryLineSchema, { product: "", cell: "", actual: "1.5" })).toEqual([
            ["product", "validation.required"],
            ["cell", "validation.required"],
            ["actual", "validation.wholeNumber"],
        ]);
    });

    it("parses the actual quantity", () => {
        expect(parseActual(" 7 ")).toBe(7);
        expect(parseActual("0")).toBe(0);
        expect(parseActual("")).toBeNull();
        expect(parseActual("-1")).toBeUndefined();
        expect(parseActual("2.5")).toBeUndefined();
    });
});
