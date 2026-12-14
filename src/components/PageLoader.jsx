import { Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function PageLoader() {
    const { t } = useTranslation();
    return (
        <div role="status" className="flex items-center gap-2 p-6 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            {t("common.loading")}
        </div>
    );
}
