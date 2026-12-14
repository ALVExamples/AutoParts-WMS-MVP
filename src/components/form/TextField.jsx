import { useId } from "react";
import { get, useFormContext } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import FieldError from "./FieldError";

export default function TextField({ name, label, ...inputProps }) {
    const id = useId();
    const errorId = `${id}-error`;
    const {
        register,
        formState: { errors },
    } = useFormContext();
    const error = get(errors, name);

    return (
        <div className="space-y-2">
            <Label htmlFor={id}>{label}</Label>
            <Input
                id={id}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? errorId : undefined}
                {...inputProps}
                {...register(name)}
            />
            <FieldError id={errorId} error={error} />
        </div>
    );
}
