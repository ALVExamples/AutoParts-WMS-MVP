import { describe, expect, it } from "vitest";
import { NO_PARENT } from "shared";
import { categorySchema, customerSchema, supplierSchema, unitSchema } from "./schemas";

const messages = (schema, values) =>
    Object.fromEntries(
        schema.safeParse(values).error.issues.map((issue) => [issue.path[0], issue.message]),
    );

const supplier = { name: "Autotechnix", edrpou_code: "", email: "", phone: "", currency: "UAH" };
const customer = { name: "Ivan", type: "person", phone: "", email: "", discount_percentage: "0" };

describe("reference schemas", () => {
    it("turns the parent category into an id or null", () => {
        expect(categorySchema.parse({ name: "Brakes", parent: "3" })).toEqual({
            name: "Brakes",
            parent: 3,
        });
        expect(categorySchema.parse({ name: "Brakes", parent: NO_PARENT }).parent).toBeNull();
    });

    it("requires a name and limits its length", () => {
        expect(messages(unitSchema, { name: "  " })).toEqual({ name: "validation.required" });
        expect(messages(unitSchema, { name: "x".repeat(21) })).toEqual({
            name: "validation.tooLong",
        });
    });

    it("checks supplier contacts and EDRPOU", () => {
        expect(supplierSchema.parse(supplier)).toEqual(supplier);
        expect(
            messages(supplierSchema, {
                ...supplier,
                edrpou_code: "123",
                email: "mail@",
                phone: "call me",
                currency: "",
            }),
        ).toEqual({
            edrpou_code: "validation.edrpou",
            email: "validation.email",
            phone: "validation.phone",
            currency: "validation.required",
        });
    });

    it("accepts a discount from 0 to 100", () => {
        expect(customerSchema.parse({ ...customer, discount_percentage: "12.5" })).toBeTruthy();
        expect(messages(customerSchema, { ...customer, discount_percentage: "100.01" })).toEqual({
            discount_percentage: "validation.percent",
        });
        expect(messages(customerSchema, { ...customer, discount_percentage: "-5" })).toEqual({
            discount_percentage: "validation.percent",
        });
    });
});
