import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { DOCUMENT_STATUSES, INVENTORY_STATUSES } from "shared";
import { catalogApi, documentsApi, inventoryApi, warehouseApi } from "@/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatNumber } from "@/lib/format";

const CARDS = [
    {
        labelKey: "dashboard.products",
        to: "/products",
        queryKey: ["products", "count"],
        load: () => catalogApi.products.list({ page_size: 1 }),
    },
    {
        labelKey: "dashboard.cells",
        to: "/warehouse/cells",
        queryKey: ["cells", "count"],
        load: () => warehouseApi.cells.list({ page_size: 1 }),
    },
    {
        labelKey: "dashboard.drafts",
        to: "/documents?status=draft",
        queryKey: ["documents", "list", "drafts"],
        load: () => documentsApi.documents.list({ status: DOCUMENT_STATUSES.DRAFT, page_size: 1 }),
    },
    {
        labelKey: "dashboard.stocktakings",
        to: "/inventory?status=in_progress",
        queryKey: ["inventory", "list", "active"],
        load: () =>
            inventoryApi.inventory.list({ status: INVENTORY_STATUSES.IN_PROGRESS, page_size: 1 }),
    },
];

function SummaryCard({ labelKey, to, queryKey, load }) {
    const { t } = useTranslation();
    const { data } = useQuery({ queryKey, queryFn: load });

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-sm font-normal text-muted-foreground">
                    {t(labelKey)}
                </CardTitle>
            </CardHeader>
            <CardContent>
                <Link
                    to={to}
                    aria-label={t(labelKey)}
                    className="text-2xl font-semibold hover:underline"
                >
                    {data ? formatNumber(data.count) : t("common.notSpecified")}
                </Link>
            </CardContent>
        </Card>
    );
}

export default function SummaryCards() {
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CARDS.map((card) => (
                <SummaryCard key={card.labelKey} {...card} />
            ))}
        </div>
    );
}
