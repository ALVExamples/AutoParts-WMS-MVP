import { useMemo, useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import Can from "@/auth/Can";
import ConfirmDialog from "@/components/ConfirmDialog";
import DataTable from "@/components/data-table/DataTable";
import DataTableSearch from "@/components/data-table/DataTableSearch";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useListParams } from "@/hooks/useListParams";
import { getErrorMessage } from "@/lib/errors";
import ReferenceForm from "./ReferenceForm";
import RowActions from "./RowActions";

const defaultLabel = (item) => item.name;

export default function ReferencePage({ config, filters, toolbar }) {
    const { t } = useTranslation();
    const queryClient = useQueryClient();
    const editPermission = config.editPermission ?? "catalog.edit";
    const itemLabel = config.itemLabel ?? defaultLabel;
    const { ExtraActions, deletable = true } = config;
    const params = useListParams({ defaultOrdering: config.defaultOrdering ?? "name" });
    const [editing, setEditing] = useState(null);
    const [deleting, setDeleting] = useState(null);

    const query = useQuery({
        queryKey: [config.key, "list", params.apiParams],
        queryFn: () => config.resource.list(params.apiParams),
        placeholderData: keepPreviousData,
    });

    const remove = useMutation({
        mutationFn: (item) => config.resource.remove(item.id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [config.key] });
            toast.success(t("references.deleted"));
            setDeleting(null);
        },
        onError: (error) => {
            setDeleting(null);
            toast.error(getErrorMessage(error));
        },
    });

    const columns = useMemo(
        () => [
            ...config.columns,
            {
                id: "actions",
                cell: ({ row }) => (
                    <RowActions
                        item={row.original}
                        label={itemLabel(row.original)}
                        onEdit={(item) => setEditing({ item })}
                        onDelete={deletable ? setDeleting : undefined}
                    >
                        {ExtraActions && <ExtraActions item={row.original} />}
                    </RowActions>
                ),
                meta: {
                    labelKey: "references.actions",
                    align: "right",
                    permission: editPermission,
                },
            },
        ],
        [config.columns, editPermission, itemLabel, ExtraActions, deletable],
    );

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
                <DataTableSearch
                    value={params.search}
                    onChange={params.setSearch}
                    placeholder={t("references.searchPlaceholder")}
                />
                {filters?.(params)}
                <Can action={editPermission}>
                    <div className="ml-auto flex gap-2">
                        {toolbar}
                        <Button onClick={() => setEditing({ item: null })}>
                            <Plus />
                            {t(`${config.labels}.add`)}
                        </Button>
                    </div>
                </Can>
            </div>
            <DataTable columns={columns} query={query} params={params} />

            <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
                <DialogContent aria-describedby={undefined}>
                    <DialogHeader>
                        <DialogTitle>
                            {t(`${config.labels}.${editing?.item ? "editTitle" : "newTitle"}`)}
                        </DialogTitle>
                    </DialogHeader>
                    {editing && (
                        <ReferenceForm
                            config={config}
                            item={editing.item}
                            onSaved={() => setEditing(null)}
                        />
                    )}
                </DialogContent>
            </Dialog>

            <ConfirmDialog
                open={deleting !== null}
                onOpenChange={(open) => !open && setDeleting(null)}
                title={t("references.deleteTitle")}
                description={t("references.deleteDescription", {
                    name: deleting ? itemLabel(deleting) : "",
                })}
                pending={remove.isPending}
                onConfirm={() => remove.mutate(deleting)}
            />
        </div>
    );
}
