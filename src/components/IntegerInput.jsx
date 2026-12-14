import { Input } from "@/components/ui/input";

const UNSIGNED_INTEGER = /^\d*$/;

export default function IntegerInput({ value, onValueChange, ...inputProps }) {
    const handleChange = (event) => {
        const text = event.target.value.replace(/\s/g, "");
        if (UNSIGNED_INTEGER.test(text)) onValueChange(text);
    };

    return (
        <Input
            autoComplete="off"
            {...inputProps}
            type="text"
            inputMode="numeric"
            value={value}
            onChange={handleChange}
        />
    );
}
