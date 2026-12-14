import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { catalogApi } from "@/api";
import { page } from "@/test/catalog";
import { renderApp } from "@/test/renderApp";
import { users } from "@/test/users";

vi.mock("@/api", async (importOriginal) => {
    const original = await importOriginal();
    const mocks = await import("@/test/catalog");
    return {
        ...original,
        catalogApi: mocks.createCatalogApiMock(),
    };
});

const product = (id, overrides = {}) => ({
    id,
    sku: `SKU-${id}`,
    name: `Product ${id}`,
    manufacturer_name: "Bosch",
    category_name: "Filters",
    purchase_price: "100.00",
    sale_price: "150.00",
    is_active: true,
    total_stock: 5,
    min_stock: 2,
    ...overrides,
});

const lastParams = () => catalogApi.products.list.mock.lastCall[0];

const headers = () =>
    within(screen.getAllByRole("rowgroup")[0])
        .getAllByRole("columnheader")
        .map((cell) => cell.textContent);

const bodyRows = () => within(screen.getAllByRole("rowgroup")[1]).getAllByRole("row");

describe("ProductsPage table", () => {
    beforeEach(() => {
        vi.mocked(catalogApi.products.list).mockResolvedValue(page([product(1), product(2)], 45));
    });

    it("requests the first page sorted by name and shows the rows", async () => {
        renderApp({ route: "/products", user: users.manager });

        expect(await screen.findByText("SKU-1")).toBeInTheDocument();
        expect(lastParams()).toEqual({ page: 1, page_size: 20, ordering: "name" });
        expect(bodyRows()).toHaveLength(2);
        expect(screen.getByText("1–20 of 45")).toBeInTheDocument();
        expect(screen.getByText("Page 1 of 3")).toBeInTheDocument();
    });

    it("shows the purchase price to a manager", async () => {
        renderApp({ route: "/products", user: users.manager });
        await screen.findByText("SKU-1");
        expect(headers()).toContain("Purchase price");
    });

    it("hides the purchase price from a storekeeper", async () => {
        renderApp({ route: "/products", user: users.storekeeper });
        await screen.findByText("SKU-1");
        expect(headers()).not.toContain("Purchase price");
    });

    it("sorts on the server when a header is clicked", async () => {
        const user = userEvent.setup();
        renderApp({ route: "/products", user: users.manager });
        await screen.findByText("SKU-1");

        await user.click(screen.getByRole("button", { name: "Sale price" }));
        await waitFor(() => expect(lastParams().ordering).toBe("sale_price"));
        expect(screen.getByRole("columnheader", { name: "Sale price" })).toHaveAttribute(
            "aria-sort",
            "ascending",
        );

        await user.click(screen.getByRole("button", { name: "Sale price" }));
        await waitFor(() => expect(lastParams().ordering).toBe("-sale_price"));

        await user.click(screen.getByRole("button", { name: "Sale price" }));
        await waitFor(() => expect(lastParams().ordering).toBe("name"));
    });

    it("does not make the purchase price sortable", async () => {
        renderApp({ route: "/products", user: users.manager });
        await screen.findByText("SKU-1");
        expect(screen.queryByRole("button", { name: "Purchase price" })).not.toBeInTheDocument();
    });

    it("moves between pages", async () => {
        const user = userEvent.setup();
        renderApp({ route: "/products", user: users.manager });
        await screen.findByText("SKU-1");

        expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();
        await user.click(screen.getByRole("button", { name: "Next page" }));
        await waitFor(() => expect(lastParams().page).toBe(2));

        await user.click(screen.getByRole("button", { name: "Last page" }));
        await waitFor(() => expect(lastParams().page).toBe(3));
        expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
    });

    it("changes the page size and returns to the first page", async () => {
        const user = userEvent.setup();
        renderApp({ route: "/products?page=2", user: users.manager });
        await screen.findByText("SKU-1");

        await user.click(screen.getByRole("combobox", { name: "Rows per page" }));
        await user.click(screen.getByRole("option", { name: "50" }));

        await waitFor(() => expect(lastParams()).toMatchObject({ page: 1, page_size: 50 }));
    });

    it("searches after the user stops typing", async () => {
        const user = userEvent.setup();
        renderApp({ route: "/products?page=2", user: users.manager });
        await screen.findByText("SKU-1");
        const callsBefore = catalogApi.products.list.mock.calls.length;

        await user.type(screen.getByRole("searchbox", { name: /Search by SKU/ }), "bosch");

        await waitFor(() => expect(lastParams()).toMatchObject({ page: 1, search: "bosch" }));
        expect(catalogApi.products.list.mock.calls.length - callsBefore).toBe(1);
    });

    it("filters by status", async () => {
        const user = userEvent.setup();
        renderApp({ route: "/products", user: users.manager });
        await screen.findByText("SKU-1");

        await user.click(screen.getByRole("combobox", { name: "Status" }));
        await user.click(screen.getByRole("option", { name: "Inactive" }));

        await waitFor(() => expect(lastParams().is_active).toBe("false"));
    });

    it("shows an empty state", async () => {
        vi.mocked(catalogApi.products.list).mockResolvedValue(page([]));
        renderApp({ route: "/products", user: users.manager });
        expect(await screen.findByText("No results.")).toBeInTheDocument();
    });

    it("shows an error and retries", async () => {
        vi.mocked(catalogApi.products.list).mockRejectedValueOnce(new Error("Network Error"));
        const user = userEvent.setup();
        renderApp({ route: "/products", user: users.manager });

        expect(await screen.findByRole("alert")).toHaveTextContent("No connection to the server");
        await user.click(screen.getByRole("button", { name: "Try again" }));

        expect(await screen.findByText("SKU-1")).toBeInTheDocument();
    });

    it("goes back to the first page when the page does not exist", async () => {
        vi.mocked(catalogApi.products.list).mockImplementation(async (params) => {
            if (params.page > 1) {
                throw Object.assign(new Error("Not found"), { response: { status: 404 } });
            }
            return page([product(1)]);
        });
        renderApp({ route: "/products?page=9", user: users.manager });

        expect(await screen.findByText("SKU-1")).toBeInTheDocument();
        expect(lastParams().page).toBe(1);
    });

    it("translates headers and formats prices in Ukrainian", async () => {
        const user = userEvent.setup();
        renderApp({ route: "/products", user: users.manager });
        await screen.findByText("SKU-1");

        await user.click(screen.getByRole("button", { name: "Uk" }));

        expect(screen.getByRole("button", { name: "Артикул" })).toBeInTheDocument();
        expect(screen.getAllByText(/150,00/)[0]).toBeInTheDocument();
        expect(screen.getByText("Сторінка 1 з 3")).toBeInTheDocument();
    });

    it("filters by manufacturer and category", async () => {
        const user = userEvent.setup();
        renderApp({ route: "/products", user: users.manager });
        await screen.findByText("SKU-1");

        await user.click(screen.getByRole("combobox", { name: "Manufacturer" }));
        await user.click(await screen.findByRole("option", { name: "Mann" }));
        await waitFor(() => expect(lastParams().manufacturer).toBe("2"));

        await user.click(screen.getByRole("combobox", { name: "Category" }));
        await user.click(await screen.findByRole("option", { name: "Brakes" }));
        await waitFor(() =>
            expect(lastParams()).toMatchObject({ manufacturer: "2", category: "2" }),
        );
    });

    it("links products to their cards", async () => {
        renderApp({ route: "/products", user: users.manager });
        expect(await screen.findByRole("link", { name: "Product 1" })).toHaveAttribute(
            "href",
            "/products/1",
        );
    });

    it("lets only editors add products", async () => {
        renderApp({ route: "/products", user: users.manager });
        expect(await screen.findByRole("link", { name: "Add product" })).toHaveAttribute(
            "href",
            "/products/new",
        );
    });

    it("hides the add button from a storekeeper", async () => {
        renderApp({ route: "/products", user: users.storekeeper });
        await screen.findByText("SKU-1");
        expect(screen.queryByRole("link", { name: "Add product" })).not.toBeInTheDocument();
    });
    it("shows stock and filters products below the minimum", async () => {
        vi.mocked(catalogApi.products.list).mockResolvedValue(
            page([product(1), product(2, { total_stock: 1, min_stock: 3 })]),
        );
        const user = userEvent.setup();
        renderApp({ route: "/products", user: users.manager });

        expect(await screen.findByTitle("Below minimum")).toHaveTextContent("1");
        expect(screen.getAllByTitle("Below minimum")).toHaveLength(1);

        await user.click(screen.getByRole("combobox", { name: "In stock" }));
        await user.click(await screen.findByRole("option", { name: "Below minimum" }));
        await waitFor(() => expect(lastParams().low_stock).toBe("true"));
    });
});
