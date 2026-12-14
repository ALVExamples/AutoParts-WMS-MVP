import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { renderApp } from "@/test/renderApp";
import { users } from "@/test/users";

const menuLabels = () =>
    within(screen.getByRole("navigation"))
        .getAllByRole("link")
        .map((link) => link.textContent);

describe("protected routes", () => {
    it("redirects an anonymous user to the login page", () => {
        renderApp({ route: "/documents" });
        expect(screen.getByLabelText("Username")).toBeInTheDocument();
        expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    });

    it("shows loading instead of redirecting while the user is unknown", () => {
        renderApp({ route: "/documents", isLoading: true });
        expect(screen.getByText("Loading…")).toBeInTheDocument();
        expect(screen.queryByLabelText("Username")).not.toBeInTheDocument();
    });

    it("shows access denied inside the layout without permission", () => {
        renderApp({ route: "/products/new", user: users.storekeeper });
        expect(screen.getByRole("heading", { name: "Access denied" })).toBeInTheDocument();
        expect(screen.getByRole("navigation")).toBeInTheDocument();
    });

    it("opens a page when the role has permission", () => {
        renderApp({ route: "/documents", user: users.manager });
        expect(screen.queryByText("Access denied")).not.toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Documents" })).toHaveAttribute(
            "aria-current",
            "page",
        );
    });

    it("keeps the 404 page public", () => {
        renderApp({ route: "/no-such-page" });
        expect(screen.getByText("404")).toBeInTheDocument();
    });

    it("sends a signed-in user away from the login page", async () => {
        renderApp({ route: "/login", user: users.manager });
        expect(await screen.findByRole("heading", { name: "Dashboard" })).toBeInTheDocument();
    });
});

describe("menu by role", () => {
    it.each([
        [
            "storekeeper",
            ["Dashboard", "Products", "References", "Warehouse", "Documents", "Stocktaking"],
        ],
        [
            "manager",
            ["Dashboard", "Products", "References", "Warehouse", "Documents", "Stocktaking"],
        ],
        ["admin", ["Dashboard", "Products", "References", "Warehouse", "Documents", "Stocktaking"]],
    ])("%s sees only allowed items", (role, expected) => {
        renderApp({ user: users[role] });
        expect(menuLabels()).toEqual(expected);
    });

    it("shows the full name and translated role in the header", async () => {
        renderApp({ user: users.storekeeper });
        const header = screen.getByRole("banner");
        expect(within(header).getByText("Ivan Petrenko")).toBeInTheDocument();
        expect(within(header).getByText(/Storekeeper/)).toBeInTheDocument();

        await userEvent.setup().click(screen.getByRole("button", { name: "Uk" }));
        expect(within(header).getByText(/Комірник/)).toBeInTheDocument();
    });

    it("signs out and goes to the login page", async () => {
        const { logout } = renderApp({ route: "/documents", user: users.manager });

        await userEvent.setup().click(screen.getByRole("button", { name: "Sign out" }));

        expect(logout).toHaveBeenCalledOnce();
        expect(await screen.findByRole("button", { name: "Sign in" })).toBeInTheDocument();
        expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    });
});
