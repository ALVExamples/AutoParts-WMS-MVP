import { Link } from "react-router";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { catalogApi } from "@/api";
import Can from "@/auth/Can";
import DataTable from "@/components/data-table/DataTable";
import DataTableFilter from "@/components/data-table/DataTableFilter";
import DataTableSearch from "@/components/data-table/DataTableSearch";
import { Button } from "@/components/ui/button";
import { useListParams } from "@/hooks/useListParams";
import { productColumns } from "./products/productColumns";
import { useCatalogOptions } from "./products/useCatalogOptions";

export default function ProductsPage() {
    const { t } = useTranslation();
    const params = useListParams({ defaultOrdering: "name" });
    const options = useCatalogOptions();

    const query = useQuery({
        queryKey: ["products", params.apiParams],
        queryFn: () => catalogApi.products.list(params.apiParams),
        placeholderData: keepPreviousData,
    });

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h1 className="text-2xl font-semibold">{t("menu.products")}</h1>
                <Can action="catalog.edit">
                    <Button asChild>
                        <Link to="/products/new">
                            <Plus />
                            {t("products.add")}
                        </Link>
                    </Button>
                </Can>
            </div>
            <div className="flex flex-wrap items-center gap-2">
                <DataTableSearch
                    value={params.search}
                    onChange={params.setSearch}
                    placeholder={t("products.searchPlaceholder")}
                />
                <DataTableFilter
                    label={t("products.columns.manufacturer")}
                    value={params.filters.manufacturer}
                    onChange={(value) => params.setFilter("manufacturer", value)}
                    options={options.manufacturers}
                />
                <DataTableFilter
                    label={t("products.columns.category")}
                    value={params.filters.category}
                    onChange={(value) => params.setFilter("category", value)}
                    options={options.categories}
                />
                <DataTableFilter
                    label={t("products.columns.status")}
                    value={params.filters.is_active}
                    onChange={(value) => params.setFilter("is_active", value)}
                    options={[
                        { value: "true", label: t("products.status.active") },
                        { value: "false", label: t("products.status.inactive") },
                    ]}
                />
                <DataTableFilter
                    label={t("warehouse.fields.inStock")}
                    value={params.filters.low_stock}
                    onChange={(value) => params.setFilter("low_stock", value)}
                    options={[
                        { value: "true", label: t("warehouse.lowStock") },
                        { value: "false", label: t("warehouse.enoughStock") },
                    ]}
                />
            </div>
            <DataTable columns={productColumns} query={query} params={params} />
        </div>
    );
}
