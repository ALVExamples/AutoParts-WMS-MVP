import { useTranslation } from "react-i18next";
import { useAuth } from "@/auth/useAuth";
import { formatFullDate } from "@/lib/format";

export default function DashboardHeader() {
    const { t } = useTranslation();
    const { user } = useAuth();

    return (
        <div>
            <h1 className="text-2xl font-semibold">{t("dashboard.title")}</h1>
            <p className="text-sm text-muted-foreground">
                {t("dashboard.greeting", {
                    name: user.first_name || user.username,
                    date: formatFullDate(new Date()),
                })}
            </p>
        </div>
    );
}
