import { act, renderHook } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { useListParams } from "./useListParams";

const renderListParams = (url = "/products", options) =>
    renderHook(() => useListParams(options), {
        wrapper: ({ children }) => <MemoryRouter initialEntries={[url]}>{children}</MemoryRouter>,
    });

describe("useListParams", () => {
    it("uses defaults when the URL is empty", () => {
        const { result } = renderListParams("/products", { defaultOrdering: "name" });
        expect(result.current.apiParams).toEqual({ page: 1, page_size: 20, ordering: "name" });
    });

    it("reads page, search, ordering and filters from the URL", () => {
        const { result } = renderListParams(
            "/products?page=3&page_size=50&search=bosch&ordering=-sku&is_active=true",
        );
        expect(result.current.apiParams).toEqual({
            page: 3,
            page_size: 50,
            search: "bosch",
            ordering: "-sku",
            is_active: "true",
        });
        expect(result.current.filters).toEqual({ is_active: "true" });
    });

    it("falls back to defaults for invalid numbers", () => {
        const { result } = renderListParams("/products?page=abc&page_size=-5");
        expect(result.current.page).toBe(1);
        expect(result.current.pageSize).toBe(20);
    });

    it("returns to the first page when the search changes", () => {
        const { result } = renderListParams("/products?page=4");
        act(() => result.current.setSearch(" filter "));
        expect(result.current.page).toBe(1);
        expect(result.current.search).toBe("filter");
    });

    it("keeps other parameters when the page changes", () => {
        const { result } = renderListParams("/products?search=oil");
        act(() => result.current.setPage(2));
        expect(result.current.apiParams).toEqual({ page: 2, page_size: 20, search: "oil" });
    });

    it("removes a filter set to an empty value", () => {
        const { result } = renderListParams("/products?is_active=false&page=2");
        act(() => result.current.setFilter("is_active", ""));
        expect(result.current.filters).toEqual({});
        expect(result.current.page).toBe(1);
    });
});
