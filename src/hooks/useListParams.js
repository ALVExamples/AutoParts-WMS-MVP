import { useSearchParams } from "react-router";
import { useCallback, useMemo } from "react";

export const PAGE_SIZES = [10, 20, 50, 100];

const RESERVED = ["page", "page_size", "search", "ordering"];

const toPositiveInt = (value, fallback) => {
    const number = Number.parseInt(value, 10);
    return Number.isInteger(number) && number > 0 ? number : fallback;
};

export function useListParams({ defaultPageSize = 20, defaultOrdering = "" } = {}) {
    const [searchParams, setSearchParams] = useSearchParams();

    const update = useCallback(
        (changes, { resetPage = true } = {}) => {
            setSearchParams(
                (current) => {
                    const next = new URLSearchParams(current);
                    for (const [key, value] of Object.entries(changes)) {
                        if (value === "" || value === null || value === undefined) {
                            next.delete(key);
                        } else {
                            next.set(key, String(value));
                        }
                    }
                    if (resetPage) next.delete("page");
                    return next;
                },
                { replace: true },
            );
        },
        [setSearchParams],
    );

    return useMemo(() => {
        const page = toPositiveInt(searchParams.get("page"), 1);
        const pageSize = toPositiveInt(searchParams.get("page_size"), defaultPageSize);
        const search = searchParams.get("search") ?? "";
        const ordering = searchParams.get("ordering") ?? defaultOrdering;
        const filters = Object.fromEntries(
            [...searchParams].filter(([key]) => !RESERVED.includes(key)),
        );

        return {
            page,
            pageSize,
            search,
            ordering,
            filters,
            apiParams: {
                page,
                page_size: pageSize,
                ...(search && { search }),
                ...(ordering && { ordering }),
                ...filters,
            },
            setPage: (value) => update({ page: value > 1 ? value : "" }, { resetPage: false }),
            setPageSize: (value) => update({ page_size: value }),
            setSearch: (value) => update({ search: value.trim() }),
            setOrdering: (value) => update({ ordering: value }),
            setFilter: (key, value) => update({ [key]: value }),
        };
    }, [searchParams, defaultPageSize, defaultOrdering, update]);
}
