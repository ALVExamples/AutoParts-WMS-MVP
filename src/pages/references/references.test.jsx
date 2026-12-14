import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { catalogApi, partnersApi } from "@/api";
import { page } from "@/test/catalog";
import { renderApp } from "@/test/renderApp";
import { users } from "@/test/users";

vi.mock("@/api", async (importOriginal) => {
    const original = await importOriginal();
    const { createCatalogApiMock, createPartnersApiMock } = await import("@/test/catalog");
    return {
        ...original,
        catalogApi: createCatalogApiMock(),
        partnersApi: createPartnersApiMock(),
    };
});

const categories = [
    {
        id: 1,
        name: "Brakes",
        parent: null,
        parent_name: null,
        products_count: 5,
        children_count: 1,
    },
    { id: 2, name: "Pads", parent: 1, parent_name: "Brakes", products_count: 3, children_count: 0 },
];

const apiError = (status, data) =>
    Object.assign(new Error("Request failed"), { response: { status, data } });

const lastParams = (resource) => resource.list.mock.calls.at(-1)[0];

describe("references", () => {
    it("opens categories by default and switches sections", async () => {
        vi.mocked(catalogApi.categories.list).mockResolvedValue(page(categories));
        const user = userEvent.setup();
        renderApp({ route: "/references", user: users.manager });

        expect(await screen.findByRole("cell", { name: "Pads" })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Categories" })).toHaveAttribute(
            "aria-current",
            "page",
        );

        await user.click(screen.getByRole("link", { name: "Units" }));
        expect(await screen.findByRole("cell", { name: "pcs" })).toBeInTheDocument();
    });

    it("creates a unit in a dialog", async () => {
        vi.mocked(catalogApi.units.create).mockResolvedValue({ id: 3, name: "kg" });
        const user = userEvent.setup();
        renderApp({ route: "/references/units", user: users.manager });
        await screen.findByRole("cell", { name: "pcs" });

        await user.click(screen.getByRole("button", { name: "Add unit" }));
        const dialog = screen.getByRole("dialog", { name: "New unit" });
        await user.type(within(dialog).getByLabelText("Name"), "kg");
        await user.click(within(dialog).getByRole("button", { name: "Save" }));

        await waitFor(() => expect(catalogApi.units.create).toHaveBeenCalledWith({ name: "kg" }));
        await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
        expect(catalogApi.units.list).toHaveBeenCalledTimes(2);
    });

    it("edits a manufacturer", async () => {
        vi.mocked(catalogApi.manufacturers.list).mockResolvedValue(
            page([{ id: 1, name: "Bosch", country: "DE", products_count: 4 }]),
        );
        vi.mocked(catalogApi.manufacturers.update).mockResolvedValue({});
        const user = userEvent.setup();
        renderApp({ route: "/references/manufacturers", user: users.manager });

        await user.click(await screen.findByRole("button", { name: "Edit Bosch" }));
        const dialog = screen.getByRole("dialog", { name: "Edit manufacturer" });
        const country = within(dialog).getByLabelText("Country");
        expect(country).toHaveValue("DE");
        await user.clear(country);
        await user.type(country, "Germany");
        await user.click(within(dialog).getByRole("button", { name: "Save" }));

        await waitFor(() =>
            expect(catalogApi.manufacturers.update).toHaveBeenCalledWith(1, {
                name: "Bosch",
                country: "Germany",
            }),
        );
    });

    it("filters manufacturers by country", async () => {
        const user = userEvent.setup();
        renderApp({ route: "/references/manufacturers", user: users.manager });
        await screen.findByRole("cell", { name: "Bosch" });

        await user.click(screen.getByRole("combobox", { name: "Country" }));
        await user.click(await screen.findByRole("option", { name: "PL" }));

        await waitFor(() => expect(lastParams(catalogApi.manufacturers).country).toBe("PL"));
    });

    it("does not offer a category as its own parent", async () => {
        vi.mocked(catalogApi.categories.list).mockResolvedValue(page(categories));
        const user = userEvent.setup();
        renderApp({ route: "/references/categories", user: users.manager });

        await user.click(await screen.findByRole("button", { name: "Edit Brakes" }));
        const dialog = screen.getByRole("dialog", { name: "Edit category" });
        await user.click(within(dialog).getByRole("combobox", { name: "Parent category" }));

        const options = screen.getAllByRole("option").map((option) => option.textContent);
        expect(options).toEqual(["No parent", "Pads"]);
    });

    it("shows server errors under the fields", async () => {
        vi.mocked(partnersApi.suppliers.create).mockRejectedValue(
            apiError(400, { edrpou_code: ["Ensure this field has no more than 10 characters."] }),
        );
        const user = userEvent.setup();
        renderApp({ route: "/references/suppliers", user: users.manager });

        await user.click(await screen.findByRole("button", { name: "Add supplier" }));
        const dialog = screen.getByRole("dialog", { name: "New supplier" });
        await user.type(within(dialog).getByLabelText("Name"), "Autotechnix");
        await user.click(within(dialog).getByRole("button", { name: "Save" }));

        expect(await within(dialog).findByLabelText("EDRPOU code")).toHaveAccessibleDescription(
            "Ensure this field has no more than 10 characters.",
        );
    });

    it("validates a customer before sending", async () => {
        const user = userEvent.setup();
        renderApp({ route: "/references/customers", user: users.manager });

        await user.click(await screen.findByRole("button", { name: "Add customer" }));
        const dialog = screen.getByRole("dialog", { name: "New customer" });
        const discount = within(dialog).getByLabelText("Discount, %");
        await user.clear(discount);
        await user.type(discount, "150");
        await user.click(within(dialog).getByRole("button", { name: "Save" }));

        expect(await within(dialog).findByText("This field is required.")).toBeInTheDocument();
        expect(discount).toHaveAccessibleDescription("Enter a percentage from 0 to 100.");
        expect(partnersApi.customers.create).not.toHaveBeenCalled();
    });

    it("shows customer types and filters by them", async () => {
        vi.mocked(partnersApi.customers.list).mockResolvedValue(
            page([
                {
                    id: 1,
                    name: "AutoFix",
                    type: "service",
                    phone: "",
                    email: "",
                    discount_percentage: "5.00",
                },
            ]),
        );
        const user = userEvent.setup();
        renderApp({ route: "/references/customers", user: users.manager });

        const row = (await screen.findByRole("cell", { name: "AutoFix" })).closest("tr");
        expect(row).toHaveTextContent("Car service");
        expect(row).toHaveTextContent("5 %");

        await user.click(screen.getByRole("combobox", { name: "Type" }));
        await user.click(await screen.findByRole("option", { name: "Person" }));
        await waitFor(() => expect(lastParams(partnersApi.customers).type).toBe("person"));
    });

    it("deletes a record after confirmation", async () => {
        vi.mocked(catalogApi.units.remove).mockResolvedValue({});
        const user = userEvent.setup();
        renderApp({ route: "/references/units", user: users.manager });

        await user.click(await screen.findByRole("button", { name: "Delete l" }));
        const dialog = screen.getByRole("alertdialog", { name: "Delete record?" });
        expect(dialog).toHaveTextContent("“l” will be deleted permanently.");
        await user.click(within(dialog).getByRole("button", { name: "Delete" }));

        await waitFor(() => expect(catalogApi.units.remove).toHaveBeenCalledWith(2));
        await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    });

    it("closes the confirmation when the record is in use", async () => {
        vi.mocked(catalogApi.units.remove).mockRejectedValue(
            apiError(409, { detail: "The unit is used by products and cannot be deleted" }),
        );
        const user = userEvent.setup();
        renderApp({ route: "/references/units", user: users.manager });

        await user.click(await screen.findByRole("button", { name: "Delete pcs" }));
        await user.click(
            within(screen.getByRole("alertdialog")).getByRole("button", { name: "Delete" }),
        );

        await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
        expect(screen.getByRole("cell", { name: "pcs" })).toBeInTheDocument();
    });

    it("is read-only for a storekeeper", async () => {
        renderApp({ route: "/references/units", user: users.storekeeper });

        await screen.findByRole("cell", { name: "pcs" });
        expect(screen.queryByRole("button", { name: "Add unit" })).not.toBeInTheDocument();
        expect(screen.queryByRole("columnheader", { name: "Actions" })).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Edit pcs" })).not.toBeInTheDocument();
    });
});
