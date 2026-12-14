import { useTranslation } from "react-i18next";
import { catalogApi } from "@/api";
import TextField from "@/components/form/TextField";
import ReferencePage from "@/components/reference/ReferencePage";
import { unitSchema } from "@/lib/schemas";

function UnitFields() {
    const { t } = useTranslation();
    return <TextField name="name" label={t("references.fields.name")} autoFocus />;
}

const config = {
    key: "units",
    labels: "references.units",
    resource: catalogApi.units,
    schema: unitSchema,
    toFormValues: (item) => ({ name: item?.name ?? "" }),
    Fields: UnitFields,
    columns: [
        { accessorKey: "name", meta: { labelKey: "references.fields.name", ordering: "name" } },
    ],
};

export default function UnitsPage() {
    return <ReferencePage config={config} />;
}
