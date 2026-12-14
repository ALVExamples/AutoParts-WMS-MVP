import { useTranslation } from "react-i18next";
import LowStockCard from "@/components/dashboard/LowStockCard";
import SummaryCards from "@/components/dashboard/SummaryCards";

export default function DashboardPage() {
    const { t } = useTranslation();

    return (
        <div className="space-y-4">
            <h1 className="text-2xl font-semibold">{t("dashboard.title")}</h1>
            <SummaryCards />
            <LowStockCard />
        </div>
    );
}
