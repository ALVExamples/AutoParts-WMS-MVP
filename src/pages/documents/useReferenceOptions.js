import { useQuery } from "@tanstack/react-query";
import { partnersApi, warehouseApi } from "@/api";

const NO_OPTIONS = [];
const STALE_TIME = 5 * 60_000;

const named = (data) => data.results.map((item) => ({ value: String(item.id), label: item.name }));
const cells = (data) =>
    data.results.map((cell) => ({
        value: String(cell.id),
        label: `${cell.code} · ${cell.warehouse_name}`,
    }));

function useOptions(queryKey, queryFn, select, enabled = true) {
    const query = useQuery({ queryKey, queryFn, select, staleTime: STALE_TIME, enabled });
    return query.data ?? NO_OPTIONS;
}

export function useSupplierOptions(enabled) {
    return useOptions(
        ["suppliers", "options"],
        () => partnersApi.suppliers.list({ page_size: 1000, ordering: "name" }),
        named,
        enabled,
    );
}

export function useCustomerOptions(enabled) {
    return useOptions(
        ["customers", "options"],
        () => partnersApi.customers.list({ page_size: 1000, ordering: "name" }),
        named,
        enabled,
    );
}

export function useCellOptions() {
    return useOptions(
        ["cells", "options"],
        () => warehouseApi.cells.list({ is_active: true, page_size: 1000 }),
        cells,
    );
}
