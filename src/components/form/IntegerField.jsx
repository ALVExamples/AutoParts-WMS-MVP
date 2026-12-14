import { useId } from "react";
import { useController } from "react-hook-form";
import IntegerInput from "@/components/IntegerInput";
import { Label } from "@/components/ui/label";
import FieldError from "./FieldError";

export default function IntegerField({ name, label, ...inputProps }) {
    const id = useId();
    const errorId = `${id}-error`;
    const {
        field: { value, onChange, ...field },
        fieldState: { error },
    } = useController({ name });

    return (
        <div className="space-y-2">
            <Label htmlFor={id}>{label}</Label>
            <IntegerInput
                id={id}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? errorId : undefined}
                {...inputProps}
                {...field}
                value={String(value ?? "")}
                onValueChange={onChange}
            />
            <FieldError id={errorId} error={error} />
        </div>
    );
}
