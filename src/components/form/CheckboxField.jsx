import { useId } from "react";
import { useController, useFormContext } from "react-hook-form";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

export default function CheckboxField({ name, label }) {
    const id = useId();
    const { control } = useFormContext();
    const {
        field: { value, onChange, onBlur },
    } = useController({ name, control });

    return (
        <div className="flex items-center gap-2">
            <Checkbox
                id={id}
                checked={value}
                onCheckedChange={(checked) => onChange(checked === true)}
                onBlur={onBlur}
            />
            <Label htmlFor={id}>{label}</Label>
        </div>
    );
}
