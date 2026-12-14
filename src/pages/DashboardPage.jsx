import DashboardHeader from "@/components/dashboard/DashboardHeader";
import LowStockCard from "@/components/dashboard/LowStockCard";
import SummaryCards from "@/components/dashboard/SummaryCards";

export default function DashboardPage() {
    return (
        <div className="space-y-6">
            <DashboardHeader />
            <SummaryCards />
            <LowStockCard />
        </div>
    );
}
