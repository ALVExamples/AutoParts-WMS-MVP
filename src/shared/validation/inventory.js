const ZONE = /^[A-Za-z0-9]{0,5}$/;
const COUNT = /^\d{1,7}$/;

export function parseActual(value) {
    const text = value.trim();
    if (text === "") return null;
    return COUNT.test(text) ? Number(text) : undefined;
}

export function createInventoryStartSchema(z) {
    return z
        .object({
            warehouse: z.string().min(1, "validation.required"),
            zone: z.string().trim().regex(ZONE, "inventory.validation.zone"),
            comment: z.string().trim(),
        })
        .transform((values) => ({
            warehouse: Number(values.warehouse),
            zone: values.zone.toUpperCase(),
            comment: values.comment,
        }));
}

export function createInventoryLineSchema(z) {
    return z
        .object({
            product: z.string().min(1, "validation.required"),
            cell: z.string().min(1, "validation.required"),
            actual: z.string().trim().regex(COUNT, "validation.wholeNumber"),
        })
        .transform((values) => ({
            product: Number(values.product),
            cell: Number(values.cell),
            actual: Number(values.actual),
        }));
}
