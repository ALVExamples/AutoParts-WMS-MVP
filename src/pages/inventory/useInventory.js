import { useQuery } from "@tanstack/react-query";
import { inventoryApi } from "@/api";

export const inventoryKey = (id) => ["inventory", "detail", String(id)];

export function useInventory(id) {
    return useQuery({ queryKey: inventoryKey(id), queryFn: () => inventoryApi.inventory.get(id) });
}
