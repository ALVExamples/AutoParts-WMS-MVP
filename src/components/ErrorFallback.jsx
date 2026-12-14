import { TriangleAlert } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";

export default function ErrorFallback({ onRetry }) {
    const { t } = useTranslation();

    return (
        <div
            role="alert"
            className="mx-auto flex max-w-md flex-col items-center gap-3 py-16 text-center"
        >
            <TriangleAlert className="size-10 text-destructive" />
            <h1 className="text-xl font-semibold">{t("errors.boundary.title")}</h1>
            <p className="text-sm text-muted-foreground">{t("errors.boundary.description")}</p>
            <div className="flex gap-2">
                <Button variant="outline" onClick={onRetry}>
                    {t("table.retry")}
                </Button>
                <Button onClick={() => window.location.reload()}>
                    {t("errors.boundary.reload")}
                </Button>
            </div>
        </div>
    );
}
