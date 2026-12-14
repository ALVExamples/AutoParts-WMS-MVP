import { useFieldArray, useFormContext } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { MAX_CHARACTERISTICS } from "shared";
import { useTranslation } from "react-i18next";
import TextField from "@/components/form/TextField";
import { SERVER_ERROR } from "@/lib/formErrors";
import { Button } from "@/components/ui/button";
import { emptyCharacteristic } from "./productForm";

export default function CharacteristicsField() {
    const { t } = useTranslation();
    const { control, formState } = useFormContext();
    const rows = useFieldArray({ control, name: "characteristics" });
    const rootError = formState.errors.characteristics?.root ?? formState.errors.characteristics;

    return (
        <fieldset className="space-y-3">
            <legend className="text-sm font-medium">{t("products.characteristics.title")}</legend>
            {rows.fields.map((row, index) => (
                <div
                    key={row.id}
                    role="group"
                    aria-label={t("products.characteristics.row", { number: index + 1 })}
                    className="grid grid-cols-[1fr_1fr_auto] items-start gap-2"
                >
                    <TextField
                        name={`characteristics.${index}.name`}
                        label={t("products.characteristics.name")}
                        placeholder={t("products.characteristics.namePlaceholder")}
                    />
                    <TextField
                        name={`characteristics.${index}.value`}
                        label={t("products.characteristics.value")}
                        placeholder={t("products.characteristics.valuePlaceholder")}
                    />
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="mt-7"
                        aria-label={t("products.characteristics.remove", { number: index + 1 })}
                        onClick={() => rows.remove(index)}
                    >
                        <Trash2 />
                    </Button>
                </div>
            ))}
            {typeof rootError?.message === "string" && (
                <p role="alert" className="text-sm text-destructive">
                    {rootError.type === SERVER_ERROR ? rootError.message : t(rootError.message)}
                </p>
            )}
            <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={rows.fields.length >= MAX_CHARACTERISTICS}
                onClick={() => rows.append(emptyCharacteristic())}
            >
                <Plus />
                {t("products.characteristics.add")}
            </Button>
        </fieldset>
    );
}
