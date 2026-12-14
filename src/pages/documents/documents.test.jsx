import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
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
        partnersApi: mocks.createPartnersApiMock(),
        warehouseApi: mocks.createWarehouseApiMock(),
        documentsApi: mocks.createDocumentsApiMock(),
    };
});

const posted = { ...documentFixture, status: "posted", posted_at: "2026-12-06T09:00:00Z" };

const lastParams = () => documentsApi.documents.list.mock.lastCall[0];

const choose = async (user, scope, label, option) => {
    await user.click(within(scope).getByRole("combobox", { name: label }));
    await user.click(await screen.findByRole("option", { name: option }));
};

const pickProduct = async (user, line) => {
    await user.type(within(line).getByRole("combobox", { name: "Product" }), "pads");
    await user.click(await screen.findByRole("option", { name: /0986494104 Brake pads/ }));
};

describe("documents", () => {
    beforeEach(() => {
        vi.mocked(documentsApi.documents.get).mockResolvedValue(documentFixture);
        vi.mocked(catalogApi.products.list).mockResolvedValue(page([productFixture]));
    });

    it("lists documents and filters them", async () => {
        const user = userEvent.setup();
        renderApp({ route: "/documents", user: users.manager });

        const link = await screen.findByRole("link", { name: "ПР-000015" });
        const row = link.closest("tr");
        expect(row).toHaveTextContent("Receipt");
        expect(row).toHaveTextContent("Autotechnix");
        expect(row).toHaveTextContent("Draft");
        expect(row).toHaveTextContent("Unpaid");

        await choose(user, document.body, "Type", "Transfer");
        await waitFor(() => expect(lastParams().type).toBe("transfer"));
        expect(lastParams().ordering).toBe("-date");
    });

    it("opens a form for the chosen document type", async () => {
        const user = userEvent.setup();
        renderApp({ route: "/documents", user: users.storekeeper });

        await choose(user, document.body, "New document", "Write-off");
        expect(
            await screen.findByRole("heading", { name: "Write-off · New document" }),
        ).toBeInTheDocument();
        expect(screen.queryByRole("combobox", { name: "Supplier" })).not.toBeInTheDocument();
    });

    it("creates a receipt draft", async () => {
        vi.mocked(documentsApi.documents.create).mockResolvedValue(documentFixture);
        const user = userEvent.setup();
        renderApp({ route: "/documents/new/receipt", user: users.manager });

        const form = await screen.findByRole("heading", { name: "Receipt · New document" });
        await choose(user, document.body, "Supplier", "Autotechnix");
        const line = screen.getByRole("group", { name: "Line 1" });
        await pickProduct(user, line);
        expect(within(line).getByRole("combobox", { name: "Product" })).toHaveValue(
            "0986494104 Brake pads",
        );
        expect(within(line).getByLabelText("Price")).toHaveValue("820.00");
        await choose(user, line, "Cell", "A-01-1-03 · Main");
        await user.clear(within(line).getByLabelText("Quantity"));
        await user.type(within(line).getByLabelText("Quantity"), "3");
        await user.type(screen.getByLabelText("Comment"), "Weekly delivery");
        await user.click(screen.getByRole("button", { name: "Save draft" }));

        await waitFor(() =>
            expect(documentsApi.documents.create).toHaveBeenCalledWith({
                type: "receipt",
                date: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
                supplier: 4,
                customer: null,
                comment: "Weekly delivery",
                items: [{ product: 7, cell: 3, target_cell: null, quantity: 3, price: "820.00" }],
            }),
        );
        expect(
            await screen.findByRole("heading", { name: "Receipt ПР-000015" }),
        ).toBeInTheDocument();
        expect(form).not.toBeInTheDocument();
        expect(documentsApi.documents.post).not.toHaveBeenCalled();
    });

    it("validates the form before saving", async () => {
        const user = userEvent.setup();
        renderApp({ route: "/documents/new/receipt", user: users.manager });

        await user.click(await screen.findByRole("button", { name: "Save and post" }));

        expect(await screen.findByText("Select a supplier.")).toBeInTheDocument();
        const line = screen.getByRole("group", { name: "Line 1" });
        expect(within(line).getByRole("combobox", { name: "Product" })).toHaveAccessibleDescription(
            "This field is required.",
        );
        expect(documentsApi.documents.create).not.toHaveBeenCalled();
    });

    it("saves and posts, staying on the draft if posting fails", async () => {
        vi.mocked(documentsApi.documents.create).mockResolvedValue(documentFixture);
        vi.mocked(documentsApi.documents.post).mockRejectedValue(
            Object.assign(new Error("Bad request"), {
                response: { status: 400, data: { detail: "Not enough 0986494104" } },
            }),
        );
        const user = userEvent.setup();
        renderApp({ route: "/documents/new/write_off", user: users.manager });

        const line = await screen.findByRole("group", { name: "Line 1" });
        await pickProduct(user, line);
        await choose(user, line, "Cell", "A-01-1-03 · Main");
        await user.click(screen.getByRole("button", { name: "Save and post" }));

        await waitFor(() => expect(documentsApi.documents.post).toHaveBeenCalledWith(15));
        expect(
            await screen.findByRole("heading", { name: "Receipt ПР-000015" }),
        ).toBeInTheDocument();
    });

    it("needs another target cell for a transfer", async () => {
        const user = userEvent.setup();
        renderApp({ route: "/documents/new/transfer", user: users.storekeeper });

        const line = await screen.findByRole("group", { name: "Line 1" });
        await choose(user, line, "From cell", "A-01-1-03 · Main");
        await choose(user, line, "To cell", "A-01-1-03 · Main");
        await user.click(screen.getByRole("button", { name: "Save draft" }));

        expect(
            await within(line).findByText("The target cell must differ from the source cell."),
        ).toBeInTheDocument();
        expect(within(line).queryByLabelText("Price")).not.toBeInTheDocument();
    });

    it("hides cost prices from a storekeeper but shows sale prices", async () => {
        renderApp({ route: "/documents/new/receipt", user: users.storekeeper });
        const line = await screen.findByRole("group", { name: "Line 1" });
        expect(within(line).queryByLabelText("Price")).not.toBeInTheDocument();
    });

    it("shows the price of an issue to a storekeeper", async () => {
        renderApp({ route: "/documents/new/issue", user: users.storekeeper });
        const line = await screen.findByRole("group", { name: "Line 1" });
        expect(within(line).getByLabelText("Price")).toBeInTheDocument();
    });

    it("adds and removes lines", async () => {
        const user = userEvent.setup();
        renderApp({ route: "/documents/new/issue", user: users.manager });

        await screen.findByRole("group", { name: "Line 1" });
        expect(screen.getByRole("button", { name: "Remove line 1" })).toBeDisabled();
        await user.click(screen.getByRole("button", { name: "Add line" }));
        expect(screen.getByRole("group", { name: "Line 2" })).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Remove line 2" }));
        expect(screen.queryByRole("group", { name: "Line 2" })).not.toBeInTheDocument();
    });

    it("edits a draft", async () => {
        vi.mocked(documentsApi.documents.update).mockResolvedValue(documentFixture);
        const user = userEvent.setup();
        renderApp({ route: "/documents/15/edit", user: users.manager });

        const line = await screen.findByRole("group", { name: "Line 1" });
        expect(within(line).getByRole("combobox", { name: "Product" })).toHaveValue(
            "0986494104 Brake pads",
        );
        await waitFor(() =>
            expect(screen.getByRole("combobox", { name: "Supplier" })).toHaveTextContent(
                "Autotechnix",
            ),
        );
        await user.clear(within(line).getByLabelText("Quantity"));
        await user.type(within(line).getByLabelText("Quantity"), "5");
        await user.click(screen.getByRole("button", { name: "Save draft" }));

        await waitFor(() =>
            expect(documentsApi.documents.update).toHaveBeenCalledWith(
                15,
                expect.objectContaining({
                    items: [
                        { product: 7, cell: 3, target_cell: null, quantity: 5, price: "820.00" },
                    ],
                }),
            ),
        );
    });

    it("posts a draft after confirmation", async () => {
        vi.mocked(documentsApi.documents.post).mockResolvedValue(posted);
        const user = userEvent.setup();
        renderApp({ route: "/documents/15", user: users.storekeeper });

        await user.click(await screen.findByRole("button", { name: "Post" }));
        const dialog = screen.getByRole("alertdialog", { name: "Post the document?" });
        await user.click(within(dialog).getByRole("button", { name: "Post" }));

        await waitFor(() => expect(documentsApi.documents.post).toHaveBeenCalledWith(15));
        expect(
            await screen.findByText("Posted", { selector: "[data-slot=badge]" }),
        ).toBeInTheDocument();
        expect(screen.queryByRole("link", { name: "Edit" })).not.toBeInTheDocument();
        expect(screen.queryByRole("cell", { name: "820.00" })).not.toBeInTheDocument();
    });

    it("deletes a draft", async () => {
        vi.mocked(documentsApi.documents.remove).mockResolvedValue({});
        const user = userEvent.setup();
        renderApp({ route: "/documents/15", user: users.manager });

        await user.click(await screen.findByRole("button", { name: "Delete" }));
        await user.click(
            within(screen.getByRole("alertdialog")).getByRole("button", { name: "Delete" }),
        );

        await waitFor(() => expect(documentsApi.documents.remove).toHaveBeenCalledWith(15));
        expect(await screen.findByRole("heading", { name: "Documents" })).toBeInTheDocument();
    });

    it("lets a manager change the payment status", async () => {
        vi.mocked(documentsApi.documents.get).mockResolvedValue(posted);
        vi.mocked(documentsApi.documents.setPayment).mockResolvedValue({
            ...posted,
            payment_status: "paid",
        });
        const user = userEvent.setup();
        renderApp({ route: "/documents/15", user: users.manager });

        await screen.findByRole("combobox", { name: "Payment" });
        await choose(user, document.body, "Payment", "Paid");
        await waitFor(() =>
            expect(documentsApi.documents.setPayment).toHaveBeenCalledWith(15, "paid"),
        );
        expect(screen.queryByRole("button", { name: "Post" })).not.toBeInTheDocument();
        expect(screen.getByText("Weekly delivery")).toBeInTheDocument();
    });

    it("shows a storekeeper the payment status without editing", async () => {
        vi.mocked(documentsApi.documents.get).mockResolvedValue(posted);
        renderApp({ route: "/documents/15", user: users.storekeeper });

        expect(await screen.findByText("Unpaid")).toBeInTheDocument();
        expect(screen.queryByRole("combobox", { name: "Payment" })).not.toBeInTheDocument();
    });

    it("prints a document", async () => {
        const print = vi.spyOn(window, "print").mockImplementation(() => {});
        const user = userEvent.setup();
        renderApp({ route: "/documents/15/print", user: users.manager });

        expect(
            await screen.findByRole("heading", { name: "Receipt ПР-000015" }),
        ).toBeInTheDocument();
        expect(screen.getByText("Handed over")).toBeInTheDocument();
        expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Print" }));
        expect(print).toHaveBeenCalledOnce();
    });
});
