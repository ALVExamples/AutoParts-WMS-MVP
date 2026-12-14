import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Ban, CircleCheck, Pencil, Printer, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { DOCUMENT_STATUSES } from "shared";
import { toast } from "sonner";
import { documentsApi } from "@/api";
import Can from "@/auth/Can";
import ConfirmDialog from "@/components/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/errors";
import { documentKey } from "./useDocument";

export default function DocumentActions({ document }) {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [confirm, setConfirm] = useState(null);
    const isDraft = document.status === DOCUMENT_STATUSES.DRAFT;

    const run = useMutation({
        mutationFn: (action) => {
            const api = documentsApi.documents;
            if (action === "post") return api.post(document.id);
            if (action === "cancel") return api.cancel(document.id);
            return api.remove(document.id);
        },
        onSuccess: (data, action) => {
            setConfirm(null);
            queryClient.invalidateQueries({ queryKey: ["documents", "list"] });
            if (action === "delete") {
                queryClient.removeQueries({ queryKey: documentKey(document.id) });
                toast.success(t("documents.deleted"));
                navigate("/documents", { replace: true });
                return;
            }
            queryClient.setQueryData(documentKey(document.id), data);
            if (action === "post") {
                queryClient.invalidateQueries({ queryKey: ["stock"] });
                queryClient.invalidateQueries({ queryKey: ["products"] });
                queryClient.invalidateQueries({ queryKey: ["movements"] });
            }
            toast.success(t(action === "post" ? "documents.posted" : "documents.cancelled"));
        },
        onError: (error) => {
            setConfirm(null);
            toast.error(getErrorMessage(error));
        },
    });

    const dialogs = {
        post: {
            title: t("documents.confirmPost"),
            confirmLabel: t("documents.post"),
            destructive: false,
        },
        cancel: { title: t("documents.confirmCancel"), confirmLabel: t("documents.cancel") },
        delete: { title: t("documents.confirmDelete"), confirmLabel: t("common.delete") },
    };

    return (
        <div className="flex flex-wrap gap-2">
            <Button variant="outline" asChild>
                <Link to={`/documents/${document.id}/print`}>
                    <Printer />
                    {t("documents.print")}
                </Link>
            </Button>
            {isDraft && (
                <Can action="documents.edit">
                    <Button variant="outline" asChild>
                        <Link to={`/documents/${document.id}/edit`}>
                            <Pencil />
                            {t("products.edit")}
                        </Link>
                    </Button>
                    <Button onClick={() => setConfirm("post")}>
                        <CircleCheck />
                        {t("documents.post")}
                    </Button>
                    <Button variant="outline" onClick={() => setConfirm("cancel")}>
                        <Ban />
                        {t("documents.cancel")}
                    </Button>
                    <Button variant="destructive" onClick={() => setConfirm("delete")}>
                        <Trash2 />
                        {t("common.delete")}
                    </Button>
                </Can>
            )}
            <ConfirmDialog
                open={confirm !== null}
                onOpenChange={(open) => !open && setConfirm(null)}
                title={dialogs[confirm]?.title}
                description={t("documents.confirmDescription", { number: document.number })}
                confirmLabel={dialogs[confirm]?.confirmLabel}
                destructive={dialogs[confirm]?.destructive ?? true}
                pending={run.isPending}
                onConfirm={() => run.mutate(confirm)}
            />
        </div>
    );
}
