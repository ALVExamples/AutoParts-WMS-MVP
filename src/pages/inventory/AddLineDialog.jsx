import { useId, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { get, useController, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { inventoryApi, warehouseApi } from "@/api";
import FieldError from "@/components/form/FieldError";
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
import { Label } from "@/components/ui/label";
import { applyServerErrors } from "@/lib/formErrors";
import { inventoryLineSchema } from "@/lib/schemas";
import { productLabel } from "@/pages/documents/documentForm";
import ProductPicker from "@/pages/documents/ProductPicker";
import { inventoryKey } from "./useInventory";

const NO_OPTIONS = [];

function useAreaCells(count) {
    const query = useQuery({
        queryKey: ["cells", "options", count.warehouse, count.zone],
        queryFn: () =>
            warehouseApi.cells.list({
                warehouse: count.warehouse,
                is_active: true,
                page_size: 1000,
                ...(count.zone && { zone: count.zone }),
            }),
        select: (data) =>
            data.results.map((cell) => ({ value: String(cell.id), label: cell.code })),
    });
    return query.data ?? NO_OPTIONS;
}

function AddLineForm({ count, onDone }) {
    const { t } = useTranslation();
    const id = useId();
    const queryClient = useQueryClient();
    const cells = useAreaCells(count);
    const [label, setLabel] = useState("");
    const form = useForm({
        resolver: zodResolver(inventoryLineSchema),
        defaultValues: { product: "", cell: "", actual: "" },
    });
    const { field } = useController({ name: "product", control: form.control });
    const productError = get(form.formState.errors, "product");

    const mutation = useMutation({
        mutationFn: (values) => inventoryApi.inventory.addLine(count.id, values),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: inventoryKey(count.id) });
            toast.success(t("inventory.lineAdded"));
            onDone();
        },
        onError: (error) => applyServerErrors(error, form),
    });

    const selectProduct = (product) => {
        field.onChange(String(product.id));
        setLabel(productLabel(product));
    };

    return (
        <Form form={form} onSubmit={(values) => mutation.mutate(values)} className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor={id}>{t("documents.fields.product")}</Label>
                <ProductPicker
                    id={id}
                    displayValue={label}
                    onSelect={selectProduct}
                    onBlur={field.onBlur}
                    invalid={Boolean(productError)}
                    describedBy={productError ? `${id}-error` : undefined}
                />
                <FieldError id={`${id}-error`} error={productError} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
                <SelectField
                    name="cell"
                    label={t("warehouse.fields.cell")}
                    options={cells}
                    placeholder={t("common.select")}
                />
                <TextField name="actual" label={t("inventory.fields.actual")} inputMode="numeric" />
            </div>
            <FormRootError />
            <DialogFooter>
                <DialogClose asChild>
                    <Button type="button" variant="outline" disabled={mutation.isPending}>
                        {t("common.cancel")}
                    </Button>
                </DialogClose>
                <Button type="submit" disabled={mutation.isPending}>
                    {t("inventory.addLine")}
                </Button>
            </DialogFooter>
        </Form>
    );
}

export default function AddLineDialog({ count }) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <Button variant="outline" onClick={() => setOpen(true)}>
                <Plus />
                {t("inventory.addLine")}
            </Button>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{t("inventory.addLine")}</DialogTitle>
                    <DialogDescription>{t("inventory.addLineDescription")}</DialogDescription>
                </DialogHeader>
                {open && <AddLineForm count={count} onDone={() => setOpen(false)} />}
            </DialogContent>
        </Dialog>
    );
}
