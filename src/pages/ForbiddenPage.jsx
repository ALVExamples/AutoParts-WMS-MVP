import { Link } from "react-router";
import { ShieldX } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";

export default function ForbiddenPage() {
    const { t } = useTranslation();

    return (
        <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
            <ShieldX className="size-12 text-muted-foreground" />
            <h1 className="text-xl font-semibold">{t("forbidden.title")}</h1>
            <p className="text-sm text-muted-foreground">{t("forbidden.description")}</p>
            <Button asChild variant="outline">
                <Link to="/">{t("forbidden.back")}</Link>
            </Button>
        </div>
    );
}
