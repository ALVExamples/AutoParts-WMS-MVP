import { describe, expect, it } from "vitest";
import { documentSchema } from "./schemas";

const line = { product: "7", cell: "3", target_cell: "", quantity: "2", price: "" };
const receipt = {
    type: "receipt",
    date: "2026-12-06",
    supplier: "4",
    customer: "5",
    comment: " ok ",
    items: [line],
};

const messages = (values) =>
    documentSchema
        .safeParse(values)
        .error.issues.map((issue) => [issue.path.join("."), issue.message]);

describe("documentSchema", () => {
    it("builds the API payload", () => {
        expect(documentSchema.parse({ ...receipt, items: [{ ...line, price: "10.5" }] })).toEqual({
            type: "receipt",
            date: "2026-12-06",
            supplier: 4,
            customer: null,
            comment: "ok",
            items: [{ product: 7, cell: 3, target_cell: null, quantity: 2, price: "10.5" }],
        });
    });

    it("leaves the price to the server when it is empty", () => {
        expect(documentSchema.parse(receipt).items[0]).not.toHaveProperty("price");
    });

    it("requires a supplier, lines and valid quantities", () => {
        expect(messages({ ...receipt, supplier: "", items: [] })).toEqual([
            ["items", "documents.validation.noLines"],
            ["supplier", "documents.validation.supplier"],
        ]);
        expect(messages({ ...receipt, items: [{ ...line, product: "", quantity: "0" }] })).toEqual([
            ["items.0.product", "validation.required"],
            ["items.0.quantity", "validation.atLeastOne"],
        ]);
    });

    it("requires a customer only for returns from customers", () => {
        const issue = { ...receipt, type: "issue", customer: "" };
        expect(documentSchema.parse(issue).customer).toBeNull();
        expect(messages({ ...issue, type: "return_in" })).toEqual([
            ["customer", "documents.validation.customer"],
        ]);
    });

    it("checks target cells of a transfer", () => {
        const transfer = { ...receipt, type: "transfer", supplier: "" };
        expect(messages({ ...transfer, items: [line, { ...line, target_cell: "3" }] })).toEqual([
            ["items.0.target_cell", "documents.validation.targetCell"],
            ["items.1.target_cell", "documents.validation.sameCell"],
        ]);
        expect(
            documentSchema.parse({ ...transfer, items: [{ ...line, target_cell: "9" }] }),
        ).toMatchObject({
            supplier: null,
            items: [{ cell: 3, target_cell: 9 }],
        });
    });
});
