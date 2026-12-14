import { useTranslation } from "react-i18next";
import DataTableFilter from "@/components/data-table/DataTableFilter";
import { useWarehouseOptions } from "./useWarehouseOptions";

export default function WarehouseFilter({ params, name = "warehouse" }) {
    const { t } = useTranslation();
    const options = useWarehouseOptions();

    return (
        <DataTableFilter
            label={t("warehouse.fields.warehouse")}
            value={params.filters[name]}
            onChange={(value) => params.setFilter(name, value)}
            options={options}
        />
    );
}
