import { useQuery } from "@tanstack/react-query";
import { warehouseApi } from "@/api";

const NO_OPTIONS = [];

const toOptions = (data) =>
    data.results.map((item) => ({ value: String(item.id), label: item.name }));

export function useWarehouseOptions() {
    const query = useQuery({
        queryKey: ["warehouses", "options"],
        queryFn: () => warehouseApi.warehouses.list({ page_size: 1000, ordering: "name" }),
        select: toOptions,
        staleTime: 5 * 60_000,
    });
    return query.data ?? NO_OPTIONS;
}
