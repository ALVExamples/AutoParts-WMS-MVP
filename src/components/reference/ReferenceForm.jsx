import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import Form from "@/components/form/Form";
import FormRootError from "@/components/form/FormRootError";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogFooter } from "@/components/ui/dialog";
import { applyServerErrors } from "@/lib/formErrors";

export default function ReferenceForm({ config, item, onSaved }) {
    const { t } = useTranslation();
    const queryClient = useQueryClient();
    const { Fields } = config;
    const schema = item ? config.schema : (config.createSchema ?? config.schema);

    const form = useForm({
        resolver: zodResolver(schema),
        defaultValues: config.toFormValues(item),
    });

    const mutation = useMutation({
        mutationFn: (values) =>
            item ? config.resource.update(item.id, values) : config.resource.create(values),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [config.key] });
            toast.success(t("references.saved"));
            onSaved();
        },
        onError: (error) => applyServerErrors(error, form),
    });

    return (
        <Form form={form} onSubmit={(values) => mutation.mutate(values)} className="space-y-4">
            <Fields item={item} />
            <FormRootError />
            <DialogFooter>
                <DialogClose asChild>
                    <Button type="button" variant="outline" disabled={mutation.isPending}>
                        {t("common.cancel")}
                    </Button>
                </DialogClose>
                <Button type="submit" disabled={mutation.isPending}>
                    {mutation.isPending ? t("common.saving") : t("common.save")}
                </Button>
            </DialogFooter>
        </Form>
    );
}
