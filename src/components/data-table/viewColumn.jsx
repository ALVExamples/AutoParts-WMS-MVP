import ViewLink from "@/components/ViewLink";

export const viewColumn = (getPath, getName) => ({
    id: "view",
    cell: ({ row }) => <ViewLink to={getPath(row.original)} name={getName(row.original)} />,
    meta: { labelKey: "references.actions", align: "right", pinned: true },
});
