import { describe, expect, it } from "vitest";
import { productSchema } from "./schemas";

const valid = {
    sku: " 0986494104 ",
    name: "Brake pads",
    manufacturer: "1",
    category: "2",
    unit: "1",
    purchase_price: "820",
    sale_price: "1190.50",
    min_stock: "4",
    barcode: "",
    description: "",
    is_active: true,
};

const messages = (values) =>
    Object.fromEntries(
        productSchema.safeParse(values).error.issues.map((issue) => [issue.path[0], issue.message]),
    );

describe("productSchema", () => {
    it("cleans the values", () => {
        expect(productSchema.parse(valid)).toMatchObject({ sku: "0986494104", min_stock: 4 });
    });

    it("requires the main fields", () => {
        expect(messages({ ...valid, sku: " ", name: "", manufacturer: "" })).toEqual({
            sku: "validation.required",
            name: "validation.required",
            manufacturer: "validation.required",
        });
    });

    it("checks prices and the minimum stock", () => {
        expect(
            messages({ ...valid, purchase_price: "12,5", sale_price: "-1", min_stock: "1.5" }),
        ).toEqual({
            purchase_price: "validation.price",
            sale_price: "validation.price",
            min_stock: "validation.wholeNumber",
        });
    });

    it("does not allow a sale price below the purchase price", () => {
        expect(messages({ ...valid, purchase_price: "100", sale_price: "99.99" })).toEqual({
            sale_price: "validation.salePriceBelowPurchase",
        });
    });

    it("limits the length", () => {
        expect(messages({ ...valid, sku: "x".repeat(51) })).toEqual({ sku: "validation.tooLong" });
    });
});
