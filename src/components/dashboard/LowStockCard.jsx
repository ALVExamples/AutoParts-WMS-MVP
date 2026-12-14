import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { ArrowRight, CircleCheck, TriangleAlert } from "lucide-react";
import { useTranslation } from "react-i18next";
import { catalogApi } from "@/api";
import QueryState from "@/components/QueryState";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import LowStockTable from "./LowStockTable";

const PREVIEW = 10;

export default function LowStockCard() {
    const { t } = useTranslation();
    const query = useQuery({
        queryKey: ["products", "low-stock"],
        queryFn: () =>
            catalogApi.products.list({
                low_stock: "true",
                page_size: PREVIEW,
                ordering: "total_stock",
            }),
    });
    const data = query.data;

    const renderBody = () => {
        if (!data) return <QueryState query={query} />;
        if (data.count === 0) {
            return (
                <p className="flex items-center gap-2 text-muted-foreground">
                    <CircleCheck className="size-4 text-emerald-600 dark:text-emerald-400" />
                    {t("dashboard.lowStock.none")}
                </p>
            );
        }
        return <LowStockTable products={data.results} />;
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <TriangleAlert className="size-4 text-amber-600 dark:text-amber-400" />
                    {t("dashboard.lowStock.title")}
                </CardTitle>
                {data?.count > 0 && (
                    <CardDescription>
                        {t("dashboard.lowStock.count", { count: data.count })}
                    </CardDescription>
                )}
                <CardAction>
                    <Button variant="outline" size="sm" asChild>
                        <Link to="/products?low_stock=true">
                            {t("dashboard.lowStock.open")}
                            <ArrowRight />
                        </Link>
                    </Button>
                </CardAction>
            </CardHeader>
            <CardContent>{renderBody()}</CardContent>
        </Card>
    );
}
