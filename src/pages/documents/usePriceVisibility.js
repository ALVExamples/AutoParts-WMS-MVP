import { usesCostPrice } from "shared";
import { useCan } from "@/auth/useAuth";

export function usePriceVisibility(type) {
    const can = useCan();
    return !usesCostPrice(type) || can("catalog.viewPurchasePrice");
}
