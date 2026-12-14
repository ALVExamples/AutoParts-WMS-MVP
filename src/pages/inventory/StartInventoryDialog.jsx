import { useState } from "react";
import { useNavigate } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ClipboardCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { inventoryApi } from "@/api";
import Form from "@/components/form/Form";
import FormRootError from "@/components/form/FormRootError";
import SelectField from "@/components/form/SelectField";
import TextareaField from "@/components/form/TextareaField";
import TextField from "@/components/form/TextField";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { applyServerErrors } from "@/lib/formErrors";
import { inventoryStartSchema } from "@/lib/schemas";
import { useWarehouseOptions } from "@/pages/warehouse/useWarehouseOptions";
import { inventoryKey } from "./useInventory";

function StartForm() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const warehouses = useWarehouseOptions();
    const form = useForm({
        resolver: zodResolver(inventoryStartSchema),
        defaultValues: {
            warehouse: warehouses.length === 1 ? warehouses[0].value : "",
            zone: "",
            comment: "",
        },
    });

    const mutation = useMutation({
        mutationFn: (values) => inventoryApi.inventory.start(values),
        onSuccess: (count) => {
            queryClient.invalidateQueries({ queryKey: ["inventory", "list"] });
            queryClient.setQueryData(inventoryKey(count.id), count);
            toast.success(t("inventory.started"));
            navigate(`/inventory/${count.id}`);
        },
        onError: (error) => applyServerErrors(error, form),
    });

    return (
        <Form form={form} onSubmit={(values) => mutation.mutate(values)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
                <SelectField
                    name="warehouse"
                    label={t("warehouse.fields.warehouse")}
                    options={warehouses}
                    placeholder={t("common.select")}
                />
                <TextField name="zone" label={t("warehouse.fields.zone")} />
            </div>
            <TextareaField name="comment" label={t("inventory.fields.comment")} rows={2} />
            <FormRootError />
            <DialogFooter>
                <DialogClose asChild>
                    <Button type="button" variant="outline" disabled={mutation.isPending}>
                        {t("common.cancel")}
                    </Button>
                </DialogClose>
                <Button type="submit" disabled={mutation.isPending}>
                    {t("inventory.start")}
                </Button>
            </DialogFooter>
        </Form>
    );
}

export default function StartInventoryDialog() {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <Button onClick={() => setOpen(true)}>
                <ClipboardCheck />
                {t("inventory.new")}
            </Button>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{t("inventory.new")}</DialogTitle>
                    <DialogDescription>{t("inventory.startDescription")}</DialogDescription>
                </DialogHeader>
                {open && <StartForm />}
            </DialogContent>
        </Dialog>
    );
}
