import { useQuery } from "@tanstack/react-query";
import { catalogApi } from "@/api";

export const productKey = (id) => ["products", "detail", String(id)];

export function useProduct(id, { enabled = true } = {}) {
    return useQuery({
        queryKey: productKey(id),
        queryFn: () => catalogApi.products.get(id),
        enabled,
    });
}
