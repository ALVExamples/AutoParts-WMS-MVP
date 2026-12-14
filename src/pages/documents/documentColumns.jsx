import { Link } from "react-router";
import { hasPayment } from "shared";
import { viewColumn } from "@/components/data-table/viewColumn";
import NotSpecified from "@/components/NotSpecified";
import { formatDate, formatNumber, formatPrice } from "@/lib/format";
import DocumentStatusBadge from "./DocumentStatusBadge";
import DocumentTypeLabel from "./DocumentTypeLabel";
import PaymentStatusBadge from "./PaymentStatusBadge";

export const documentColumns = [
    {
        accessorKey: "number",
        cell: ({ row, getValue }) => (
            <Link to={`/documents/${row.original.id}`} className="font-medium hover:underline">
                {getValue()}
            </Link>
        ),
        meta: { labelKey: "documents.fields.number", ordering: "number" },
    },
    {
        accessorKey: "date",
        cell: ({ getValue }) => formatDate(getValue()),
        meta: { labelKey: "documents.fields.date", ordering: "date" },
    },
    {
        accessorKey: "type",
        cell: ({ getValue }) => <DocumentTypeLabel type={getValue()} />,
        meta: { labelKey: "documents.fields.type" },
    },
    {
        id: "partner",
        accessorFn: (row) => row.supplier_name ?? row.customer_name,
        cell: ({ getValue }) => getValue() ?? <NotSpecified />,
        meta: { labelKey: "documents.fields.partner" },
    },
    {
        accessorKey: "status",
        cell: ({ getValue }) => <DocumentStatusBadge status={getValue()} />,
        meta: { labelKey: "documents.fields.status" },
    },
    {
        accessorKey: "payment_status",
        cell: ({ row, getValue }) =>
            hasPayment(row.original.type) ? (
                <PaymentStatusBadge status={getValue()} />
            ) : (
                <NotSpecified />
            ),
        meta: { labelKey: "documents.fields.payment" },
    },
    {
        accessorKey: "total_quantity",
        cell: ({ getValue }) => formatNumber(getValue()),
        meta: { labelKey: "warehouse.fields.quantity", ordering: "total_quantity", align: "right" },
    },
    {
        accessorKey: "total_amount",
        cell: ({ getValue }) =>
            getValue() === undefined ? <NotSpecified /> : formatPrice(getValue()),
        meta: { labelKey: "documents.fields.total", ordering: "total_amount", align: "right" },
    },
    {
        accessorKey: "created_by_name",
        meta: { labelKey: "documents.fields.createdBy" },
    },
    viewColumn(
        (row) => `/documents/${row.id}`,
        (row) => row.number,
    ),
];
