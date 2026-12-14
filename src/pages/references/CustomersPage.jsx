import { CUSTOMER_TYPE_LIST, CUSTOMER_TYPES, customerTypeLabelKey } from "shared";
import { useTranslation } from "react-i18next";
import { partnersApi } from "@/api";
import DataTableFilter from "@/components/data-table/DataTableFilter";
import NotSpecified from "@/components/NotSpecified";
import SelectField from "@/components/form/SelectField";
import TextField from "@/components/form/TextField";
import ReferencePage from "@/components/reference/ReferencePage";
import { formatNumber } from "@/lib/format";
import { customerSchema } from "@/lib/schemas";
import CustomerTypeBadge from "./CustomerTypeBadge";

const orDash = ({ getValue }) => getValue() || <NotSpecified />;

function useTypeOptions() {
    const { t } = useTranslation();
    return CUSTOMER_TYPE_LIST.map((type) => ({
        value: type,
        label: t(customerTypeLabelKey(type)),
    }));
}

function CustomerFields() {
    const { t } = useTranslation();
    const types = useTypeOptions();

    return (
        <>
            <TextField name="name" label={t("references.fields.name")} autoFocus />
            <div className="grid gap-4 sm:grid-cols-2">
                <SelectField name="type" label={t("references.customers.type")} options={types} />
                <TextField
                    name="discount_percentage"
                    label={t("references.customers.discount")}
                    inputMode="decimal"
                />
                <TextField name="phone" label={t("references.fields.phone")} type="tel" />
                <TextField name="email" label={t("references.fields.email")} type="email" />
            </div>
        </>
    );
}

const config = {
    key: "customers",
    labels: "references.customers",
    resource: partnersApi.customers,
    schema: customerSchema,
    toFormValues: (item) => ({
        name: item?.name ?? "",
        type: item?.type ?? CUSTOMER_TYPES.PERSON,
        phone: item?.phone ?? "",
        email: item?.email ?? "",
        discount_percentage: item?.discount_percentage ?? "0",
    }),
    Fields: CustomerFields,
    columns: [
        { accessorKey: "name", meta: { labelKey: "references.fields.name", ordering: "name" } },
        {
            accessorKey: "type",
            cell: ({ getValue }) => <CustomerTypeBadge type={getValue()} />,
            meta: { labelKey: "references.customers.type" },
        },
        { accessorKey: "phone", cell: orDash, meta: { labelKey: "references.fields.phone" } },
        { accessorKey: "email", cell: orDash, meta: { labelKey: "references.fields.email" } },
        {
            accessorKey: "discount_percentage",
            cell: ({ getValue }) => `${formatNumber(getValue())} %`,
            meta: {
                labelKey: "references.customers.discount",
                ordering: "discount_percentage",
                align: "right",
            },
        },
    ],
};

function TypeFilter({ params }) {
    const { t } = useTranslation();
    return (
        <DataTableFilter
            label={t("references.customers.type")}
            value={params.filters.type}
            onChange={(value) => params.setFilter("type", value)}
            options={useTypeOptions()}
        />
    );
}

export default function CustomersPage() {
    return <ReferencePage config={config} filters={(params) => <TypeFilter params={params} />} />;
}
