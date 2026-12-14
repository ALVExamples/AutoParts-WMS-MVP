import { useTranslation } from "react-i18next";
import NotSpecified from "@/components/NotSpecified";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { formatNumber } from "@/lib/format";
import CellCode from "@/pages/warehouse/CellCode";
import ActualInput from "./ActualInput";

function Difference({ value }) {
    if (value === null) return <NotSpecified />;
    if (value === 0) return formatNumber(0);
    const className = value < 0 ? "text-destructive" : "text-emerald-600 dark:text-emerald-400";
    return (
        <span className={`font-medium ${className}`}>
            {value > 0 && "+"}
            {formatNumber(value)}
        </span>
    );
}

export default function InventoryLinesTable({ count, lines, editable, emptyText }) {
    if (lines.length === 0) {
        return <p className="text-sm text-muted-foreground">{emptyText}</p>;
    }
    return <LinesTable count={count} lines={lines} editable={editable} />;
}

function LinesTable({ count, lines, editable }) {
    const { t } = useTranslation();

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>{t("warehouse.fields.cell")}</TableHead>
                    <TableHead>{t("products.columns.sku")}</TableHead>
                    <TableHead>{t("products.columns.name")}</TableHead>
                    <TableHead className="text-right">{t("inventory.fields.expected")}</TableHead>
                    <TableHead className="text-right">{t("inventory.fields.actual")}</TableHead>
                    <TableHead className="text-right">{t("inventory.fields.difference")}</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {lines.map((line) => (
                    <TableRow key={line.id}>
                        <TableCell>
                            <CellCode code={line.cell_code} />
                        </TableCell>
                        <TableCell>{line.product_sku}</TableCell>
                        <TableCell>{line.product_name}</TableCell>
                        <TableCell className="text-right">
                            {formatNumber(line.expected)} {line.unit_name}
                        </TableCell>
                        <TableCell className="text-right">
                            {editable ? (
                                <ActualInput
                                    key={`${line.id}-${line.actual}`}
                                    countId={count.id}
                                    line={line}
                                />
                            ) : line.actual === null ? (
                                <NotSpecified />
                            ) : (
                                formatNumber(line.actual)
                            )}
                        </TableCell>
                        <TableCell className="text-right">
                            <Difference value={line.difference} />
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
}
