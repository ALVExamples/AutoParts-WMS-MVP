import { useTranslation } from "react-i18next";
import { isTransfer } from "shared";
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
import { formatNumber, formatPrice } from "@/lib/format";
import CellCode from "@/pages/warehouse/CellCode";

const WRAPPED = "min-w-28 whitespace-normal print:min-w-0";

const itemBatch = (item) => item.batch ?? (item.expiry_date || item.dot_code ? item : null);

export default function DocumentItemsTable({ document, showPrice }) {
    const { t } = useTranslation();
    const transfer = isTransfer(document.type);

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>{t("documents.fields.lineNumber")}</TableHead>
                    <TableHead>{t("products.columns.sku")}</TableHead>
                    <TableHead>{t("products.columns.name")}</TableHead>
                    <TableHead>
                        {t(transfer ? "documents.fields.fromCell" : "warehouse.fields.cell")}
                    </TableHead>
                    {transfer && <TableHead>{t("documents.fields.toCell")}</TableHead>}
                    <TableHead className="text-right">{t("warehouse.fields.quantity")}</TableHead>
                    {showPrice && (
                        <>
                            <TableHead className="text-right">
                                {t("documents.fields.price")}
                            </TableHead>
                            <TableHead className="text-right">
                                {t("documents.fields.amount")}
                            </TableHead>
                        </>
                    )}
                </TableRow>
            </TableHeader>
            <TableBody>
                {document.items.map((item, index) => (
                    <TableRow key={item.id}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>{item.product_sku}</TableCell>
                        <TableCell className={WRAPPED}>
                            {item.product_name}
                            {itemBatch(item) && (
                                <p className="text-xs text-muted-foreground">
                                    <BatchLabel batch={itemBatch(item)} />
                                </p>
                            )}
                        </TableCell>
                        <TableCell className={WRAPPED}>
                            <CellCode code={item.cell_code} /> · {item.warehouse_name}
                        </TableCell>
                        {transfer && (
                            <TableCell className={WRAPPED}>
                                <CellCode code={item.target_cell_code} /> ·{" "}
                                {item.target_warehouse_name}
                            </TableCell>
                        )}
                        <TableCell className="text-right">
                            {formatNumber(item.quantity)} {item.unit_name}
                        </TableCell>
                        {showPrice && (
                            <>
                                <TableCell className="text-right">
                                    {formatPrice(item.price)}
                                </TableCell>
                                <TableCell className="text-right">
                                    {formatPrice(item.amount)}
                                </TableCell>
                            </>
                        )}
                    </TableRow>
                ))}
            </TableBody>
            <TableFooter>
                <TableRow>
                    <TableCell colSpan={transfer ? 5 : 4}>
                        {t("warehouse.productStock.total")}
                    </TableCell>
                    <TableCell className="text-right">
                        {formatNumber(document.total_quantity)}
                    </TableCell>
                    {showPrice && (
                        <>
                            <TableCell />
                            <TableCell className="text-right">
                                {formatPrice(document.total_amount)}
                            </TableCell>
                        </>
                    )}
                </TableRow>
            </TableFooter>
        </Table>
    );
}
