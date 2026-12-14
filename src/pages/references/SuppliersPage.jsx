import { CURRENCIES } from "shared";
import { useTranslation } from "react-i18next";
import { partnersApi } from "@/api";
import NotSpecified from "@/components/NotSpecified";
import SelectField from "@/components/form/SelectField";
import TextField from "@/components/form/TextField";
import ReferencePage from "@/components/reference/ReferencePage";
import { supplierSchema } from "@/lib/schemas";

const CURRENCY_OPTIONS = CURRENCIES.map((code) => ({ value: code, label: code }));
const orDash = ({ getValue }) => getValue() || <NotSpecified />;

function SupplierFields() {
    const { t } = useTranslation();
    return (
        <>
            <TextField name="name" label={t("references.fields.name")} autoFocus />
            <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                    name="edrpou_code"
                    label={t("references.suppliers.edrpou")}
                    inputMode="numeric"
                />
                <SelectField
                    name="currency"
                    label={t("references.suppliers.currency")}
                    options={CURRENCY_OPTIONS}
                />
                <TextField name="phone" label={t("references.fields.phone")} type="tel" />
                <TextField name="email" label={t("references.fields.email")} type="email" />
            </div>
        </>
    );
}

const config = {
    key: "suppliers",
    labels: "references.suppliers",
    resource: partnersApi.suppliers,
    schema: supplierSchema,
    toFormValues: (item) => ({
        name: item?.name ?? "",
        edrpou_code: item?.edrpou_code ?? "",
        email: item?.email ?? "",
        phone: item?.phone ?? "",
        currency: item?.currency ?? "UAH",
    }),
    Fields: SupplierFields,
    columns: [
        { accessorKey: "name", meta: { labelKey: "references.fields.name", ordering: "name" } },
        {
            accessorKey: "edrpou_code",
            cell: orDash,
            meta: { labelKey: "references.suppliers.edrpou" },
        },
        { accessorKey: "phone", cell: orDash, meta: { labelKey: "references.fields.phone" } },
        { accessorKey: "email", cell: orDash, meta: { labelKey: "references.fields.email" } },
        { accessorKey: "currency", meta: { labelKey: "references.suppliers.currency" } },
    ],
};

export default function SuppliersPage() {
    return <ReferencePage config={config} />;
}
