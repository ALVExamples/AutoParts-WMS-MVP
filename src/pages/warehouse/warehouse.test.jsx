import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { warehouseApi } from "@/api";
import { page } from "@/test/catalog";
import { renderApp } from "@/test/renderApp";
import { users } from "@/test/users";

vi.mock("@/api", async (importOriginal) => {
    const original = await importOriginal();
    const { createCatalogApiMock, createWarehouseApiMock } = await import("@/test/catalog");
    return {
        ...original,
        catalogApi: createCatalogApiMock(),
        warehouseApi: createWarehouseApiMock(),
    };
});

const cells = [
    {
        id: 3,
        warehouse: 1,
        warehouse_name: "Main",
        zone: "A",
        rack: 1,
        shelf: 1,
        position: 3,
        code: "A-01-1-03",
        is_active: true,
        stock_quantity: 8,
    },
];

const lastParams = (resource) => resource.list.mock.lastCall[0];

describe("warehouse", () => {
    it("opens stock by default and links rows to products", async () => {
        renderApp({ route: "/warehouse", user: users.storekeeper });

        expect(await screen.findByRole("cell", { name: "B-02-1-01" })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Stock" })).toHaveAttribute("aria-current", "page");
        const row = screen.getByRole("cell", { name: "A-01-1-03" }).closest("tr");
        expect(within(row).getByRole("link", { name: "Brake pads" })).toHaveAttribute(
            "href",
            "/products/7",
        );
        expect(row).toHaveTextContent("826");
    });

    it("searches stock and filters by warehouse", async () => {
        const user = userEvent.setup();
        renderApp({ route: "/warehouse/stock", user: users.manager });
        await screen.findByRole("cell", { name: "A-01-1-03" });

        await user.type(screen.getByPlaceholderText("SKU, name, barcode or cell…"), "A-01");
        await waitFor(() => expect(lastParams(warehouseApi.stock).search).toBe("A-01"));

        await user.click(screen.getByRole("combobox", { name: "Warehouse" }));
        await user.click(await screen.findByRole("option", { name: "Second" }));
        await waitFor(() => expect(lastParams(warehouseApi.stock).cell__warehouse).toBe("2"));
    });

    it("generates cells for a zone", async () => {
        vi.mocked(warehouseApi.cells.generate).mockResolvedValue({ created: 24 });
        const user = userEvent.setup();
        renderApp({ route: "/warehouse/cells", user: users.manager });

        await user.click(await screen.findByRole("button", { name: "Generate cells" }));
        const dialog = screen.getByRole("dialog", { name: "Generate cells" });
        await user.click(within(dialog).getByRole("combobox", { name: "Warehouse" }));
        await user.click(await screen.findByRole("option", { name: "Main" }));
        await user.type(within(dialog).getByLabelText("Zone"), "c");
        for (const [label, value] of [
            ["Racks", "2"],
            ["Shelves per rack", "3"],
            ["Positions per shelf", "4"],
        ]) {
            await user.clear(within(dialog).getByLabelText(label));
            await user.type(within(dialog).getByLabelText(label), value);
        }
        expect(dialog).toHaveTextContent("Cells to create: 24");

        await user.click(within(dialog).getByRole("button", { name: "Create cells" }));

        await waitFor(() =>
            expect(warehouseApi.cells.generate).toHaveBeenCalledWith({
                warehouse: "1",
                zone: "C",
                racks: 2,
                shelves: 3,
                positions: 4,
            }),
        );
        await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    });

    it("does not generate too many cells", async () => {
        const user = userEvent.setup();
        renderApp({ route: "/warehouse/cells", user: users.manager });

        await user.click(await screen.findByRole("button", { name: "Generate cells" }));
        const dialog = screen.getByRole("dialog", { name: "Generate cells" });
        await user.type(within(dialog).getByLabelText("Zone"), "A");
        for (const [label, value] of [
            ["Racks", "99"],
            ["Shelves per rack", "20"],
            ["Positions per shelf", "2"],
        ]) {
            await user.clear(within(dialog).getByLabelText(label));
            await user.type(within(dialog).getByLabelText(label), value);
        }
        await user.click(within(dialog).getByRole("button", { name: "Create cells" }));

        expect(within(dialog).getByLabelText("Positions per shelf")).toHaveAccessibleDescription(
            "No more than 2000 cells at once.",
        );
        expect(within(dialog).getByText("This field is required.")).toBeInTheDocument();
        expect(warehouseApi.cells.generate).not.toHaveBeenCalled();
    });

    it("edits and deletes a cell by its code", async () => {
        vi.mocked(warehouseApi.cells.list).mockResolvedValue(page(cells));
        vi.mocked(warehouseApi.cells.update).mockResolvedValue({});
        const user = userEvent.setup();
        renderApp({ route: "/warehouse/cells", user: users.manager });

        await user.click(await screen.findByRole("button", { name: "Edit A-01-1-03" }));
        const dialog = screen.getByRole("dialog", { name: "Edit cell" });
        await user.clear(within(dialog).getByLabelText("Position"));
        await user.type(within(dialog).getByLabelText("Position"), "4");
        await user.click(within(dialog).getByRole("button", { name: "Save" }));
        await waitFor(() =>
            expect(warehouseApi.cells.update).toHaveBeenCalledWith(3, {
                warehouse: "1",
                zone: "A",
                rack: 1,
                shelf: 1,
                position: 4,
                is_active: true,
            }),
        );

        await user.click(await screen.findByRole("button", { name: "Delete A-01-1-03" }));
        expect(screen.getByRole("alertdialog")).toHaveTextContent(
            "“A-01-1-03” will be deleted permanently.",
        );
    });

    it("lists warehouses", async () => {
        renderApp({ route: "/warehouse/warehouses", user: users.manager });
        const row = (await screen.findByRole("cell", { name: "Main" })).closest("tr");
        expect(row).toHaveTextContent("52");
        expect(row).toHaveTextContent("—");
    });

    it("adds a warehouse with an address", async () => {
        vi.mocked(warehouseApi.warehouses.create).mockResolvedValue({ id: 3, name: "North" });
        const user = userEvent.setup();
        renderApp({ route: "/warehouse/warehouses", user: users.manager });

        await user.click(await screen.findByRole("button", { name: "Add warehouse" }));
        const dialog = screen.getByRole("dialog", { name: "New warehouse" });
        await user.type(within(dialog).getByLabelText("Name"), "North");
        await user.type(within(dialog).getByLabelText("Address"), "Kyiv, Zavodska 5");
        await user.click(within(dialog).getByRole("button", { name: "Save" }));

        await waitFor(() =>
            expect(warehouseApi.warehouses.create).toHaveBeenCalledWith({
                name: "North",
                address: "Kyiv, Zavodska 5",
            }),
        );
    });

    it("is read-only for a storekeeper", async () => {
        vi.mocked(warehouseApi.cells.list).mockResolvedValue(page(cells));
        renderApp({ route: "/warehouse/cells", user: users.storekeeper });

        await screen.findByRole("cell", { name: "A-01-1-03" });
        expect(screen.queryByRole("button", { name: "Generate cells" })).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Add cell" })).not.toBeInTheDocument();
        expect(screen.queryByRole("columnheader", { name: "Actions" })).not.toBeInTheDocument();
    });
});
