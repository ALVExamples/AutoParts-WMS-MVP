import { Link, useNavigate } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { TRACKING_LIST, TRACKING_TYPES } from "shared";
import { toast } from "sonner";
import { catalogApi } from "@/api";
import CheckboxField from "@/components/form/CheckboxField";
import Form from "@/components/form/Form";
import FormRootError from "@/components/form/FormRootError";
import SelectField from "@/components/form/SelectField";
import TextareaField from "@/components/form/TextareaField";
import TextField from "@/components/form/TextField";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { applyServerErrors } from "@/lib/formErrors";
import { productSchema } from "@/lib/schemas";
import CharacteristicsField from "./CharacteristicsField";
import { toFormValues } from "./productForm";
import { useCatalogOptions } from "./useCatalogOptions";

export default function ProductForm({ product }) {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const options = useCatalogOptions();

    const form = useForm({
        resolver: zodResolver(productSchema),
        defaultValues: toFormValues(product),
    });
    const tracking = useWatch({ control: form.control, name: "tracking" });

    const mutation = useMutation({
        mutationFn: (values) =>
            product
                ? catalogApi.products.update(product.id, values)
                : catalogApi.products.create(values),
        onSuccess: (saved) => {
            queryClient.invalidateQueries({ queryKey: ["products"] });
            toast.success(t("products.saved"));
            navigate(`/products/${saved.id}`);
        },
        onError: (error) => applyServerErrors(error, form),
    });

    const selectPlaceholder = t("common.select");

    return (
        <Card>
            <CardContent>
                <Form
                    form={form}
                    onSubmit={(values) => mutation.mutate(values)}
                    className="space-y-6"
                >
                    <div className="grid gap-4 md:grid-cols-2">
                        <TextField name="sku" label={t("products.columns.sku")} autoFocus />
                        <TextField name="name" label={t("products.columns.name")} />
                        <SelectField
                            name="manufacturer"
                            label={t("products.columns.manufacturer")}
                            options={options.manufacturers}
                            placeholder={selectPlaceholder}
                        />
                        <SelectField
                            name="category"
                            label={t("products.columns.category")}
                            options={options.categories}
                            placeholder={selectPlaceholder}
                        />
                        <SelectField
                            name="unit"
                            label={t("products.fields.unit")}
                            options={options.units}
                            placeholder={selectPlaceholder}
                        />
                        <TextField name="barcode" label={t("products.fields.barcode")} />
                        <TextField
                            name="purchase_price"
                            label={t("products.columns.purchasePrice")}
                            inputMode="decimal"
                        />
                        <TextField
                            name="sale_price"
                            label={t("products.columns.salePrice")}
                            inputMode="decimal"
                        />
                        <TextField
                            name="min_stock"
                            label={t("products.fields.minStock")}
                            inputMode="numeric"
                        />
                        <SelectField
                            name="tracking"
                            label={t("batches.tracking")}
                            options={TRACKING_LIST.map((value) => ({
                                value,
                                label: t(`batches.trackingTypes.${value}`),
                            }))}
                        />
                        {tracking === TRACKING_TYPES.EXPIRY && (
                            <TextField
                                name="shelf_life_days"
                                label={t("batches.shelfLife")}
                                inputMode="numeric"
                            />
                        )}
                    </div>
                    <TextareaField
                        name="description"
                        label={t("products.fields.description")}
                        rows={4}
                    />
                    <CharacteristicsField />
                    <CheckboxField name="is_active" label={t("products.status.active")} />
                    <FormRootError />
                    <div className="flex gap-2">
                        <Button type="submit" disabled={mutation.isPending}>
                            {mutation.isPending ? t("common.saving") : t("common.save")}
                        </Button>
                        <Button variant="outline" asChild>
                            <Link to={product ? `/products/${product.id}` : "/products"}>
                                {t("common.cancel")}
                            </Link>
                        </Button>
                    </div>
                </Form>
            </CardContent>
        </Card>
    );
}
