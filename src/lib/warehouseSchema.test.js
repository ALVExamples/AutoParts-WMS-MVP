import { describe, expect, it } from "vitest";
import { cellsCount } from "shared";
import { cellGenerateSchema, cellSchema } from "./schemas";

const messages = (schema, values) =>
    Object.fromEntries(
        schema.safeParse(values).error.issues.map((issue) => [issue.path[0], issue.message]),
    );

const cell = { warehouse: "1", zone: "a", rack: "3", shelf: "2", position: "5", is_active: true };
const generate = { warehouse: "1", zone: "b", racks: "2", shelves: "3", positions: "4" };

describe("warehouse schemas", () => {
    it("normalizes a cell", () => {
        expect(cellSchema.parse(cell)).toEqual({
            ...cell,
            zone: "A",
            rack: 3,
            shelf: 2,
            position: 5,
        });
    });

    it("checks the cell address", () => {
        expect(
            messages(cellSchema, { ...cell, warehouse: "", zone: "A-1", rack: "0", shelf: "21" }),
        ).toEqual({
            warehouse: "validation.required",
            zone: "validation.zone",
            rack: "validation.atLeastOne",
            shelf: "validation.tooLarge",
        });
    });

    it("limits the number of generated cells", () => {
        expect(cellGenerateSchema.parse(generate)).toMatchObject({ zone: "B", positions: 4 });
        expect(
            messages(cellGenerateSchema, {
                ...generate,
                racks: "99",
                shelves: "20",
                positions: "2",
            }),
        ).toEqual({ positions: "validation.cellsLimit" });
    });

    it("counts cells only for valid numbers", () => {
        expect(cellsCount({ racks: "2", shelves: "3", positions: "4" })).toBe(24);
        expect(cellsCount({ racks: "2", shelves: "", positions: "4" })).toBe(0);
    });
});
