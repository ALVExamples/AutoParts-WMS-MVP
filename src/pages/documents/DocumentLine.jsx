import { useId } from "react";
import { get, useController, useFormContext, useWatch } from "react-hook-form";
import { Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { TRACKING_TYPES, isIncoming, isTransfer } from "shared";
import FieldError from "@/components/form/FieldError";
import SelectField from "@/components/form/SelectField";
import TextField from "@/components/form/TextField";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { defaultPrice, productLabel } from "./documentForm";
import ProductPicker from "./ProductPicker";

export default function DocumentLine({ index, type, cells, showPrice, canRemove, onRemove }) {
    const { t } = useTranslation();
    const id = useId();
    const name = (field) => `items.${index}.${field}`;
    const { control, setValue, getValues, formState } = useFormContext();
    const { field } = useController({ name: name("product"), control });
    const [label, quantity, price, tracking] = useWatch({
        control,
        name: [name("product_label"), name("quantity"), name("price"), name("tracking")],
    });
    const batchField = isIncoming(type) && tracking !== TRACKING_TYPES.NONE;
    const productError = get(formState.errors, name("product"));
    const errorId = `${id}-error`;
    const amount = Number(quantity) * Number(price);

    const selectProduct = (product) => {
        field.onChange(String(product.id));
        setValue(name("product_label"), productLabel(product));
        setValue(name("tracking"), product.tracking ?? TRACKING_TYPES.NONE);
        if (showPrice && !getValues(name("price"))) {
            setValue(name("price"), String(defaultPrice(type, product)));
        }
    };

    return (
        <fieldset className="grid gap-3 rounded-lg border p-4 md:grid-cols-12">
            <legend className="px-1 text-sm text-muted-foreground">
                {t("documents.line", { number: index + 1 })}
            </legend>
            <div className={cn("space-y-2", isTransfer(type) ? "md:col-span-4" : "md:col-span-5")}>
                <Label htmlFor={id}>{t("documents.fields.product")}</Label>
                <ProductPicker
                    id={id}
                    displayValue={label}
                    onSelect={selectProduct}
                    onBlur={field.onBlur}
                    invalid={Boolean(productError)}
                    describedBy={productError ? errorId : undefined}
                />
                <FieldError id={errorId} error={productError} />
            </div>
            <div className={isTransfer(type) ? "md:col-span-2" : "md:col-span-3"}>
                <SelectField
                    name={name("cell")}
                    label={t(
                        isTransfer(type) ? "documents.fields.fromCell" : "warehouse.fields.cell",
                    )}
                    options={cells}
                    placeholder={t("common.select")}
                />
            </div>
            {isTransfer(type) && (
                <div className="md:col-span-2">
                    <SelectField
                        name={name("target_cell")}
                        label={t("documents.fields.toCell")}
                        options={cells}
                        placeholder={t("common.select")}
                    />
                </div>
            )}
            <div className="md:col-span-1">
                <TextField
                    name={name("quantity")}
                    label={t("warehouse.fields.quantity")}
                    inputMode="numeric"
                />
            </div>
            {showPrice && (
                <div className="md:col-span-2">
                    <TextField
                        name={name("price")}
                        label={t("documents.fields.price")}
                        inputMode="decimal"
                    />
                    {Number.isFinite(amount) && amount > 0 && (
                        <p className="mt-1 text-xs text-muted-foreground">
                            {t("documents.fields.amount")}: {formatPrice(amount)}
                        </p>
                    )}
                </div>
            )}
            {batchField && tracking === TRACKING_TYPES.EXPIRY && (
                <div className="md:col-span-3">
                    <TextField
                        name={name("expiry_date")}
                        label={t("batches.expiryDate")}
                        type="date"
                    />
                </div>
            )}
            {batchField && tracking === TRACKING_TYPES.DOT && (
                <div className="md:col-span-3">
                    <TextField
                        name={name("dot_code")}
                        label={t("batches.dotCode")}
                        inputMode="numeric"
                        maxLength={4}
                        placeholder="2523"
                    />
                    <p className="mt-1 text-xs text-muted-foreground">{t("batches.dotHint")}</p>
                </div>
            )}
            <div className="flex items-end md:col-span-1">
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={!canRemove}
                    aria-label={t("documents.removeLine", { number: index + 1 })}
                    onClick={onRemove}
                >
                    <Trash2 />
                </Button>
            </div>
        </fieldset>
    );
}
