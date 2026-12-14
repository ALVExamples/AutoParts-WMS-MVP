import { describe, expect, it } from "vitest";
import { dotErrorKey, parseDot } from "shared";
import { productSchema } from "@/lib/schemas";
import { createDocumentSchema } from "shared";
import { z } from "zod";

const schema = createDocumentSchema(z, () => "2026-12-10");

const line = (fields) => ({
    product: "7",
    cell: "3",
    target_cell: "",
    quantity: "2",
    price: "",
    ...fields,
});

const receipt = (fields) => ({
    type: "receipt",
    date: "2026-12-10",
    supplier: "4",
    customer: "",
    comment: "",
    items: [line(fields)],
});

const messages = (result) => result.error.issues.map((issue) => issue.message);

describe("DOT code", () => {
    it("is the Monday of the ISO week", () => {
        expect(parseDot("2523")).toBe("2023-06-19");
        expect(parseDot("0124")).toBe("2024-01-01");
        expect(parseDot("5320")).toBe("2020-12-28");
        expect(parseDot("5321")).toBeNull();
        expect(parseDot("0021")).toBeNull();
    });

    it("explains what is wrong", () => {
        expect(dotErrorKey("25A3", "2026-12-10")).toBe("batches.validation.dotFormat");
        expect(dotErrorKey("5321", "2026-12-10")).toBe("batches.validation.dotWeek");
        expect(dotErrorKey("0127", "2026-12-10")).toBe("batches.validation.dotFuture");
        expect(dotErrorKey("4826", "2026-12-10")).toBeNull();
    });
});

describe("document batches", () => {
    it("sends the expiry date of a received oil", () => {
        const result = schema.parse(receipt({ tracking: "expiry", expiry_date: "2027-06-30" }));
        expect(result.items[0]).toEqual({
            product: 7,
            cell: 3,
            target_cell: null,
            quantity: 2,
            expiry_date: "2027-06-30",
        });
    });

    it("needs a future expiry date and a valid DOT", () => {
        expect(messages(schema.safeParse(receipt({ tracking: "expiry" })))).toEqual([
            "batches.validation.expiry",
        ]);
        const expired = receipt({ tracking: "expiry", expiry_date: "2026-12-09" });
        expect(messages(schema.safeParse(expired))).toEqual(["batches.validation.expired"]);
        expect(messages(schema.safeParse(receipt({ tracking: "dot" })))).toEqual([
            "batches.validation.dot",
        ]);
        const future = receipt({ tracking: "dot", dot_code: "0127" });
        expect(messages(schema.safeParse(future))).toEqual(["batches.validation.dotFuture"]);
    });

    it("sends the DOT of a received tyre", () => {
        const result = schema.parse(receipt({ tracking: "dot", dot_code: " 2523 " }));
        expect(result.items[0].dot_code).toBe("2523");
    });

    it("takes no batch fields when stock goes out", () => {
        const issue = { ...receipt({ tracking: "expiry" }), type: "issue", supplier: "" };
        const result = schema.parse(issue);
        expect(result.items[0]).not.toHaveProperty("expiry_date");
        expect(result.items[0]).not.toHaveProperty("dot_code");
    });
});

describe("product tracking", () => {
    const product = {
        sku: "5W30",
        name: "Oil",
        manufacturer: "1",
        category: "1",
        unit: "1",
        purchase_price: "100",
        sale_price: "150",
        min_stock: "0",
        barcode: "",
        description: "",
        is_active: true,
    };

    it("keeps the shelf life only for expiry tracking", () => {
        const oil = productSchema.parse({ ...product, tracking: "expiry", shelf_life_days: "730" });
        expect([oil.tracking, oil.shelf_life_days]).toEqual(["expiry", 730]);
        const tyre = productSchema.parse({ ...product, tracking: "dot", shelf_life_days: "730" });
        expect([tyre.tracking, tyre.shelf_life_days]).toEqual(["dot", null]);
        expect(productSchema.parse(product).tracking).toBe("none");
    });

    it("needs a positive shelf life", () => {
        const result = productSchema.safeParse({
            ...product,
            tracking: "expiry",
            shelf_life_days: "0",
        });
        expect(messages(result)).toEqual(["validation.atLeastOne"]);
    });
});
