import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import {
    DOCUMENT_STATUS_LIST,
    DOCUMENT_TYPE_LIST,
    PAYMENT_STATUS_LIST,
    documentStatusLabelKey,
    documentTypeLabelKey,
    paymentStatusLabelKey,
} from "shared";
import { documentsApi } from "@/api";
import Can from "@/auth/Can";
import DataTable from "@/components/data-table/DataTable";
import DataTableFilter from "@/components/data-table/DataTableFilter";
import DataTableSearch from "@/components/data-table/DataTableSearch";
import { useListParams } from "@/hooks/useListParams";
import { documentColumns } from "./documentColumns";
import NewDocumentSelect from "./NewDocumentSelect";

export default function DocumentsPage() {
    const { t } = useTranslation();
    const params = useListParams({ defaultOrdering: "-date" });
    const options = (list, labelKey) => list.map((value) => ({ value, label: t(labelKey(value)) }));

    const query = useQuery({
        queryKey: ["documents", "list", params.apiParams],
        queryFn: () => documentsApi.documents.list(params.apiParams),
        placeholderData: keepPreviousData,
    });

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h1 className="text-2xl font-semibold">{t("menu.documents")}</h1>
                <Can action="documents.edit">
                    <NewDocumentSelect />
                </Can>
            </div>
            <div className="flex flex-wrap items-center gap-2">
                <DataTableSearch
                    value={params.search}
                    onChange={params.setSearch}
                    placeholder={t("documents.searchPlaceholder")}
                />
                <DataTableFilter
                    label={t("documents.fields.type")}
                    value={params.filters.type}
                    onChange={(value) => params.setFilter("type", value)}
                    options={options(DOCUMENT_TYPE_LIST, documentTypeLabelKey)}
                />
                <DataTableFilter
                    label={t("documents.fields.status")}
                    value={params.filters.status}
                    onChange={(value) => params.setFilter("status", value)}
                    options={options(DOCUMENT_STATUS_LIST, documentStatusLabelKey)}
                />
                <DataTableFilter
                    label={t("documents.fields.payment")}
                    value={params.filters.payment_status}
                    onChange={(value) => params.setFilter("payment_status", value)}
                    options={options(PAYMENT_STATUS_LIST, paymentStatusLabelKey)}
                />
            </div>
            <DataTable columns={documentColumns} query={query} params={params} />
        </div>
    );
}
