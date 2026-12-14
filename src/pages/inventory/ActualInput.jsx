import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { parseActual } from "shared";
import { toast } from "sonner";
import { inventoryApi } from "@/api";
import { Input } from "@/components/ui/input";
import { getErrorMessage } from "@/lib/errors";
import { inventoryKey } from "./useInventory";

const toText = (value) => (value === null ? "" : String(value));

export default function ActualInput({ countId, line }) {
    const { t } = useTranslation();
    const queryClient = useQueryClient();
    const [text, setText] = useState(toText(line.actual));
    const [invalid, setInvalid] = useState(false);

    const mutation = useMutation({
        mutationFn: (actual) => inventoryApi.inventory.setActual(countId, line.id, actual),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: inventoryKey(countId) }),
        onError: (error) => {
            setText(toText(line.actual));
            toast.error(getErrorMessage(error));
        },
    });

    const save = () => {
        const actual = parseActual(text);
        setInvalid(actual === undefined);
        if (actual === undefined || actual === line.actual) return;
        mutation.mutate(actual);
    };

    return (
        <Input
            value={text}
            onChange={(event) => setText(event.target.value)}
            onBlur={save}
            onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
            inputMode="numeric"
            aria-label={t("inventory.actualFor", { sku: line.product_sku, cell: line.cell_code })}
            aria-invalid={invalid}
            disabled={mutation.isPending}
            className="ml-auto w-24 text-right"
        />
    );
}
