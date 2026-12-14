import { Link } from "react-router";
import { viewColumn } from "@/components/data-table/viewColumn";
import { formatPrice } from "@/lib/format";
import StatusBadge from "./StatusBadge";
import StockLevel from "./StockLevel";

export const productColumns = [
    {
        accessorKey: "sku",
        meta: { labelKey: "products.columns.sku", ordering: "sku" },
    },
    {
        accessorKey: "name",
        cell: ({ row, getValue }) => (
            <Link to={`/products/${row.original.id}`} className="font-medium hover:underline">
                {getValue()}
            </Link>
        ),
        meta: { labelKey: "products.columns.name", ordering: "name" },
    },
    {
        accessorKey: "manufacturer_name",
        meta: { labelKey: "products.columns.manufacturer", ordering: "manufacturer__name" },
    },
    {
        accessorKey: "category_name",
        meta: { labelKey: "products.columns.category", ordering: "category__name" },
    },
    {
        accessorKey: "purchase_price",
        cell: ({ getValue }) => formatPrice(getValue()),
        meta: {
            labelKey: "products.columns.purchasePrice",
            align: "right",
            permission: "catalog.viewPurchasePrice",
        },
    },
    {
        accessorKey: "sale_price",
        cell: ({ getValue }) => formatPrice(getValue()),
        meta: { labelKey: "products.columns.salePrice", align: "right", ordering: "sale_price" },
    },
    {
        accessorKey: "total_stock",
        cell: ({ row }) => <StockLevel product={row.original} />,
        meta: { labelKey: "warehouse.fields.inStock", align: "right", ordering: "total_stock" },
    },
    {
        accessorKey: "is_active",
        cell: ({ getValue }) => <StatusBadge active={getValue()} />,
        meta: { labelKey: "products.columns.status", ordering: "is_active" },
    },
    viewColumn(
        (row) => `/products/${row.id}`,
        (row) => row.name,
    ),
];
