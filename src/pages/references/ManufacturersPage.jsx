import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { catalogApi } from "@/api";
import DataTableFilter from "@/components/data-table/DataTableFilter";
import NotSpecified from "@/components/NotSpecified";
import TextField from "@/components/form/TextField";
import ReferencePage from "@/components/reference/ReferencePage";
import { formatNumber } from "@/lib/format";
import { manufacturerSchema } from "@/lib/schemas";

function ManufacturerFields() {
    const { t } = useTranslation();
    return (
        <>
            <TextField name="name" label={t("references.fields.name")} autoFocus />
            <TextField name="country" label={t("references.manufacturers.country")} />
        </>
    );
}

const config = {
    key: "manufacturers",
    labels: "references.manufacturers",
    resource: catalogApi.manufacturers,
    schema: manufacturerSchema,
    toFormValues: (item) => ({ name: item?.name ?? "", country: item?.country ?? "" }),
    Fields: ManufacturerFields,
    columns: [
        { accessorKey: "name", meta: { labelKey: "references.fields.name", ordering: "name" } },
        {
            accessorKey: "country",
            cell: ({ getValue }) => getValue() || <NotSpecified />,
            meta: { labelKey: "references.manufacturers.country", ordering: "country" },
        },
        {
            accessorKey: "products_count",
            cell: ({ getValue }) => formatNumber(getValue()),
            meta: {
                labelKey: "references.fields.productsCount",
                ordering: "products_count",
                align: "right",
            },
        },
    ],
};

const toOptions = (countries) => countries.map((country) => ({ value: country, label: country }));

function CountryFilter({ params }) {
    const { t } = useTranslation();
    const { data = [] } = useQuery({
        queryKey: ["manufacturers", "countries"],
        queryFn: catalogApi.manufacturers.countries,
        select: toOptions,
    });

    return (
        <DataTableFilter
            label={t("references.manufacturers.country")}
            value={params.filters.country}
            onChange={(value) => params.setFilter("country", value)}
            options={data}
        />
    );
}

export default function ManufacturersPage() {
    return (
        <ReferencePage config={config} filters={(params) => <CountryFilter params={params} />} />
    );
}
