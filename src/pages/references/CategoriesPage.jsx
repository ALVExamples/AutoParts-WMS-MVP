import { NO_PARENT } from "shared";
import { useTranslation } from "react-i18next";
import { catalogApi } from "@/api";
import NotSpecified from "@/components/NotSpecified";
import ReferencePage from "@/components/reference/ReferencePage";
import SelectField from "@/components/form/SelectField";
import TextField from "@/components/form/TextField";
import { formatNumber } from "@/lib/format";
import { categorySchema } from "@/lib/schemas";
import { useCatalogOptions } from "@/pages/products/useCatalogOptions";

function CategoryFields({ item }) {
    const { t } = useTranslation();
    const { categories } = useCatalogOptions();
    const parents = [
        { value: NO_PARENT, label: t("references.categories.noParent") },
        ...categories.filter((option) => option.value !== String(item?.id)),
    ];

    return (
        <>
            <TextField name="name" label={t("references.fields.name")} autoFocus />
            <SelectField
                name="parent"
                label={t("references.categories.parent")}
                options={parents}
            />
        </>
    );
}

const config = {
    key: "categories",
    labels: "references.categories",
    resource: catalogApi.categories,
    schema: categorySchema,
    toFormValues: (item) => ({
        name: item?.name ?? "",
        parent: item?.parent ? String(item.parent) : NO_PARENT,
    }),
    Fields: CategoryFields,
    columns: [
        { accessorKey: "name", meta: { labelKey: "references.fields.name", ordering: "name" } },
        {
            accessorKey: "parent_name",
            cell: ({ getValue }) => getValue() ?? <NotSpecified />,
            meta: { labelKey: "references.categories.parent", ordering: "parent__name" },
        },
        {
            accessorKey: "children_count",
            cell: ({ getValue }) => formatNumber(getValue()),
            meta: {
                labelKey: "references.categories.children",
                ordering: "children_count",
                align: "right",
            },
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

export default function CategoriesPage() {
    return <ReferencePage config={config} />;
}
