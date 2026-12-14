export const orderingField = (column) => column.meta?.ordering;

export function orderingToSorting(ordering, columns) {
    if (!ordering) return [];
    const desc = ordering.startsWith("-");
    const field = desc ? ordering.slice(1) : ordering;
    const column = columns.find((item) => orderingField(item) === field);
    return column ? [{ id: column.id ?? column.accessorKey, desc }] : [];
}

export function sortingToOrdering(sorting, columns) {
    const [first] = sorting;
    if (!first) return "";
    const column = columns.find((item) => (item.id ?? item.accessorKey) === first.id);
    const field = column && orderingField(column);
    if (!field) return "";
    return first.desc ? `-${field}` : field;
}
