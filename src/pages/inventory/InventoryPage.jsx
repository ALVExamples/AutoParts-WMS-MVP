import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { INVENTORY_STATUS_LIST, inventoryStatusLabelKey } from "shared";
import { inventoryApi } from "@/api";
import Can from "@/auth/Can";
import DataTable from "@/components/data-table/DataTable";
import DataTableFilter from "@/components/data-table/DataTableFilter";
import { useListParams } from "@/hooks/useListParams";
import WarehouseFilter from "@/pages/warehouse/WarehouseFilter";
import { inventoryColumns } from "./inventoryColumns";
import StartInventoryDialog from "./StartInventoryDialog";

export default function InventoryPage() {
    const { t } = useTranslation();
    const params = useListParams({ defaultOrdering: "-created_at" });

    const query = useQuery({
        queryKey: ["inventory", "list", params.apiParams],
        queryFn: () => inventoryApi.inventory.list(params.apiParams),
        placeholderData: keepPreviousData,
    });

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h1 className="text-2xl font-semibold">{t("menu.inventory")}</h1>
                <Can action="inventory.manage">
                    <StartInventoryDialog />
                </Can>
            </div>
            <div className="flex flex-wrap items-center gap-2">
                <DataTableFilter
                    label={t("inventory.fields.status")}
                    value={params.filters.status}
                    onChange={(value) => params.setFilter("status", value)}
                    options={INVENTORY_STATUS_LIST.map((value) => ({
                        value,
                        label: t(inventoryStatusLabelKey(value)),
                    }))}
                />
                <WarehouseFilter params={params} />
            </div>
            <DataTable columns={inventoryColumns} query={query} params={params} />
        </div>
    );
}
