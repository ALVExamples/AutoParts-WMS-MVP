import { describe, expect, it } from "vitest";
import { orderingToSorting, sortingToOrdering } from "./sorting";

const columns = [
    { accessorKey: "name", meta: { ordering: "name" } },
    { accessorKey: "manufacturer_name", meta: { ordering: "manufacturer__name" } },
    { accessorKey: "description" },
];

describe("ordering and sorting", () => {
    it("reads ascending and descending ordering", () => {
        expect(orderingToSorting("name", columns)).toEqual([{ id: "name", desc: false }]);
        expect(orderingToSorting("-manufacturer__name", columns)).toEqual([
            { id: "manufacturer_name", desc: true },
        ]);
    });

    it("ignores empty and unknown ordering", () => {
        expect(orderingToSorting("", columns)).toEqual([]);
        expect(orderingToSorting("price", columns)).toEqual([]);
    });

    it("builds the API ordering from the table sorting", () => {
        expect(sortingToOrdering([{ id: "manufacturer_name", desc: false }], columns)).toBe(
            "manufacturer__name",
        );
        expect(sortingToOrdering([{ id: "name", desc: true }], columns)).toBe("-name");
        expect(sortingToOrdering([], columns)).toBe("");
        expect(sortingToOrdering([{ id: "description", desc: false }], columns)).toBe("");
    });
});
