import { useTranslation } from "react-i18next";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function StockLevel({ product }) {
    const { t } = useTranslation();
    const low = product.total_stock < product.min_stock;

    return (
        <span
            className={cn(low && "font-semibold text-destructive")}
            title={low ? t("warehouse.lowStock") : undefined}
        >
            {formatNumber(product.total_stock)}
        </span>
    );
}
