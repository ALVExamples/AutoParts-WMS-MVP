import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Ban, CheckCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { inventoryApi } from "@/api";
import Can from "@/auth/Can";
import ConfirmDialog from "@/components/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/errors";
import { formatNumber } from "@/lib/format";
import { inventoryKey } from "./useInventory";

export default function InventoryActions({ count }) {
    const { t } = useTranslation();
    const queryClient = useQueryClient();
    const [confirm, setConfirm] = useState(null);
    const uncounted = count.lines_count - count.counted_count;

    const run = useMutation({
        mutationFn: (action) => inventoryApi.inventory[action](count.id),
        onSuccess: (data, action) => {
            setConfirm(null);
            queryClient.setQueryData(inventoryKey(count.id), data);
            queryClient.invalidateQueries({ queryKey: ["inventory", "list"] });
            if (action === "complete") {
                for (const key of ["stock", "products", "documents", "movements"]) {
                    queryClient.invalidateQueries({ queryKey: [key] });
                }
            }
            toast.success(t(`inventory.done.${action}`));
        },
        onError: (error) => {
            setConfirm(null);
            toast.error(getErrorMessage(error));
        },
    });

    const dialogs = {
        complete: {
            title: t("inventory.completeTitle"),
            label: t("inventory.complete"),
            description: t("inventory.completeDescription", {
                shortage: formatNumber(count.summary.shortage),
                surplus: formatNumber(count.summary.surplus),
            }),
            destructive: false,
        },
        cancel: {
            title: t("inventory.cancelTitle"),
            label: t("inventory.cancel"),
            description: t("inventory.cancelDescription", { number: count.number }),
            destructive: true,
        },
    };

    return (
        <Can action="inventory.manage">
            <div className="flex flex-wrap gap-2">
                <Button
                    onClick={() => setConfirm("complete")}
                    disabled={uncounted > 0}
                    title={
                        uncounted > 0
                            ? t("inventory.uncounted", { count: formatNumber(uncounted) })
                            : undefined
                    }
                >
                    <CheckCheck />
                    {t("inventory.complete")}
                </Button>
                <Button variant="outline" onClick={() => setConfirm("cancel")}>
                    <Ban />
                    {t("inventory.cancel")}
                </Button>
                <ConfirmDialog
                    open={confirm !== null}
                    onOpenChange={(open) => !open && setConfirm(null)}
                    title={dialogs[confirm]?.title}
                    description={dialogs[confirm]?.description}
                    confirmLabel={dialogs[confirm]?.label}
                    destructive={dialogs[confirm]?.destructive}
                    pending={run.isPending}
                    onConfirm={() => run.mutate(confirm)}
                />
            </div>
        </Can>
    );
}
