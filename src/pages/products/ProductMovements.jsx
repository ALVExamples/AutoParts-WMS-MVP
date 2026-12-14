import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { documentsApi } from "@/api";
import QueryState from "@/components/QueryState";
import ViewLink from "@/components/ViewLink";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { formatDate, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import DocumentTypeLabel from "@/pages/documents/DocumentTypeLabel";
import CellCode from "@/pages/warehouse/CellCode";

const LIMIT = 20;

export default function ProductMovements({ product }) {
    const { t } = useTranslation();
    const query = useQuery({
        queryKey: ["movements", "product", product.id],
        queryFn: () => documentsApi.movements.list({ product: product.id, page_size: LIMIT }),
    });
    const rows = query.data?.results;

    const renderBody = () => {
        if (!rows) return <QueryState query={query} />;
        if (rows.length === 0) {
            return (
                <p className="text-sm text-muted-foreground">{t("documents.movements.empty")}</p>
            );
        }
        return (
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>{t("documents.fields.date")}</TableHead>
                        <TableHead>{t("documents.fields.document")}</TableHead>
                        <TableHead>{t("warehouse.fields.cell")}</TableHead>
                        <TableHead className="text-right">
                            {t("documents.movements.delta")}
                        </TableHead>
                        <TableHead className="text-right">
                            {t("documents.movements.balance")}
                        </TableHead>
                        <TableHead className="sticky right-0 bg-card text-right">
                            {t("references.actions")}
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {rows.map((row) => (
                        <TableRow key={row.id}>
                            <TableCell>{formatDate(row.created_at)}</TableCell>
                            <TableCell>
                                <Link to={`/documents/${row.document}`} className="hover:underline">
                                    {row.document_number}
                                </Link>{" "}
                                <span className="text-muted-foreground">
                                    <DocumentTypeLabel type={row.document_type} />
                                </span>
                            </TableCell>
                            <TableCell>
                                <CellCode code={row.cell_code} /> · {row.warehouse_name}
                            </TableCell>
                            <TableCell
                                className={cn(
                                    "text-right font-medium",
                                    row.delta > 0 ? "text-emerald-600" : "text-destructive",
                                )}
                            >
                                {row.delta > 0 ? "+" : "-"}
                                {formatNumber(Math.abs(row.delta))}
                            </TableCell>
                            <TableCell className="text-right">
                                {formatNumber(row.balance_after)}
                            </TableCell>
                            <TableCell className="sticky right-0 bg-card text-right">
                                <ViewLink
                                    to={`/documents/${row.document}`}
                                    name={row.document_number}
                                />
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        );
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t("documents.movements.title")}</CardTitle>
            </CardHeader>
            <CardContent>{renderBody()}</CardContent>
        </Card>
    );
}
