import { useEffect, useMemo } from "react";
import {
    rowPaginationFeature,
    rowSortingFeature,
    tableFeatures,
    useTable,
} from "@tanstack/react-table";
import { useTranslation } from "react-i18next";
import { useCan } from "@/auth/useAuth";
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { getErrorMessage } from "@/lib/errors";
import { cn } from "@/lib/utils";
import DataTablePagination from "./DataTablePagination";
import SortableHeader from "./SortableHeader";
import { orderingToSorting, sortingToOrdering } from "./sorting";

const features = tableFeatures({ rowSortingFeature, rowPaginationFeature });
const EMPTY_ROWS = [];
const ARIA_SORT = { asc: "ascending", desc: "descending" };

const resolve = (updater, current) => (typeof updater === "function" ? updater(current) : updater);
const cellClass = ({ columnDef: { meta } }) =>
    cn(meta?.align === "right" && "text-right", meta?.pinned && "sticky right-0 bg-background");

export default function DataTable({ columns, query, params, skeletonRows = 5 }) {
    const { t } = useTranslation();
    const can = useCan();

    const visibleColumns = useMemo(
        () =>
            columns
                .filter((column) => !column.meta?.permission || can(column.meta.permission))
                .map((column) => ({ ...column, enableSorting: Boolean(column.meta?.ordering) })),
        [columns, can],
    );

    const sorting = useMemo(
        () => orderingToSorting(params.ordering, visibleColumns),
        [params.ordering, visibleColumns],
    );
    const pagination = useMemo(
        () => ({ pageIndex: params.page - 1, pageSize: params.pageSize }),
        [params.page, params.pageSize],
    );
    const rowCount = query.data?.count ?? 0;

    const table = useTable({
        features,
        columns: visibleColumns,
        data: query.data?.results ?? EMPTY_ROWS,
        rowCount,
        manualSorting: true,
        manualPagination: true,
        enableMultiSort: false,
        sortDescFirst: false,
        state: { sorting, pagination },
        onSortingChange: (updater) =>
            params.setOrdering(sortingToOrdering(resolve(updater, sorting), visibleColumns)),
        onPaginationChange: (updater) => {
            const next = resolve(updater, pagination);
            if (next.pageSize !== pagination.pageSize) {
                params.setPageSize(next.pageSize);
            } else {
                params.setPage(next.pageIndex + 1);
            }
        },
    });

    const pageOutOfRange = query.error?.response?.status === 404 && params.page > 1;
    useEffect(() => {
        if (pageOutOfRange) params.setPage(1);
    }, [pageOutOfRange, params]);

    const columnCount = visibleColumns.length;
    const rows = table.getRowModel().rows;

    const renderBody = () => {
        if (query.isPending) {
            return Array.from({ length: skeletonRows }, (_, index) => (
                <TableRow key={index}>
                    {visibleColumns.map((column, cellIndex) => (
                        <TableCell key={cellIndex}>
                            <div className="h-4 animate-pulse rounded bg-muted" />
                        </TableCell>
                    ))}
                </TableRow>
            ));
        }

        if (query.isError && !query.data) {
            return (
                <TableRow>
                    <TableCell colSpan={columnCount} className="h-24 text-center">
                        <div role="alert" className="flex flex-col items-center gap-2">
                            <span className="text-destructive">{getErrorMessage(query.error)}</span>
                            <Button variant="outline" size="sm" onClick={() => query.refetch()}>
                                {t("table.retry")}
                            </Button>
                        </div>
                    </TableCell>
                </TableRow>
            );
        }

        if (rows.length === 0) {
            return (
                <TableRow>
                    <TableCell
                        colSpan={columnCount}
                        className="h-24 text-center text-muted-foreground"
                    >
                        {t("table.empty")}
                    </TableCell>
                </TableRow>
            );
        }

        return rows.map((row) => (
            <TableRow key={row.id}>
                {row.getAllCells().map((cell) => (
                    <TableCell key={cell.id} className={cellClass(cell.column)}>
                        <table.FlexRender cell={cell} />
                    </TableCell>
                ))}
            </TableRow>
        ));
    };

    return (
        <div className="space-y-4">
            <div className="rounded-lg border bg-background">
                <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((group) => (
                            <TableRow key={group.id}>
                                {group.headers.map((header) => (
                                    <TableHead
                                        key={header.id}
                                        className={cellClass(header.column)}
                                        aria-sort={
                                            header.column.getCanSort()
                                                ? (ARIA_SORT[header.column.getIsSorted()] ?? "none")
                                                : undefined
                                        }
                                    >
                                        <SortableHeader
                                            column={header.column}
                                            label={t(header.column.columnDef.meta?.labelKey ?? "")}
                                        />
                                    </TableHead>
                                ))}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody
                        aria-busy={query.isFetching}
                        className={cn(query.isFetching && !query.isPending && "opacity-60")}
                    >
                        {renderBody()}
                    </TableBody>
                </Table>
            </div>
            {query.data && <DataTablePagination table={table} rowCount={rowCount} />}
        </div>
    );
}
