import { Link } from "react-router";
import { viewColumn } from "@/components/data-table/viewColumn";
import { formatDate, formatNumber } from "@/lib/format";
import InventoryStatusBadge from "./InventoryStatusBadge";
import ZoneLabel from "./ZoneLabel";

export const inventoryColumns = [
    {
        accessorKey: "number",
        cell: ({ row, getValue }) => (
            <Link to={`/inventory/${row.original.id}`} className="font-medium hover:underline">
                {getValue()}
            </Link>
        ),
        meta: { labelKey: "inventory.fields.number", ordering: "number" },
    },
    {
        accessorKey: "created_at",
        cell: ({ getValue }) => formatDate(getValue()),
        meta: { labelKey: "inventory.fields.createdAt", ordering: "created_at" },
    },
    {
        accessorKey: "warehouse_name",
        meta: { labelKey: "warehouse.fields.warehouse" },
    },
    {
        accessorKey: "zone",
        cell: ({ getValue }) => <ZoneLabel zone={getValue()} />,
        meta: { labelKey: "inventory.fields.area" },
    },
    {
        accessorKey: "status",
        cell: ({ getValue }) => <InventoryStatusBadge status={getValue()} />,
        meta: { labelKey: "inventory.fields.status" },
    },
    {
        id: "progress",
        accessorFn: (row) =>
            `${formatNumber(row.counted_count)} / ${formatNumber(row.lines_count)}`,
        meta: { labelKey: "inventory.fields.counted", align: "right" },
    },
    {
        accessorKey: "created_by_name",
        meta: { labelKey: "inventory.fields.createdBy" },
    },
    viewColumn(
        (row) => `/inventory/${row.id}`,
        (row) => row.number,
    ),
];
