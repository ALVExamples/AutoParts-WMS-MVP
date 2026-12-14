import { render, screen, waitForElementToBeRemoved, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ErrorBoundary from "@/components/ErrorBoundary";
import { renderApp } from "@/test/renderApp";
import { users } from "@/test/users";
import "@/i18n";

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

function Broken() {
    throw new Error("boom");
}

describe("layout", () => {
    it("opens the menu in a drawer on small screens", async () => {
        const user = userEvent.setup();
        renderApp({ route: "/", user: users.admin });

        await user.click(await screen.findByRole("button", { name: "Open menu" }));
        const drawer = screen.getByRole("dialog", { name: "Main menu" });
        await user.click(within(drawer).getByRole("link", { name: "Documents" }));

        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        expect(await screen.findByRole("heading", { name: "Documents" })).toBeInTheDocument();
    });

    it("keeps the menu and shows a loader while a page is loading", async () => {
        renderApp({ route: "/inventory", user: users.admin });

        expect(await screen.findByRole("status")).toHaveTextContent("Loading");
        expect(screen.getByRole("navigation", { name: "Main menu" })).toBeInTheDocument();
        await waitForElementToBeRemoved(() => screen.queryByRole("status"));
    });

    it("shows a friendly message when a page crashes", async () => {
        vi.spyOn(console, "error").mockImplementation(() => {});
        const user = userEvent.setup();
        let crash = true;
        function Page() {
            return crash ? <Broken /> : <p>Recovered</p>;
        }
        render(
            <ErrorBoundary>
                <Page />
            </ErrorBoundary>,
        );

        expect(screen.getByRole("alert")).toHaveTextContent("Something went wrong");
        crash = false;
        await user.click(screen.getByRole("button", { name: "Try again" }));
        expect(screen.getByText("Recovered")).toBeInTheDocument();
        vi.mocked(console.error).mockRestore();
    });
});
