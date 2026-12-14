import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { catalogApi, inventoryApi, warehouseApi } from "@/api";
import { inventoryFixture, page, productFixture } from "@/test/catalog";
import { renderApp } from "@/test/renderApp";
import { users } from "@/test/users";

vi.mock("@/api", async (importOriginal) => {
    const original = await importOriginal();
    const mocks = await import("@/test/catalog");
    return {
        ...original,
        catalogApi: mocks.createCatalogApiMock(),
        partnersApi: mocks.createPartnersApiMock(),
        warehouseApi: mocks.createWarehouseApiMock(),
        inventoryApi: mocks.createInventoryApiMock(),
    };
});

const counted = {
    ...inventoryFixture,
    counted_count: 2,
    lines: [inventoryFixture.lines[0], { ...inventoryFixture.lines[1], actual: 5, difference: 1 }],
    summary: { shortage: 2, surplus: 1, shortage_amount: "1600.00", surplus_amount: "800.00" },
};

const choose = async (user, label, option) => {
    await user.click(screen.getByRole("combobox", { name: label }));
    await user.click(await screen.findByRole("option", { name: option }));
};

const lastParams = () => inventoryApi.inventory.list.mock.lastCall[0];

describe("inventory", () => {
    beforeEach(() => {
        vi.mocked(inventoryApi.inventory.get).mockResolvedValue(inventoryFixture);
    });

    it("lists stocktakings with progress and filters by status", async () => {
        const user = userEvent.setup();
        renderApp({ route: "/inventory", user: users.manager });

        const row = (await screen.findByRole("link", { name: "ІН-000031" })).closest("tr");
        expect(row).toHaveTextContent("Zone A");
        expect(row).toHaveTextContent("In progress");
        expect(row).toHaveTextContent("1 / 2");

        await choose(user, "Status", "Completed");
        await waitFor(() => expect(lastParams().status).toBe("completed"));
        expect(lastParams().ordering).toBe("-created_at");
    });

    it("starts a stocktaking of a zone", async () => {
        vi.mocked(inventoryApi.inventory.start).mockResolvedValue(inventoryFixture);
        const user = userEvent.setup();
        renderApp({ route: "/inventory", user: users.manager });

        await user.click(await screen.findByRole("button", { name: "New stocktaking" }));
        const dialog = await screen.findByRole("dialog", { name: "New stocktaking" });
        await choose(user, "Warehouse", "Main");
        await user.type(within(dialog).getByLabelText("Zone"), "a");
        await user.click(within(dialog).getByRole("button", { name: "Start" }));

        await waitFor(() =>
            expect(inventoryApi.inventory.start).toHaveBeenCalledWith({
                warehouse: 1,
                zone: "A",
                comment: "",
            }),
        );
        expect(
            await screen.findByRole("heading", { name: "Stocktaking ІН-000031" }),
        ).toBeInTheDocument();
    });

    it("shows differences and saves the actual quantity", async () => {
        vi.mocked(inventoryApi.inventory.get).mockResolvedValue({
            ...inventoryFixture,
            summary: { shortage: 2, surplus: 0 },
        });
        vi.mocked(inventoryApi.inventory.setActual).mockResolvedValue({});
        const user = userEvent.setup();
        renderApp({ route: "/inventory/31", user: users.storekeeper });

        expect(await screen.findByText("Counted 1 of 2")).toBeInTheDocument();
        const first = screen.getByRole("row", { name: /A-01-1-03/ });
        expect(within(first).getByText("-2")).toHaveClass("text-destructive");
        expect(screen.queryByText(/1,600\.00/)).not.toBeInTheDocument();

        const input = screen.getByLabelText("Actual quantity of 0986494104 in A-02-1-01");
        await user.type(input, "5{Enter}");

        await waitFor(() =>
            expect(inventoryApi.inventory.setActual).toHaveBeenCalledWith(31, 62, 5),
        );
        expect(screen.queryByRole("button", { name: "Complete" })).not.toBeInTheDocument();
    });

    it("rejects a wrong actual quantity without saving", async () => {
        const user = userEvent.setup();
        renderApp({ route: "/inventory/31", user: users.storekeeper });

        const input = await screen.findByLabelText("Actual quantity of 0986494104 in A-02-1-01");
        await user.click(input);
        await user.paste("1.5");
        expect(input).toHaveValue("");

        await user.type(input, "12345678");
        await user.tab();

        expect(input).toHaveAttribute("aria-invalid", "true");
        expect(inventoryApi.inventory.setActual).not.toHaveBeenCalled();
    });

    it("adds a found product", async () => {
        vi.mocked(catalogApi.products.list).mockResolvedValue(page([productFixture]));
        vi.mocked(inventoryApi.inventory.addLine).mockResolvedValue({});
        const user = userEvent.setup();
        renderApp({ route: "/inventory/31", user: users.storekeeper });

        await user.click(await screen.findByRole("button", { name: "Add product" }));
        const dialog = await screen.findByRole("dialog", { name: "Add product" });
        await user.type(within(dialog).getByRole("combobox", { name: "Product" }), "pads");
        await user.click(await screen.findByRole("option", { name: /0986494104 Brake pads/ }));
        await choose(user, "Cell", "A-01-1-03");
        await user.type(within(dialog).getByLabelText("Actual"), "3");
        await user.click(within(dialog).getByRole("button", { name: "Add product" }));

        await waitFor(() =>
            expect(inventoryApi.inventory.addLine).toHaveBeenCalledWith(31, {
                product: 7,
                cell: 3,
                actual: 3,
            }),
        );
        expect(warehouseApi.cells.list).toHaveBeenCalledWith(
            expect.objectContaining({ warehouse: 1, zone: "A", is_active: true }),
        );
    });

    it("completes only when every line is counted", async () => {
        vi.mocked(inventoryApi.inventory.complete).mockResolvedValue({
            ...counted,
            status: "completed",
            write_off: 12,
            write_off_number: "СП-000012",
        });
        const user = userEvent.setup();
        const { unmount } = renderApp({ route: "/inventory/31", user: users.manager });
        expect(await screen.findByRole("button", { name: "Complete" })).toBeDisabled();
        unmount();

        vi.mocked(inventoryApi.inventory.get).mockResolvedValue(counted);
        renderApp({ route: "/inventory/31", user: users.manager });
        expect(await screen.findByText(/1,600\.00/)).toBeInTheDocument();
        await user.click(await screen.findByRole("button", { name: "Complete" }));
        const dialog = await screen.findByRole("alertdialog", {
            name: "Complete the stocktaking?",
        });
        expect(dialog).toHaveTextContent("Shortage 2 pcs will be written off and surplus 1 pcs");
        await user.click(within(dialog).getByRole("button", { name: "Complete" }));

        await waitFor(() => expect(inventoryApi.inventory.complete).toHaveBeenCalledWith(31));
        expect(await screen.findByRole("link", { name: "СП-000012" })).toBeInTheDocument();
        expect(screen.queryByLabelText(/Actual quantity/)).not.toBeInTheDocument();
    });

    it("hides the start button from a storekeeper", async () => {
        renderApp({ route: "/inventory", user: users.storekeeper });
        expect(await screen.findByRole("link", { name: "ІН-000031" })).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "New stocktaking" })).not.toBeInTheDocument();
    });
});
