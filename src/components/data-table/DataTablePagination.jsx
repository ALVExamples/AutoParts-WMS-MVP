import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { PAGE_SIZES } from "@/hooks/useListParams";
import { formatNumber } from "@/lib/format";

export default function DataTablePagination({ table, rowCount }) {
    const { t } = useTranslation();
    const { pageIndex, pageSize } = table.state.pagination;
    const pageCount = Math.max(table.getPageCount(), 1);
    const from = rowCount === 0 ? 0 : pageIndex * pageSize + 1;
    const to = Math.min((pageIndex + 1) * pageSize, rowCount);

    return (
        <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
            <p className="text-muted-foreground">
                {t("table.showing", {
                    from: formatNumber(from),
                    to: formatNumber(to),
                    count: formatNumber(rowCount),
                })}
            </p>
            <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                    <span id="page-size-label">{t("table.rowsPerPage")}</span>
                    <Select
                        value={String(pageSize)}
                        onValueChange={(value) => table.setPageSize(Number(value))}
                    >
                        <SelectTrigger size="sm" aria-labelledby="page-size-label">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {PAGE_SIZES.map((size) => (
                                <SelectItem key={size} value={String(size)}>
                                    {size}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <span>{t("table.page", { page: pageIndex + 1, pages: pageCount })}</span>
                <div className="flex items-center gap-1">
                    <Button
                        variant="outline"
                        size="icon-sm"
                        aria-label={t("table.firstPage")}
                        disabled={!table.getCanPreviousPage()}
                        onClick={() => table.firstPage()}
                    >
                        <ChevronsLeft />
                    </Button>
                    <Button
                        variant="outline"
                        size="icon-sm"
                        aria-label={t("table.previousPage")}
                        disabled={!table.getCanPreviousPage()}
                        onClick={() => table.previousPage()}
                    >
                        <ChevronLeft />
                    </Button>
                    <Button
                        variant="outline"
                        size="icon-sm"
                        aria-label={t("table.nextPage")}
                        disabled={!table.getCanNextPage()}
                        onClick={() => table.nextPage()}
                    >
                        <ChevronRight />
                    </Button>
                    <Button
                        variant="outline"
                        size="icon-sm"
                        aria-label={t("table.lastPage")}
                        disabled={!table.getCanNextPage()}
                        onClick={() => table.lastPage()}
                    >
                        <ChevronsRight />
                    </Button>
                </div>
            </div>
        </div>
    );
}
