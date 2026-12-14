import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { catalogApi, documentsApi, warehouseApi } from "@/api";
import { page, productFixture } from "@/test/catalog";
import { renderApp } from "@/test/renderApp";
import { users } from "@/test/users";

vi.mock("@/api", async (importOriginal) => {
    const original = await importOriginal();
    const mocks = await import("@/test/catalog");
    return {
        ...original,
        catalogApi: mocks.createCatalogApiMock(),
        warehouseApi: mocks.createWarehouseApiMock(),
        documentsApi: mocks.createDocumentsApiMock(),
    };
});

const storekeeperProduct = { ...productFixture };
delete storekeeperProduct.purchase_price;

describe("product card", () => {
    beforeEach(() => {
        vi.mocked(catalogApi.products.get).mockResolvedValue(productFixture);
        vi.mocked(catalogApi.products.list).mockResolvedValue(page([]));
    });

    it("shows the product to a manager", async () => {
        renderApp({ route: "/products/7", user: users.manager });

        expect(await screen.findByRole("heading", { name: "Brake pads" })).toBeInTheDocument();
        expect(screen.getByText("Purchase price")).toBeInTheDocument();
        expect(screen.getByText(/820\.00/)).toBeInTheDocument();
        expect(screen.getByText("4047024")).toBeInTheDocument();
        expect(screen.getByText("Front axle")).toBeInTheDocument();
        expect(screen.getByRole("img", { name: "Brake pads, photo 1" })).toHaveAttribute(
            "src",
            "/media/products/pads.png",
        );
        expect(screen.getByRole("link", { name: "Edit" })).toHaveAttribute(
            "href",
            "/products/7/edit",
        );
    });

    it("hides prices and editing from a storekeeper", async () => {
        vi.mocked(catalogApi.products.get).mockResolvedValue(storekeeperProduct);
        renderApp({ route: "/products/7", user: users.storekeeper });

        await screen.findByRole("heading", { name: "Brake pads" });
        expect(screen.queryByText("Purchase price")).not.toBeInTheDocument();
        expect(screen.queryByRole("link", { name: "Edit" })).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Upload photos" })).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Delete photo 1" })).not.toBeInTheDocument();
    });

    it("deletes the product after confirmation", async () => {
        vi.mocked(catalogApi.products.remove).mockResolvedValue({});
        const user = userEvent.setup();
        renderApp({ route: "/products/7", user: users.manager });

        await user.click(await screen.findByRole("button", { name: "Delete" }));
        const dialog = screen.getByRole("alertdialog", { name: "Delete product?" });
        expect(dialog).toHaveTextContent("“Brake pads” will be deleted permanently.");
        await user.click(within(dialog).getByRole("button", { name: "Delete" }));

        await waitFor(() => expect(catalogApi.products.remove).toHaveBeenCalledWith("7"));
        expect(await screen.findByRole("heading", { name: "Products" })).toBeInTheDocument();
    });

    it("uploads photos", async () => {
        vi.mocked(catalogApi.products.uploadImages).mockResolvedValue([]);
        const user = userEvent.setup();
        renderApp({ route: "/products/7", user: users.manager });
        await screen.findByRole("heading", { name: "Brake pads" });

        const file = new File(["png"], "pads-2.png", { type: "image/png" });
        await user.upload(screen.getByLabelText("Upload photos", { selector: "input" }), file);

        await waitFor(() =>
            expect(catalogApi.products.uploadImages).toHaveBeenCalledWith(7, [file]),
        );
        expect(catalogApi.products.get).toHaveBeenCalledTimes(2);
    });

    it("deletes a photo after confirmation", async () => {
        vi.mocked(catalogApi.products.deleteImage).mockResolvedValue({});
        const user = userEvent.setup();
        renderApp({ route: "/products/7", user: users.manager });

        await user.click(await screen.findByRole("button", { name: "Delete photo 1" }));
        const dialog = screen.getByRole("alertdialog", { name: "Delete photo?" });
        await user.click(within(dialog).getByRole("button", { name: "Delete" }));

        await waitFor(() => expect(catalogApi.products.deleteImage).toHaveBeenCalledWith(7, 11));
    });

    it("shows an error for a missing product", async () => {
        vi.mocked(catalogApi.products.get).mockRejectedValue(
            Object.assign(new Error("Not found"), { response: { status: 404, data: {} } }),
        );
        renderApp({ route: "/products/999", user: users.manager });

        expect(await screen.findByRole("alert")).toHaveTextContent(
            "The requested object was not found.",
        );
    });
    it("shows where the product is stored", async () => {
        renderApp({ route: "/products/7", user: users.storekeeper });

        const card = (await screen.findByText("Where is it stored")).closest("[data-slot=card]");
        await within(card).findByText("A-01-1-03");
        const rows = within(card)
            .getAllByRole("row")
            .map((row) => row.textContent);
        expect(rows).toEqual([
            "CellWarehouseQuantityReservedAvailable",
            "A-01-1-03Main826",
            "B-02-1-01Main404",
            "Total12210",
        ]);
        expect(warehouseApi.stock.list).toHaveBeenCalledWith({
            product: 7,
            page_size: 1000,
            ordering: "cell__code",
        });
    });

    it("highlights stock below the minimum", async () => {
        vi.mocked(catalogApi.products.get).mockResolvedValue({ ...productFixture, min_stock: 20 });
        renderApp({ route: "/products/7", user: users.manager });

        const value = await screen.findByTitle("Below minimum");
        expect(value).toHaveTextContent("12");
        expect(value).toHaveClass("text-destructive");
    });
    it("shows the movement history", async () => {
        renderApp({ route: "/products/7", user: users.storekeeper });

        const card = (await screen.findByText("Stock movements")).closest("[data-slot=card]");
        const link = await within(card).findByRole("link", { name: "ПР-000015" });
        expect(link).toHaveAttribute("href", "/documents/15");
        expect(link.closest("tr")).toHaveTextContent("Receipt");
        expect(link.closest("tr")).toHaveTextContent("+3");
        expect(documentsApi.movements.list).toHaveBeenCalledWith({ product: 7, page_size: 20 });
    });
});
