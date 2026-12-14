import { useQuery } from "@tanstack/react-query";
import { catalogApi } from "@/api";

const ALL = { page_size: 1000, ordering: "name" };
const NO_OPTIONS = [];
const OPTIONS_STALE_TIME = 5 * 60_000;

const toOptions = (data) =>
    data.results.map((item) => ({ value: String(item.id), label: item.name }));

function useOptions(key, resource) {
    const query = useQuery({
        queryKey: [key, "options"],
        queryFn: () => resource.list(ALL),
        select: toOptions,
        staleTime: OPTIONS_STALE_TIME,
    });
    return query.data ?? NO_OPTIONS;
}

export function useCatalogOptions() {
    return {
        manufacturers: useOptions("manufacturers", catalogApi.manufacturers),
        categories: useOptions("categories", catalogApi.categories),
        units: useOptions("units", catalogApi.units),
    };
}
