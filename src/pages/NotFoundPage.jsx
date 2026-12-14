import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
    const { t } = useTranslation();

    return (
        <main className="min-h-screen flex flex-col items-center justify-center gap-4 p-6 text-center">
            <p className="text-6xl font-bold text-muted-foreground">404</p>
            <h1 className="text-xl font-semibold">{t("notFound.title")}</h1>
            <Button asChild variant="outline">
                <Link to="/">{t("notFound.back")}</Link>
            </Button>
        </main>
    );
}
