import { useId } from "react";
import { useController, useFormContext } from "react-hook-form";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import FieldError from "./FieldError";

export default function SelectField({ name, label, options, placeholder }) {
    const id = useId();
    const errorId = `${id}-error`;
    const { control } = useFormContext();
    const {
        field: { value, onChange, onBlur },
        fieldState,
    } = useController({ name, control });

    return (
        <div className="space-y-2">
            <Label htmlFor={id}>{label}</Label>
            <Select value={value ?? ""} onValueChange={onChange}>
                <SelectTrigger
                    id={id}
                    onBlur={onBlur}
                    className="w-full"
                    aria-invalid={Boolean(fieldState.error)}
                    aria-describedby={fieldState.error ? errorId : undefined}
                >
                    <SelectValue placeholder={placeholder} />
                </SelectTrigger>
                <SelectContent>
                    {options.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                            {option.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <FieldError id={errorId} error={fieldState.error} />
        </div>
    );
}
