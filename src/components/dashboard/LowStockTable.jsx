import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import ViewLink from "@/components/ViewLink";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { formatNumber } from "@/lib/format";

export default function LowStockTable({ products }) {
    const { t } = useTranslation();

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>{t("products.columns.sku")}</TableHead>
                    <TableHead>{t("products.columns.name")}</TableHead>
                    <TableHead>{t("products.columns.manufacturer")}</TableHead>
                    <TableHead className="text-right">{t("warehouse.fields.inStock")}</TableHead>
                    <TableHead className="text-right">{t("dashboard.lowStock.minimum")}</TableHead>
                    <TableHead className="text-right">{t("dashboard.lowStock.shortage")}</TableHead>
                    <TableHead className="sticky right-0 bg-card text-right">
                        {t("references.actions")}
                    </TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {products.map((product) => (
                    <TableRow key={product.id}>
                        <TableCell className="text-muted-foreground">{product.sku}</TableCell>
                        <TableCell>
                            <Link
                                to={`/products/${product.id}`}
                                className="font-medium hover:underline"
                            >
                                {product.name}
                            </Link>
                        </TableCell>
                        <TableCell>{product.manufacturer_name}</TableCell>
                        <TableCell className="text-right font-semibold text-destructive">
                            {formatNumber(product.total_stock)}
                        </TableCell>
                        <TableCell className="text-right">
                            {formatNumber(product.min_stock)}
                        </TableCell>
                        <TableCell className="text-right">
                            {formatNumber(product.min_stock - product.total_stock)}
                        </TableCell>
                        <TableCell className="sticky right-0 bg-card text-right">
                            <ViewLink to={`/products/${product.id}`} name={product.name} />
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
}
