import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { renderApp } from "@/test/renderApp";
import { users } from "@/test/users";

const EN = { username: "Username", password: "Password", submit: "Sign in" };
const UK = { username: "Логін", password: "Пароль", submit: "Увійти" };

const fillAndSubmit = async (username, password, labels = EN) => {
    const user = userEvent.setup();
    await user.type(screen.getByLabelText(labels.username), username);
    await user.type(screen.getByLabelText(labels.password), password);
    await user.click(screen.getByRole("button", { name: labels.submit }));
};

const apiError = (status) => Object.assign(new Error("Request failed"), { response: { status } });

describe("LoginPage", () => {
    it("passes the trimmed username and the password to login", async () => {
        const login = vi.fn().mockResolvedValue(users.manager);
        renderApp({ route: "/login", login });

        await fillAndSubmit("  manager1 ", "secret");

        expect(login).toHaveBeenCalledWith("manager1", "secret");
    });

    it("returns to the page the user tried to open", async () => {
        const login = vi.fn().mockResolvedValue(users.manager);
        renderApp({ route: "/documents", login });

        await fillAndSubmit("manager1", "secret");

        expect(await screen.findByRole("link", { name: "Documents" })).toHaveAttribute(
            "aria-current",
            "page",
        );
    });

    it("shows a translated message for wrong credentials", async () => {
        const login = vi.fn().mockRejectedValue(apiError(401));
        renderApp({ route: "/login", login });

        await fillAndSubmit("manager1", "wrong");

        expect(await screen.findByRole("alert")).toHaveTextContent("Invalid username or password.");
    });

    it("shows a network error when the backend is down", async () => {
        const login = vi.fn().mockRejectedValue(new Error("Network Error"));
        renderApp({ route: "/login", login });

        await fillAndSubmit("manager1", "secret");

        expect(await screen.findByRole("alert")).toHaveTextContent("No connection to the server");
    });

    it("disables the button while signing in", async () => {
        const login = vi.fn(() => new Promise(() => {}));
        renderApp({ route: "/login", login });

        await fillAndSubmit("manager1", "secret");

        expect(screen.getByRole("button", { name: "Signing in…" })).toBeDisabled();
    });

    it("does not send an empty form and marks the fields", async () => {
        const login = vi.fn();
        renderApp({ route: "/login", login });

        await userEvent.setup().click(screen.getByRole("button", { name: "Sign in" }));

        expect(await screen.findAllByText("This field is required.")).toHaveLength(2);
        expect(screen.getByLabelText("Username")).toHaveAttribute("aria-invalid", "true");
        expect(login).not.toHaveBeenCalled();
    });

    it("does not accept a username made of spaces", async () => {
        const login = vi.fn();
        renderApp({ route: "/login", login });

        await fillAndSubmit("   ", "secret");

        expect(await screen.findByText("This field is required.")).toBeInTheDocument();
        expect(login).not.toHaveBeenCalled();
    });

    it("works in Ukrainian", async () => {
        const login = vi.fn().mockRejectedValue(apiError(401));
        renderApp({ route: "/login", login });

        await userEvent.setup().click(screen.getByRole("button", { name: "Uk" }));
        await fillAndSubmit("manager1", "wrong", UK);

        expect(await screen.findByRole("alert")).toHaveTextContent("Невірний логін або пароль.");
    });
});
