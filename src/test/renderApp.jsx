import { render } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router";
import { vi } from "vitest";
import App from "@/App";
import ThemeProvider from "@/theme/ThemeProvider";
import FakeAuthProvider from "./FakeAuthProvider";

export function renderApp({
    route = "/",
    user = null,
    isLoading = false,
    login = vi.fn(),
    logout = vi.fn().mockResolvedValue(undefined),
} = {}) {
    const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });

    const result = render(
        <ThemeProvider>
            <QueryClientProvider client={queryClient}>
                <MemoryRouter initialEntries={[route]}>
                    <FakeAuthProvider
                        initialUser={user}
                        isLoading={isLoading}
                        login={login}
                        logout={logout}
                    >
                        <App />
                    </FakeAuthProvider>
                </MemoryRouter>
            </QueryClientProvider>
        </ThemeProvider>,
    );

    return { ...result, login, logout };
}
