import { Link, useParams } from "react-router";
import { ArrowLeft } from "lucide-react";
import { useTranslation } from "react-i18next";
import { isCounting } from "shared";
import Can from "@/auth/Can";
import { useCan } from "@/auth/useAuth";
import QueryState from "@/components/QueryState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatNumber } from "@/lib/format";
import AddLineDialog from "./AddLineDialog";
import InventoryActions from "./InventoryActions";
import InventoryDetails from "./InventoryDetails";
import InventoryLinesTable from "./InventoryLinesTable";
import InventorySummary from "./InventorySummary";
import { useInventory } from "./useInventory";

function InventoryView({ count }) {
    const { t } = useTranslation();
    const can = useCan();
    const counting = isCounting(count.status);

    return (
        <>
            <div className="flex flex-wrap items-start justify-between gap-4">
                <h1 className="text-2xl font-semibold">
                    {t("inventory.title", { number: count.number })}
                </h1>
                {counting && <InventoryActions count={count} />}
            </div>
            <Card>
                <CardContent className="space-y-6">
                    <InventoryDetails count={count} />
                    <InventorySummary count={count} />
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
                    <div className="space-y-1">
                        <CardTitle>{t("documents.lines")}</CardTitle>
                        <p className="text-sm text-muted-foreground" aria-live="polite">
                            {t("inventory.progress", {
                                counted: formatNumber(count.counted_count),
                                total: formatNumber(count.lines_count),
                            })}
                        </p>
                    </div>
                    {counting && (
                        <Can action="inventory.count">
                            <AddLineDialog count={count} />
                        </Can>
                    )}
                </CardHeader>
                <CardContent>
                    <InventoryLinesTable
                        count={count}
                        lines={count.lines}
                        editable={counting && can("inventory.count")}
                        emptyText={t("inventory.noLines")}
                    />
                </CardContent>
            </Card>
        </>
    );
}

export default function InventoryDetailPage() {
    const { t } = useTranslation();
    const { id } = useParams();
    const query = useInventory(id);

    return (
        <div className="max-w-6xl space-y-4">
            <Link
                to="/inventory"
                className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
                <ArrowLeft className="size-4" />
                {t("inventory.backToList")}
            </Link>
            {query.data ? <InventoryView count={query.data} /> : <QueryState query={query} />}
        </div>
    );
}
