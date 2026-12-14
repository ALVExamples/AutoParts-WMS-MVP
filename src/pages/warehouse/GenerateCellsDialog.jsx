import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Grid3x3 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cellsCount } from "shared";
import { toast } from "sonner";
import { warehouseApi } from "@/api";
import Form from "@/components/form/Form";
import FormRootError from "@/components/form/FormRootError";
import SelectField from "@/components/form/SelectField";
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
import { formatNumber } from "@/lib/format";
import { cellGenerateSchema } from "@/lib/schemas";
import { useWarehouseOptions } from "./useWarehouseOptions";

const DEFAULT_VALUES = { warehouse: "", zone: "", racks: "1", shelves: "1", positions: "1" };

function GenerateCellsForm({ onDone }) {
    const { t } = useTranslation();
    const queryClient = useQueryClient();
    const warehouses = useWarehouseOptions();
    const form = useForm({
        resolver: zodResolver(cellGenerateSchema),
        defaultValues: {
            ...DEFAULT_VALUES,
            warehouse: warehouses.length === 1 ? warehouses[0].value : "",
        },
    });
    const [racks, shelves, positions] = useWatch({
        control: form.control,
        name: ["racks", "shelves", "positions"],
    });

    const mutation = useMutation({
        mutationFn: (values) => warehouseApi.cells.generate(values),
        onSuccess: ({ created }) => {
            queryClient.invalidateQueries({ queryKey: ["cells"] });
            queryClient.invalidateQueries({ queryKey: ["warehouses"] });
            toast.success(t("warehouse.generate.done", { count: formatNumber(created) }));
            onDone();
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
                <TextField name="zone" label={t("warehouse.fields.zone")} autoFocus />
                <TextField name="racks" label={t("warehouse.generate.racks")} inputMode="numeric" />
                <TextField
                    name="shelves"
                    label={t("warehouse.generate.shelves")}
                    inputMode="numeric"
                />
                <TextField
                    name="positions"
                    label={t("warehouse.generate.positions")}
                    inputMode="numeric"
                />
            </div>
            <p className="text-sm text-muted-foreground" aria-live="polite">
                {t("warehouse.generate.total", {
                    total: formatNumber(cellsCount({ racks, shelves, positions })),
                })}
            </p>
            <FormRootError />
            <DialogFooter>
                <DialogClose asChild>
                    <Button type="button" variant="outline" disabled={mutation.isPending}>
                        {t("common.cancel")}
                    </Button>
                </DialogClose>
                <Button type="submit" disabled={mutation.isPending}>
                    {t("warehouse.generate.submit")}
                </Button>
            </DialogFooter>
        </Form>
    );
}

export default function GenerateCellsDialog() {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <Button variant="outline" onClick={() => setOpen(true)}>
                <Grid3x3 />
                {t("warehouse.generate.open")}
            </Button>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{t("warehouse.generate.title")}</DialogTitle>
                    <DialogDescription>{t("warehouse.generate.description")}</DialogDescription>
                </DialogHeader>
                {open && <GenerateCellsForm onDone={() => setOpen(false)} />}
            </DialogContent>
        </Dialog>
    );
}
