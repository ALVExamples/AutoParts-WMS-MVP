import { Link, useParams } from "react-router";
import { ArrowLeft } from "lucide-react";
import { useTranslation } from "react-i18next";
import QueryState from "@/components/QueryState";
import ProductForm from "./ProductForm";
import { useProduct } from "./useProduct";

export default function ProductFormPage() {
    const { t } = useTranslation();
    const { id } = useParams();
    const isEdit = id !== undefined;
    const query = useProduct(id, { enabled: isEdit });

    return (
        <div className="max-w-4xl space-y-4">
            <Link
                to={isEdit ? `/products/${id}` : "/products"}
                className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
                <ArrowLeft className="size-4" />
                {isEdit ? t("products.backToProduct") : t("products.backToCatalog")}
            </Link>
            <h1 className="text-2xl font-semibold">
                {isEdit ? t("products.editTitle") : t("products.newTitle")}
            </h1>
            {isEdit && !query.data ? (
                <QueryState query={query} />
            ) : (
                <ProductForm key={id ?? "new"} product={query.data} />
            )}
        </div>
    );
}
