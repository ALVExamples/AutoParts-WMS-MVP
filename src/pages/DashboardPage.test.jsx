import { screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { catalogApi, documentsApi } from "@/api";
import { documentFixture, page, productFixture } from "@/test/catalog";
import { renderApp } from "@/test/renderApp";
import { users } from "@/test/users";

vi.mock("@/api", async (importOriginal) => {
    const original = await importOriginal();
    const mocks = await import("@/test/catalog");
    return {
        ...original,
        catalogApi: mocks.createCatalogApiMock(),
        documentsApi: mocks.createDocumentsApiMock(),
        inventoryApi: mocks.createInventoryApiMock(),
        warehouseApi: mocks.createWarehouseApiMock(),
    };
});

describe("dashboard", () => {
    it("shows warehouse totals and links to the sections", async () => {
        vi.mocked(catalogApi.products.list).mockResolvedValue(page([productFixture], 1329));
        vi.mocked(documentsApi.documents.list).mockResolvedValue(page([documentFixture], 4));
        renderApp({ user: users.storekeeper });

        const drafts = await screen.findByRole("link", { name: "Draft documents" });
        expect(await within(drafts).findByText("4")).toBeInTheDocument();
        expect(drafts).toHaveAttribute("href", "/documents?status=draft");
        const products = screen.getByRole("link", { name: "Products in the catalog" });
        expect(await within(products).findByText("1,329")).toBeInTheDocument();
        expect(documentsApi.documents.list).toHaveBeenCalledWith({ status: "draft", page_size: 1 });
    });

    it("lists products below the minimum stock", async () => {
        vi.mocked(catalogApi.products.list).mockImplementation(async (params) =>
            page(params.low_stock ? [{ ...productFixture, total_stock: 1, min_stock: 4 }] : []),
        );
        renderApp({ user: users.manager });

        const link = await screen.findByRole("link", { name: "Brake pads" });
        expect(link).toHaveAttribute("href", "/products/7");
        const row = within(link.closest("tr"));
        expect(row.getAllByRole("cell").map((cell) => cell.textContent)).toEqual([
            "0986494104",
            "Brake pads",
            "Bosch",
            "1",
            "4",
            "3",
            "",
        ]);
        expect(row.getByRole("link", { name: "View Brake pads" })).toHaveAttribute(
            "href",
            "/products/7",
        );
    });

    it("says when the stock is sufficient", async () => {
        vi.mocked(catalogApi.products.list).mockResolvedValue(page([]));
        renderApp({ user: users.manager });
        expect(
            await screen.findByText("All products are in sufficient stock."),
        ).toBeInTheDocument();
    });
});
