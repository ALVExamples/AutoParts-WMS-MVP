import { Link, useNavigate } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { CUSTOMER_DOCUMENT_TYPES, CUSTOMER_REQUIRED_TYPES, SUPPLIER_DOCUMENT_TYPES } from "shared";
import { toast } from "sonner";
import { documentsApi } from "@/api";
import Form from "@/components/form/Form";
import FormRootError from "@/components/form/FormRootError";
import SelectField from "@/components/form/SelectField";
import TextareaField from "@/components/form/TextareaField";
import TextField from "@/components/form/TextField";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getErrorMessage } from "@/lib/errors";
import { applyServerErrors } from "@/lib/formErrors";
import { documentSchema } from "@/lib/schemas";
import DocumentLine from "./DocumentLine";
import { emptyLine, toFormValues } from "./documentForm";
import { useCellOptions, useCustomerOptions, useSupplierOptions } from "./useReferenceOptions";
import { usePriceVisibility } from "./usePriceVisibility";

export default function DocumentForm({ type, document }) {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const withSupplier = SUPPLIER_DOCUMENT_TYPES.includes(type);
    const withCustomer = CUSTOMER_DOCUMENT_TYPES.includes(type);
    const suppliers = useSupplierOptions(withSupplier);
    const customers = useCustomerOptions(withCustomer);
    const cells = useCellOptions();
    const showPrice = usePriceVisibility(type);

    const form = useForm({
        resolver: zodResolver(documentSchema),
        defaultValues: toFormValues(type, document),
    });
    const lines = useFieldArray({ control: form.control, name: "items" });

    const mutation = useMutation({
        mutationFn: async ({ values, post }) => {
            const saved = document
                ? await documentsApi.documents.update(document.id, values)
                : await documentsApi.documents.create(values);
            if (!post) return { saved };
            try {
                return { saved: await documentsApi.documents.post(saved.id), posted: true };
            } catch (postError) {
                return { saved, postError };
            }
        },
        onSuccess: ({ saved, posted, postError }) => {
            queryClient.invalidateQueries({ queryKey: ["documents"] });
            if (posted) {
                queryClient.invalidateQueries({ queryKey: ["stock"] });
                queryClient.invalidateQueries({ queryKey: ["products"] });
                queryClient.invalidateQueries({ queryKey: ["movements"] });
            }
            if (postError) {
                toast.error(getErrorMessage(postError));
            } else {
                toast.success(t(posted ? "documents.posted" : "documents.saved"));
            }
            navigate(`/documents/${saved.id}`);
        },
        onError: (error) => applyServerErrors(error, form),
    });

    const save = (post) => form.handleSubmit((values) => mutation.mutate({ values, post }));
    const customerOptions = CUSTOMER_REQUIRED_TYPES.includes(type)
        ? customers
        : [{ value: "", label: t("common.notSpecified") }, ...customers];

    return (
        <Form
            form={form}
            onSubmit={(values) => mutation.mutate({ values, post: false })}
            className="space-y-4"
        >
            <Card>
                <CardContent className="grid gap-4 md:grid-cols-3">
                    <TextField name="date" label={t("documents.fields.date")} type="date" />
                    {withSupplier && (
                        <SelectField
                            name="supplier"
                            label={t("documents.fields.supplier")}
                            options={suppliers}
                            placeholder={t("common.select")}
                        />
                    )}
                    {withCustomer && (
                        <SelectField
                            name="customer"
                            label={t("documents.fields.customer")}
                            options={customerOptions}
                            placeholder={t("common.select")}
                        />
                    )}
                    <div className="md:col-span-3">
                        <TextareaField
                            name="comment"
                            label={t("documents.fields.comment")}
                            rows={2}
                        />
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>{t("documents.lines")}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    {lines.fields.map((line, index) => (
                        <DocumentLine
                            key={line.id}
                            index={index}
                            type={type}
                            cells={cells}
                            showPrice={showPrice}
                            canRemove={lines.fields.length > 1}
                            onRemove={() => lines.remove(index)}
                        />
                    ))}
                    {form.formState.errors.items?.root?.message && (
                        <p className="text-sm text-destructive">
                            {t(form.formState.errors.items.root.message)}
                        </p>
                    )}
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => lines.append(emptyLine())}
                    >
                        <Plus />
                        {t("documents.addLine")}
                    </Button>
                </CardContent>
            </Card>

            <FormRootError />
            <div className="flex flex-wrap gap-2">
                <Button type="submit" variant="outline" disabled={mutation.isPending}>
                    {t("documents.saveDraft")}
                </Button>
                <Button type="button" disabled={mutation.isPending} onClick={save(true)}>
                    {t("documents.saveAndPost")}
                </Button>
                <Button variant="ghost" asChild>
                    <Link to={document ? `/documents/${document.id}` : "/documents"}>
                        {t("common.cancel")}
                    </Link>
                </Button>
            </div>
        </Form>
    );
}
