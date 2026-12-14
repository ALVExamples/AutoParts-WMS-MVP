import { useTranslation } from "react-i18next";
import { warehouseApi } from "@/api";
import DataTableFilter from "@/components/data-table/DataTableFilter";
import CheckboxField from "@/components/form/CheckboxField";
import SelectField from "@/components/form/SelectField";
import TextField from "@/components/form/TextField";
import ReferencePage from "@/components/reference/ReferencePage";
import { formatNumber } from "@/lib/format";
import { cellSchema } from "@/lib/schemas";
import StatusBadge from "@/pages/products/StatusBadge";
import CellCode from "./CellCode";
import GenerateCellsDialog from "./GenerateCellsDialog";
import { useWarehouseOptions } from "./useWarehouseOptions";
import WarehouseFilter from "./WarehouseFilter";

function CellFields() {
    const { t } = useTranslation();
    const warehouses = useWarehouseOptions();

    return (
        <>
            <div className="grid gap-4 sm:grid-cols-2">
                <SelectField
                    name="warehouse"
                    label={t("warehouse.fields.warehouse")}
                    options={warehouses}
                    placeholder={t("common.select")}
                />
                <TextField name="zone" label={t("warehouse.fields.zone")} autoFocus />
                <TextField name="rack" label={t("warehouse.fields.rack")} inputMode="numeric" />
                <TextField name="shelf" label={t("warehouse.fields.shelf")} inputMode="numeric" />
                <TextField
                    name="position"
                    label={t("warehouse.fields.position")}
                    inputMode="numeric"
                />
            </div>
            <CheckboxField name="is_active" label={t("products.status.active")} />
        </>
    );
}

const config = {
    key: "cells",
    labels: "warehouse.cells",
    editPermission: "warehouse.edit",
    defaultOrdering: "",
    itemLabel: (item) => item.code,
    resource: warehouseApi.cells,
    schema: cellSchema,
    toFormValues: (item) => ({
        warehouse: item ? String(item.warehouse) : "",
        zone: item?.zone ?? "",
        rack: String(item?.rack ?? 1),
        shelf: String(item?.shelf ?? 1),
        position: String(item?.position ?? 1),
        is_active: item?.is_active ?? true,
    }),
    Fields: CellFields,
    columns: [
        {
            accessorKey: "code",
            cell: ({ getValue }) => <CellCode code={getValue()} />,
            meta: { labelKey: "warehouse.fields.cell", ordering: "code" },
        },
        {
            accessorKey: "warehouse_name",
            meta: { labelKey: "warehouse.fields.warehouse", ordering: "warehouse__name" },
        },
        {
            accessorKey: "stock_quantity",
            cell: ({ getValue }) => formatNumber(getValue()),
            meta: {
                labelKey: "warehouse.fields.quantity",
                ordering: "stock_quantity",
                align: "right",
            },
        },
        {
            accessorKey: "is_active",
            cell: ({ getValue }) => <StatusBadge active={getValue()} />,
            meta: { labelKey: "products.columns.status" },
        },
    ],
};

function CellFilters({ params }) {
    const { t } = useTranslation();
    return (
        <>
            <WarehouseFilter params={params} />
            <DataTableFilter
                label={t("products.columns.status")}
                value={params.filters.is_active}
                onChange={(value) => params.setFilter("is_active", value)}
                options={[
                    { value: "true", label: t("products.status.active") },
                    { value: "false", label: t("products.status.inactive") },
                ]}
            />
        </>
    );
}

export default function CellsPage() {
    return (
        <ReferencePage
            config={config}
            filters={(params) => <CellFilters params={params} />}
            toolbar={<GenerateCellsDialog />}
        />
    );
}
