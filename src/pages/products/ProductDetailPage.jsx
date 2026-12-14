import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { catalogApi } from "@/api";
import Can from "@/auth/Can";
import { useCan } from "@/auth/useAuth";
import ConfirmDialog from "@/components/ConfirmDialog";
import QueryState from "@/components/QueryState";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getErrorMessage } from "@/lib/errors";
import { formatNumber, formatPrice } from "@/lib/format";
import ProductImages from "./ProductImages";
import ProductMovements from "./ProductMovements";
import ProductStock from "./ProductStock";
import StatusBadge from "./StatusBadge";
import StockLevel from "./StockLevel";
import { useProduct } from "./useProduct";

function Detail({ label, children }) {
    return (
        <div className="space-y-1">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="font-medium">{children}</dd>
        </div>
    );
}

export default function ProductDetailPage() {
    const { t } = useTranslation();
    const { id } = useParams();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const can = useCan();
    const [confirmOpen, setConfirmOpen] = useState(false);
    const query = useProduct(id);
    const product = query.data;

    const remove = useMutation({
        mutationFn: () => catalogApi.products.remove(id),
        onSuccess: () => {
            queryClient.removeQueries({ queryKey: ["products", "detail", id] });
            queryClient.invalidateQueries({ queryKey: ["products"] });
            toast.success(t("products.deleted"));
            navigate("/products", { replace: true });
        },
        onError: (error) => {
            setConfirmOpen(false);
            toast.error(getErrorMessage(error));
        },
    });

    return (
        <div className="max-w-5xl space-y-4">
            <Link
                to="/products"
                className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
                <ArrowLeft className="size-4" />
                {t("products.backToCatalog")}
            </Link>

            {!product ? (
                <QueryState query={query} />
            ) : (
                <>
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-1">
                            <h1 className="text-2xl font-semibold">{product.name}</h1>
                            <p className="text-muted-foreground">
                                {product.sku} · {product.manufacturer_name}
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <Can action="catalog.edit">
                                <Button variant="outline" asChild>
                                    <Link to={`/products/${product.id}/edit`}>
                                        <Pencil />
                                        {t("products.edit")}
                                    </Link>
                                </Button>
                                <Button variant="destructive" onClick={() => setConfirmOpen(true)}>
                                    <Trash2 />
                                    {t("common.delete")}
                                </Button>
                            </Can>
                        </div>
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle>{t("products.details")}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                <Detail label={t("products.columns.sku")}>{product.sku}</Detail>
                                <Detail label={t("products.columns.manufacturer")}>
                                    {product.manufacturer_name}
                                </Detail>
                                <Detail label={t("products.columns.category")}>
                                    {product.category_name}
                                </Detail>
                                <Detail label={t("products.fields.unit")}>
                                    {product.unit_name}
                                </Detail>
                                <Detail label={t("products.fields.barcode")}>
                                    {product.barcode || t("common.notSpecified")}
                                </Detail>
                                <Detail label={t("products.fields.minStock")}>
                                    {formatNumber(product.min_stock)}
                                </Detail>
                                <Detail label={t("batches.tracking")}>
                                    {t(`batches.trackingTypes.${product.tracking}`)}
                                    {product.shelf_life_days &&
                                        ` · ${t("batches.shelfLifeValue", { days: product.shelf_life_days })}`}
                                </Detail>
                                <Detail label={t("warehouse.fields.inStock")}>
                                    <StockLevel product={product} />
                                </Detail>
                                {can("catalog.viewPurchasePrice") && (
                                    <Detail label={t("products.columns.purchasePrice")}>
                                        {formatPrice(product.purchase_price)}
                                    </Detail>
                                )}
                                <Detail label={t("products.columns.salePrice")}>
                                    {formatPrice(product.sale_price)}
                                </Detail>
                                <Detail label={t("products.columns.status")}>
                                    <StatusBadge active={product.is_active} />
                                </Detail>
                            </dl>
                            <div className="mt-6 space-y-1">
                                <p className="text-sm text-muted-foreground">
                                    {t("products.fields.description")}
                                </p>
                                <p className="whitespace-pre-line">
                                    {product.description || t("products.noDescription")}
                                </p>
                            </div>
                            {Object.keys(product.characteristics ?? {}).length > 0 && (
                                <div className="mt-6 space-y-2">
                                    <p className="text-sm text-muted-foreground">
                                        {t("products.characteristics.title")}
                                    </p>
                                    <dl className="grid gap-x-6 gap-y-1 sm:grid-cols-[max-content_1fr]">
                                        {Object.entries(product.characteristics).map(
                                            ([name, value]) => (
                                                <div key={name} className="contents">
                                                    <dt className="text-muted-foreground">
                                                        {name}
                                                    </dt>
                                                    <dd className="font-medium">{value}</dd>
                                                </div>
                                            ),
                                        )}
                                    </dl>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Can action="warehouse.view">
                        <ProductStock product={product} />
                    </Can>

                    <Can action="documents.view">
                        <ProductMovements product={product} />
                    </Can>

                    <ProductImages product={product} />

                    <ConfirmDialog
                        open={confirmOpen}
                        onOpenChange={setConfirmOpen}
                        title={t("products.deleteTitle")}
                        description={t("products.deleteDescription", { name: product.name })}
                        pending={remove.isPending}
                        onConfirm={() => remove.mutate()}
                    />
                </>
            )}
        </div>
    );
}
