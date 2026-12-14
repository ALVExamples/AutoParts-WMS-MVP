import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { authApi } from "@/api";
import { users } from "@/test/users";
import AuthProvider from "./AuthProvider";
import { useAuth } from "./useAuth";

vi.mock("@/api", async (importOriginal) => {
    const original = await importOriginal();
    return {
        ...original,
        authApi: { login: vi.fn(), refresh: vi.fn(), currentUser: vi.fn() },
    };
});

function Probe() {
    const { user, isLoading, login, logout } = useAuth();
    if (isLoading) return <p>loading</p>;
    return (
        <>
            <p>{user?.username ?? "anonymous"}</p>
            <button onClick={() => login("manager1", "secret")}>login</button>
            <button onClick={logout}>logout</button>
        </>
    );
}

function renderProvider() {
    const queryClient = new QueryClient();
    render(
        <QueryClientProvider client={queryClient}>
            <AuthProvider>
                <Probe />
            </AuthProvider>
        </QueryClientProvider>,
    );
    return queryClient;
}

describe("AuthProvider", () => {
    beforeEach(() => {
        vi.mocked(authApi.currentUser).mockResolvedValue(users.manager);
        vi.mocked(authApi.login).mockResolvedValue({ access: "a1", refresh: "r1" });
    });

    it("does not call the API when there are no tokens", async () => {
        renderProvider();
        expect(await screen.findByText("anonymous")).toBeInTheDocument();
        expect(authApi.currentUser).not.toHaveBeenCalled();
    });

    it("loads the current user when tokens exist", async () => {
        localStorage.setItem("access", "a0");
        renderProvider();
        expect(await screen.findByText("manager1")).toBeInTheDocument();
    });

    it("treats a failed check as signed out", async () => {
        localStorage.setItem("access", "a0");
        vi.mocked(authApi.currentUser).mockRejectedValue(new Error("Network Error"));
        renderProvider();
        expect(await screen.findByText("anonymous")).toBeInTheDocument();
    });

    it("stores tokens and the user after login", async () => {
        renderProvider();

        await userEvent.setup().click(await screen.findByRole("button", { name: "login" }));

        expect(await screen.findByText("manager1")).toBeInTheDocument();
        expect(authApi.login).toHaveBeenCalledWith("manager1", "secret");
        expect(localStorage.getItem("access")).toBe("a1");
        expect(localStorage.getItem("refresh")).toBe("r1");
    });

    it("clears tokens and cached data on logout", async () => {
        localStorage.setItem("access", "a0");
        localStorage.setItem("refresh", "r0");
        const queryClient = renderProvider();
        await screen.findByText("manager1");
        queryClient.setQueryData(["products"], [{ id: 1 }]);

        await userEvent.setup().click(screen.getByRole("button", { name: "logout" }));

        expect(await screen.findByText("anonymous")).toBeInTheDocument();
        expect(localStorage.getItem("access")).toBeNull();
        expect(localStorage.getItem("refresh")).toBeNull();
        expect(queryClient.getQueryData(["products"])).toBeUndefined();
    });
});
