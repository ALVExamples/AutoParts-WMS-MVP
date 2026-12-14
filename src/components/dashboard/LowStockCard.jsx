import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { catalogApi } from "@/api";
import QueryState from "@/components/QueryState";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatNumber } from "@/lib/format";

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

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t("dashboard.lowStock.title")}</CardTitle>
                <CardAction>
                    <Button variant="link" size="sm" asChild>
                        <Link to="/products?low_stock=true">{t("dashboard.lowStock.open")}</Link>
                    </Button>
                </CardAction>
            </CardHeader>
            <CardContent className="text-sm">
                {!data ? (
                    <QueryState query={query} />
                ) : data.count === 0 ? (
                    <p className="text-muted-foreground">{t("dashboard.lowStock.none")}</p>
                ) : (
                    <>
                        <p className="mb-2 font-medium">
                            {t("dashboard.lowStock.count", { count: data.count })}
                        </p>
                        <ul className="space-y-1">
                            {data.results.map((product) => (
                                <li key={product.id} className="flex justify-between gap-2">
                                    <Link
                                        to={`/products/${product.id}`}
                                        className="truncate hover:underline"
                                    >
                                        {product.sku} {product.name}
                                    </Link>
                                    <span className="shrink-0 text-destructive">
                                        {formatNumber(product.total_stock)} /{" "}
                                        {formatNumber(product.min_stock)}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </>
                )}
            </CardContent>
        </Card>
    );
}
