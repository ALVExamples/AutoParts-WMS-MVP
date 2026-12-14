export const MAX_GENERATED_CELLS = 2000;

const ZONE = /^[A-Za-z0-9]{1,5}$/;
const WHOLE_NUMBER = /^\d{1,4}$/;

const counter = (z, max) =>
    z
        .string()
        .trim()
        .regex(WHOLE_NUMBER, "validation.wholeNumber")
        .transform(Number)
        .refine((value) => value >= 1, "validation.atLeastOne")
        .refine((value) => value <= max, "validation.tooLarge");

const zone = (z) =>
    z
        .string()
        .trim()
        .regex(ZONE, "validation.zone")
        .transform((value) => value.toUpperCase());

const reference = (z) => z.string().min(1, "validation.required");

export function createWarehouseSchema(z) {
    return z.object({
        name: z.string().trim().min(1, "validation.required").max(100, "validation.tooLong"),
        address: z.string().trim().max(255, "validation.tooLong"),
    });
}

export function createCellSchema(z) {
    return z.object({
        warehouse: reference(z),
        zone: zone(z),
        rack: counter(z, 99),
        shelf: counter(z, 20),
        position: counter(z, 99),
        is_active: z.boolean(),
    });
}

export function createCellGenerateSchema(z) {
    return z
        .object({
            warehouse: reference(z),
            zone: zone(z),
            racks: counter(z, 99),
            shelves: counter(z, 20),
            positions: counter(z, 99),
        })
        .refine(
            ({ racks, shelves, positions }) => racks * shelves * positions <= MAX_GENERATED_CELLS,
            { message: "validation.cellsLimit", path: ["positions"] },
        );
}

export const cellsCount = ({ racks, shelves, positions }) =>
    [racks, shelves, positions].every((value) => WHOLE_NUMBER.test(String(value).trim()))
        ? Number(racks) * Number(shelves) * Number(positions)
        : 0;
