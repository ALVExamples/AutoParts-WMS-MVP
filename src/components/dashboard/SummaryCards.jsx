import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { ArrowRight, ClipboardCheck, FileText, Grid3x3, Package } from "lucide-react";
import { useTranslation } from "react-i18next";
import { DOCUMENT_STATUSES, INVENTORY_STATUSES } from "shared";
import { catalogApi, documentsApi, inventoryApi, warehouseApi } from "@/api";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

const CARDS = [
    {
        labelKey: "dashboard.products",
        icon: Package,
        tone: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
        to: "/products",
        queryKey: ["products", "count"],
        load: () => catalogApi.products.list({ page_size: 1 }),
    },
    {
        labelKey: "dashboard.cells",
        icon: Grid3x3,
        tone: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
        to: "/warehouse/cells",
        queryKey: ["cells", "count"],
        load: () => warehouseApi.cells.list({ page_size: 1 }),
    },
    {
        labelKey: "dashboard.drafts",
        icon: FileText,
        tone: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
        to: "/documents?status=draft",
        queryKey: ["documents", "list", "drafts"],
        load: () => documentsApi.documents.list({ status: DOCUMENT_STATUSES.DRAFT, page_size: 1 }),
    },
    {
        labelKey: "dashboard.stocktakings",
        icon: ClipboardCheck,
        tone: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
        to: "/inventory?status=in_progress",
        queryKey: ["inventory", "list", "active"],
        load: () =>
            inventoryApi.inventory.list({ status: INVENTORY_STATUSES.IN_PROGRESS, page_size: 1 }),
    },
];

function SummaryCard({ labelKey, icon: Icon, tone, to, queryKey, load }) {
    const { t } = useTranslation();
    const { data } = useQuery({ queryKey, queryFn: load });

    return (
        <Link
            to={to}
            aria-label={t(labelKey)}
            className="group flex items-center gap-4 rounded-xl bg-card p-4 text-card-foreground ring-1 ring-foreground/10 transition-shadow outline-none hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50"
        >
            <span
                className={cn("flex size-11 shrink-0 items-center justify-center rounded-lg", tone)}
            >
                <Icon className="size-5" />
            </span>
            <span className="min-w-0 flex-1">
                <span className="block text-2xl leading-tight font-semibold">
                    {data ? formatNumber(data.count) : t("common.notSpecified")}
                </span>
                <span className="block text-sm text-muted-foreground">{t(labelKey)}</span>
            </span>
            <ArrowRight className="size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
        </Link>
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
