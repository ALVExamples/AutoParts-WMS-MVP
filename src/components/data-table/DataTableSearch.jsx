import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/useDebounce";

export default function DataTableSearch({ value, onChange, placeholder }) {
    const [text, setText] = useState(value);
    const debounced = useDebounce(text);

    useEffect(() => {
        if (debounced.trim() !== value) onChange(debounced);
    }, [debounced, value, onChange]);

    return (
        <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
                type="search"
                className="pl-8"
                aria-label={placeholder}
                placeholder={placeholder}
                value={text}
                onChange={(event) => setText(event.target.value)}
            />
        </div>
    );
}
