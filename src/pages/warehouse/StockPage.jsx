import { Link } from "react-router";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { warehouseApi } from "@/api";
import DataTable from "@/components/data-table/DataTable";
import DataTableSearch from "@/components/data-table/DataTableSearch";
import { viewColumn } from "@/components/data-table/viewColumn";
import { useListParams } from "@/hooks/useListParams";
import BatchLabel from "@/components/BatchLabel";
import { formatNumber } from "@/lib/format";
import CellCode from "./CellCode";
import WarehouseFilter from "./WarehouseFilter";

const number = ({ getValue }) => formatNumber(getValue());

const columns = [
    {
        accessorKey: "product_sku",
        meta: { labelKey: "products.columns.sku", ordering: "product__sku" },
    },
    {
        accessorKey: "product_name",
        cell: ({ row, getValue }) => (
            <Link to={`/products/${row.original.product}`} className="font-medium hover:underline">
                {getValue()}
            </Link>
        ),
        meta: { labelKey: "products.columns.name", ordering: "product__name" },
    },
    {
        accessorKey: "manufacturer_name",
        meta: { labelKey: "products.columns.manufacturer" },
    },
    {
        accessorKey: "warehouse_name",
        meta: { labelKey: "warehouse.fields.warehouse" },
    },
    {
        accessorKey: "cell_code",
        cell: ({ getValue }) => <CellCode code={getValue()} />,
        meta: { labelKey: "warehouse.fields.cell", ordering: "cell__code" },
    },
    {
        accessorKey: "batch",
        cell: ({ getValue }) => <BatchLabel batch={getValue()} />,
        meta: { labelKey: "batches.batch" },
    },
    {
        accessorKey: "quantity",
        cell: number,
        meta: { labelKey: "warehouse.fields.quantity", ordering: "quantity", align: "right" },
    },
    {
        accessorKey: "reserved",
        cell: number,
        meta: { labelKey: "warehouse.fields.reserved", ordering: "reserved", align: "right" },
    },
    {
        accessorKey: "available",
        cell: ({ getValue }) => <span className="font-medium">{formatNumber(getValue())}</span>,
        meta: {
            labelKey: "warehouse.fields.available",
            ordering: "available_quantity",
            align: "right",
        },
    },
    viewColumn(
        (row) => `/products/${row.product}`,
        (row) => row.product_name,
    ),
];

export default function StockPage() {
    const { t } = useTranslation();
    const params = useListParams({ defaultOrdering: "product__name" });

    const query = useQuery({
        queryKey: ["stock", "list", params.apiParams],
        queryFn: () => warehouseApi.stock.list(params.apiParams),
        placeholderData: keepPreviousData,
    });

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
                <DataTableSearch
                    value={params.search}
                    onChange={params.setSearch}
                    placeholder={t("warehouse.stock.searchPlaceholder")}
                />
                <WarehouseFilter params={params} name="cell__warehouse" />
            </div>
            <DataTable columns={columns} query={query} params={params} />
        </div>
    );
}
