import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/errors";

export default function QueryState({ query }) {
    const { t } = useTranslation();

    if (query.isPending) {
        return <p className="text-sm text-muted-foreground">{t("common.loading")}</p>;
    }

    return (
        <div role="alert" className="flex flex-col items-start gap-2">
            <span className="text-sm text-destructive">{getErrorMessage(query.error)}</span>
            <Button variant="outline" size="sm" onClick={() => query.refetch()}>
                {t("table.retry")}
            </Button>
        </div>
    );
}
