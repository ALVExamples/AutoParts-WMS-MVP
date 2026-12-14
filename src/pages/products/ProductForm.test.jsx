import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { catalogApi } from "@/api";
import { productFixture } from "@/test/catalog";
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

const choose = async (user, label, option) => {
    await user.click(await screen.findByRole("combobox", { name: label }));
    await user.click(await screen.findByRole("option", { name: option }));
};

const fillNewProduct = async (user) => {
    await user.type(await screen.findByLabelText("SKU"), "W 712/95");
    await user.type(screen.getByLabelText("Name"), "Oil filter");
    await choose(user, "Manufacturer", "Mann");
    await choose(user, "Category", "Filters");
    await choose(user, "Unit", "pcs");
    await user.type(screen.getByLabelText("Purchase price"), "160");
    await user.type(screen.getByLabelText("Sale price"), "245.50");
    await user.clear(screen.getByLabelText("Minimum stock"));
    await user.type(screen.getByLabelText("Minimum stock"), "3");
};

const apiError = (data) =>
    Object.assign(new Error("Request failed"), { response: { status: 400, data } });

describe("product form", () => {
    beforeEach(() => {
        vi.mocked(catalogApi.products.get).mockResolvedValue(productFixture);
    });

    it("creates a product and opens its card", async () => {
        vi.mocked(catalogApi.products.create).mockResolvedValue({ ...productFixture, id: 42 });
        const user = userEvent.setup();
        renderApp({ route: "/products/new", user: users.manager });

        await fillNewProduct(user);
        await user.click(screen.getByRole("button", { name: "Save" }));

        await waitFor(() =>
            expect(catalogApi.products.create).toHaveBeenCalledWith({
                sku: "W 712/95",
                name: "Oil filter",
                manufacturer: "2",
                category: "1",
                unit: "1",
                purchase_price: "160",
                sale_price: "245.50",
                min_stock: 3,
                tracking: "none",
                shelf_life_days: null,
                barcode: "",
                description: "",
                is_active: true,
                characteristics: {},
            }),
        );
        expect(await screen.findByRole("heading", { name: "Brake pads" })).toBeInTheDocument();
        expect(catalogApi.products.get).toHaveBeenCalledWith("42");
    });

    it("validates before sending", async () => {
        const user = userEvent.setup();
        renderApp({ route: "/products/new", user: users.manager });
        await screen.findByLabelText("SKU");

        await user.click(screen.getByRole("button", { name: "Save" }));

        expect(await screen.findAllByText("This field is required.")).toHaveLength(5);
        expect(screen.getByLabelText("Purchase price")).toHaveAccessibleDescription(
            "Enter an amount, for example 120.50.",
        );
        expect(catalogApi.products.create).not.toHaveBeenCalled();
    });

    it("does not accept a sale price below the purchase price", async () => {
        const user = userEvent.setup();
        renderApp({ route: "/products/new", user: users.manager });

        await fillNewProduct(user);
        await user.clear(screen.getByLabelText("Sale price"));
        await user.type(screen.getByLabelText("Sale price"), "100");
        await user.click(screen.getByRole("button", { name: "Save" }));

        expect(await screen.findByLabelText("Sale price")).toHaveAccessibleDescription(
            "Sale price cannot be lower than purchase price.",
        );
        expect(catalogApi.products.create).not.toHaveBeenCalled();
    });

    it("shows server errors", async () => {
        vi.mocked(catalogApi.products.create).mockRejectedValue(
            apiError({
                barcode: ["Ensure this field has no more than 64 characters."],
                non_field_errors: ["The fields sku, manufacturer must make a unique set."],
            }),
        );
        const user = userEvent.setup();
        renderApp({ route: "/products/new", user: users.manager });

        await fillNewProduct(user);
        await user.click(screen.getByRole("button", { name: "Save" }));

        expect(await screen.findByRole("alert")).toHaveTextContent("must make a unique set");
        expect(screen.getByLabelText("Barcode")).toHaveAccessibleDescription(
            "Ensure this field has no more than 64 characters.",
        );
    });

    it("edits an existing product", async () => {
        vi.mocked(catalogApi.products.update).mockResolvedValue(productFixture);
        const user = userEvent.setup();
        renderApp({ route: "/products/7/edit", user: users.manager });

        const name = await screen.findByLabelText("Name");
        expect(name).toHaveValue("Brake pads");
        await waitFor(() =>
            expect(screen.getByRole("combobox", { name: "Manufacturer" })).toHaveTextContent(
                "Bosch",
            ),
        );
        expect(screen.getByRole("checkbox", { name: "Active" })).toBeChecked();

        await user.clear(name);
        await user.type(name, "Brake pads, front");
        await user.click(screen.getByRole("checkbox", { name: "Active" }));
        await user.click(screen.getByRole("button", { name: "Save" }));

        await waitFor(() =>
            expect(catalogApi.products.update).toHaveBeenCalledWith(
                7,
                expect.objectContaining({
                    name: "Brake pads, front",
                    category: "2",
                    is_active: false,
                }),
            ),
        );
    });

    it("is not available to a storekeeper", async () => {
        renderApp({ route: "/products/new", user: users.storekeeper });
        expect(screen.getByRole("heading", { name: "Access denied" })).toBeInTheDocument();
    });
    it("saves characteristics", async () => {
        vi.mocked(catalogApi.products.create).mockResolvedValue({ ...productFixture, id: 42 });
        vi.mocked(catalogApi.products.get).mockResolvedValue(productFixture);
        const user = userEvent.setup();
        renderApp({ route: "/products/new", user: users.manager });

        await fillNewProduct(user);
        await user.click(screen.getByRole("button", { name: "Add characteristic" }));
        await user.click(screen.getByRole("button", { name: "Add characteristic" }));
        const first = screen.getByRole("group", { name: "Characteristic 1" });
        const second = screen.getByRole("group", { name: "Characteristic 2" });
        await user.type(within(first).getByLabelText("Property"), "Thread");
        await user.type(within(first).getByLabelText("Value"), "3/4-16 UNF");
        await user.type(within(second).getByLabelText("Property"), "thread");
        await user.type(within(second).getByLabelText("Value"), "M20");
        await user.click(screen.getByRole("button", { name: "Save" }));

        expect(
            await within(second).findByText("This characteristic is already listed."),
        ).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Remove characteristic 2" }));
        await user.click(screen.getByRole("button", { name: "Save" }));

        await waitFor(() =>
            expect(catalogApi.products.create).toHaveBeenCalledWith(
                expect.objectContaining({ characteristics: { Thread: "3/4-16 UNF" } }),
            ),
        );
    });
});
