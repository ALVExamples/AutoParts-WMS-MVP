import { useTranslation } from "react-i18next";
import { warehouseApi } from "@/api";
import NotSpecified from "@/components/NotSpecified";
import TextField from "@/components/form/TextField";
import ReferencePage from "@/components/reference/ReferencePage";
import { formatNumber } from "@/lib/format";
import { warehouseSchema } from "@/lib/schemas";

function WarehouseFields() {
    const { t } = useTranslation();
    return (
        <>
            <TextField name="name" label={t("references.fields.name")} autoFocus />
            <TextField name="address" label={t("warehouse.fields.address")} />
        </>
    );
}

const config = {
    key: "warehouses",
    labels: "warehouse.warehouses",
    editPermission: "warehouse.edit",
    resource: warehouseApi.warehouses,
    schema: warehouseSchema,
    toFormValues: (item) => ({ name: item?.name ?? "", address: item?.address ?? "" }),
    Fields: WarehouseFields,
    columns: [
        { accessorKey: "name", meta: { labelKey: "references.fields.name", ordering: "name" } },
        {
            accessorKey: "address",
            cell: ({ getValue }) => getValue() || <NotSpecified />,
            meta: { labelKey: "warehouse.fields.address" },
        },
        {
            accessorKey: "cells_count",
            cell: ({ getValue }) => formatNumber(getValue()),
            meta: { labelKey: "warehouse.cells.title", ordering: "cells_count", align: "right" },
        },
    ],
};

export default function WarehousesPage() {
    return <ReferencePage config={config} />;
}
