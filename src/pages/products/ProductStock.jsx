import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { warehouseApi } from "@/api";
import QueryState from "@/components/QueryState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableFooter,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import BatchLabel from "@/components/BatchLabel";
import { formatNumber } from "@/lib/format";
import CellCode from "@/pages/warehouse/CellCode";

export default function ProductStock({ product }) {
    const { t } = useTranslation();
    const query = useQuery({
        queryKey: ["stock", "product", product.id],
        queryFn: () =>
            warehouseApi.stock.list({
                product: product.id,
                page_size: 1000,
                ordering: "cell__code",
            }),
    });
    const rows = query.data?.results;
    const batches = rows?.some((row) => row.batch);

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t("warehouse.productStock.title")}</CardTitle>
            </CardHeader>
            <CardContent>
                {!rows ? (
                    <QueryState query={query} />
                ) : rows.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        {t("warehouse.productStock.empty")}
                    </p>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>{t("warehouse.fields.cell")}</TableHead>
                                <TableHead>{t("warehouse.fields.warehouse")}</TableHead>
                                {batches && <TableHead>{t("batches.batch")}</TableHead>}
                                <TableHead className="text-right">
                                    {t("warehouse.fields.quantity")}
                                </TableHead>
                                <TableHead className="text-right">
                                    {t("warehouse.fields.reserved")}
                                </TableHead>
                                <TableHead className="text-right">
                                    {t("warehouse.fields.available")}
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {rows.map((row) => (
                                <TableRow key={row.id}>
                                    <TableCell>
                                        <CellCode code={row.cell_code} />
                                    </TableCell>
                                    <TableCell>{row.warehouse_name}</TableCell>
                                    {batches && (
                                        <TableCell>
                                            <BatchLabel
                                                batch={row.batch}
                                                fallback={t("batches.none")}
                                            />
                                        </TableCell>
                                    )}
                                    <TableCell className="text-right">
                                        {formatNumber(row.quantity)}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        {formatNumber(row.reserved)}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        {formatNumber(row.available)}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                        <TableFooter>
                            <TableRow>
                                <TableCell colSpan={batches ? 3 : 2}>
                                    {t("warehouse.productStock.total")}
                                </TableCell>
                                <TableCell className="text-right">
                                    {formatNumber(product.total_stock)}
                                </TableCell>
                                <TableCell className="text-right">
                                    {formatNumber(product.total_reserved)}
                                </TableCell>
                                <TableCell className="text-right">
                                    {formatNumber(product.total_available)}
                                </TableCell>
                            </TableRow>
                        </TableFooter>
                    </Table>
                )}
            </CardContent>
        </Card>
    );
}
