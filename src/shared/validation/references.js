import { CUSTOMER_TYPE_LIST, CURRENCIES } from "../constants/partners";
import { email, phone, requiredText, text } from "./fields";

export const NO_PARENT = "none";

const EDRPOU = /^(\d{8}|\d{10})?$/;
const PERCENT = /^\d{1,3}(\.\d{1,2})?$/;

export function createCategorySchema(z) {
    return z.object({
        name: requiredText(z, 100),
        parent: z.string().transform((value) => (value === NO_PARENT ? null : Number(value))),
    });
}

export function createManufacturerSchema(z) {
    return z.object({
        name: requiredText(z, 100),
        country: text(z, 100),
    });
}

export function createUnitSchema(z) {
    return z.object({
        name: requiredText(z, 20),
    });
}

export function createSupplierSchema(z) {
    return z.object({
        name: requiredText(z, 255),
        edrpou_code: z.string().trim().regex(EDRPOU, "validation.edrpou"),
        email: email(z),
        phone: phone(z),
        currency: z.enum(CURRENCIES, "validation.required"),
    });
}

export function createCustomerSchema(z) {
    return z.object({
        name: requiredText(z, 255),
        type: z.enum(CUSTOMER_TYPE_LIST, "validation.required"),
        phone: phone(z),
        email: email(z),
        discount_percentage: z
            .string()
            .trim()
            .regex(PERCENT, "validation.percent")
            .refine((value) => Number(value) <= 100, "validation.percent"),
    });
}
