import { TRACKING_LIST, TRACKING_TYPES } from "../constants/batches";

const PRICE = /^\d{1,8}(\.\d{1,2})?$/;
const WHOLE_NUMBER = /^\d{1,9}$/;

export const MAX_CHARACTERISTICS = 30;

export const characteristicsToRows = (characteristics) =>
    Object.entries(characteristics ?? {}).map(([name, value]) => ({ name, value: String(value) }));

function createCharacteristicsSchema(z) {
    const row = z.object({
        name: z.string().trim().max(50, "validation.tooLong"),
        value: z.string().trim().max(100, "validation.tooLong"),
    });

    const isBlank = (item) => !item.name && !item.value;

    return z
        .array(row)
        .superRefine((rows, context) => {
            if (rows.filter((item) => !isBlank(item)).length > MAX_CHARACTERISTICS) {
                context.addIssue({ code: "custom", message: "products.characteristics.tooMany" });
            }
            const seen = new Set();
            rows.forEach((item, index) => {
                if (isBlank(item)) return;
                const key = item.name.toLowerCase();
                if (!item.name || !item.value) {
                    context.addIssue({
                        code: "custom",
                        path: [index, item.name ? "value" : "name"],
                        message: "validation.required",
                    });
                } else if (seen.has(key)) {
                    context.addIssue({
                        code: "custom",
                        path: [index, "name"],
                        message: "products.characteristics.duplicate",
                    });
                }
                seen.add(key);
            });
        })
        .transform((rows) =>
            Object.fromEntries(
                rows.filter((item) => !isBlank(item)).map((item) => [item.name, item.value]),
            ),
        );
}

export function createProductSchema(z) {
    const text = (max) => z.string().trim().max(max, "validation.tooLong");
    const requiredText = (max) => text(max).min(1, "validation.required");
    const reference = z.string().min(1, "validation.required");
    const price = z.string().trim().regex(PRICE, "validation.price");

    return z
        .object({
            sku: requiredText(50),
            name: requiredText(255),
            manufacturer: reference,
            category: reference,
            unit: reference,
            purchase_price: price,
            sale_price: price,
            min_stock: z
                .string()
                .trim()
                .regex(WHOLE_NUMBER, "validation.wholeNumber")
                .transform(Number),
            tracking: z.enum(TRACKING_LIST).prefault(TRACKING_TYPES.NONE),
            shelf_life_days: z
                .string()
                .trim()
                .refine(
                    (value) => value === "" || (/^\d{1,5}$/.test(value) && Number(value) > 0),
                    "validation.atLeastOne",
                )
                .prefault(""),
            barcode: text(64),
            description: z.string().trim(),
            is_active: z.boolean(),
            characteristics: createCharacteristicsSchema(z).prefault([]),
        })
        .refine(
            ({ purchase_price, sale_price }) =>
                !PRICE.test(purchase_price) ||
                !PRICE.test(sale_price) ||
                Number(sale_price) >= Number(purchase_price),
            {
                message: "validation.salePriceBelowPurchase",
                path: ["sale_price"],
            },
        )
        .transform((product) => ({
            ...product,
            shelf_life_days:
                product.tracking === TRACKING_TYPES.EXPIRY && product.shelf_life_days
                    ? Number(product.shelf_life_days)
                    : null,
        }));
}
