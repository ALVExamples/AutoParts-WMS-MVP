import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { catalogApi, documentsApi, warehouseApi } from "@/api";
import { documentFixture, page, productFixture, stockRows } from "@/test/catalog";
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
        documentsApi: mocks.createDocumentsApiMock(),
    };
});

const tyre = { ...productFixture, id: 8, sku: "205/55R16", name: "Winter tyre", tracking: "dot" };
const oilBatch = { id: 5, expiry_date: "2027-03-31", production_date: null, dot_code: "" };

const choose = async (user, scope, label, option) => {
    await user.click(within(scope).getByRole("combobox", { name: label }));
    await user.click(await screen.findByRole("option", { name: option }));
};

describe("batches and expiry dates", () => {
    beforeEach(() => {
        vi.mocked(catalogApi.products.list).mockResolvedValue(page([tyre]));
        vi.mocked(catalogApi.products.get).mockResolvedValue(productFixture);
        vi.mocked(warehouseApi.stock.list).mockResolvedValue(page(stockRows));
    });

    it("asks for the DOT of a received tyre", async () => {
        vi.mocked(documentsApi.documents.create).mockResolvedValue(documentFixture);
        const user = userEvent.setup();
        renderApp({ route: "/documents/new/receipt", user: users.manager });

        await screen.findByRole("heading", { name: "Receipt · New document" });
        await choose(user, document.body, "Supplier", "Autotechnix");
        const line = screen.getByRole("group", { name: "Line 1" });
        expect(within(line).queryByLabelText("DOT")).not.toBeInTheDocument();
        await user.type(within(line).getByRole("combobox", { name: "Product" }), "tyre");
        await user.click(await screen.findByRole("option", { name: /205\/55R16 Winter tyre/ }));
        await choose(user, line, "Cell", "A-01-1-03 · Main");
        await user.type(within(line).getByLabelText("DOT"), "5321");
        await user.click(screen.getByRole("button", { name: "Save draft" }));
        expect(
            await within(line).findByText("There is no such week in this year."),
        ).toBeInTheDocument();

        await user.clear(within(line).getByLabelText("DOT"));
        await user.type(within(line).getByLabelText("DOT"), "2523");
        await user.click(screen.getByRole("button", { name: "Save draft" }));

        await waitFor(() =>
            expect(documentsApi.documents.create).toHaveBeenCalledWith(
                expect.objectContaining({
                    items: [
                        {
                            product: 8,
                            cell: 3,
                            target_cell: null,
                            quantity: 1,
                            price: "820.00",
                            dot_code: "2523",
                        },
                    ],
                }),
            ),
        );
    });

    it("shows batches in the product stock", async () => {
        vi.mocked(warehouseApi.stock.list).mockResolvedValue(
            page([
                { ...stockRows[0], id: 1, batch: oilBatch },
                { ...stockRows[0], id: 2, batch: null },
            ]),
        );
        renderApp({ route: "/products/7", user: users.manager });
        const title = await screen.findByText("Where is it stored");
        const card = title.closest("[data-slot=card]");
        expect(await within(card).findByText("until Mar 31, 2027")).toBeInTheDocument();
        expect(within(card).getByText("No batch")).toBeInTheDocument();
    });

    it("chooses expiry tracking with a shelf life in the product form", async () => {
        const user = userEvent.setup();
        renderApp({ route: "/products/7/edit", user: users.manager });
        await screen.findByLabelText("SKU");
        expect(screen.queryByLabelText("Shelf life, days")).not.toBeInTheDocument();
        await choose(
            user,
            document.body,
            "Batch tracking",
            "Expiry date (oils, fluids, batteries)",
        );
        expect(screen.getByLabelText("Shelf life, days")).toBeInTheDocument();
    });
});
