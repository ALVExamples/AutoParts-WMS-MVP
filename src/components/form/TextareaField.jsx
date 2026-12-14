import { useId } from "react";
import { get, useFormContext } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import FieldError from "./FieldError";

export default function TextareaField({ name, label, ...textareaProps }) {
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
            <Textarea
                id={id}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? errorId : undefined}
                {...textareaProps}
                {...register(name)}
            />
            <FieldError id={errorId} error={error} />
        </div>
    );
}
