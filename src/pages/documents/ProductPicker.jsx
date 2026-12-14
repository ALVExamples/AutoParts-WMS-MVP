import { useId, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { catalogApi } from "@/api";
import { Input } from "@/components/ui/input";
import { useDebounce } from "@/hooks/useDebounce";

const MIN_SEARCH = 2;

export default function ProductPicker({
    id,
    displayValue,
    onSelect,
    onBlur,
    invalid,
    describedBy,
}) {
    const { t } = useTranslation();
    const listId = useId();
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");
    const debounced = useDebounce(search.trim(), 300);
    const enabled = open && debounced.length >= MIN_SEARCH;

    const query = useQuery({
        queryKey: ["products", "picker", debounced],
        queryFn: () =>
            catalogApi.products.list({ search: debounced, page_size: 10, is_active: true }),
        enabled,
    });
    const results = query.data?.results ?? [];

    const choose = (product) => {
        onSelect(product);
        setOpen(false);
    };

    const hint = () => {
        if (debounced.length < MIN_SEARCH) return t("documents.picker.typeMore");
        if (query.isPending) return t("common.loading");
        if (results.length === 0) return t("table.empty");
        return null;
    };

    return (
        <div className="relative">
            <Input
                id={id}
                role="combobox"
                autoComplete="off"
                aria-expanded={open}
                aria-controls={listId}
                aria-autocomplete="list"
                aria-invalid={invalid}
                aria-describedby={describedBy}
                placeholder={t("documents.picker.placeholder")}
                value={open ? search : displayValue}
                onFocus={() => {
                    setSearch("");
                    setOpen(true);
                }}
                onChange={(event) => setSearch(event.target.value)}
                onBlur={() => {
                    setOpen(false);
                    onBlur?.();
                }}
            />
            {open && (
                <ul
                    id={listId}
                    role="listbox"
                    className="absolute z-50 mt-1 max-h-64 w-full overflow-auto rounded-md border bg-popover p-1 text-sm shadow-md"
                >
                    {hint() ? (
                        <li className="px-2 py-1.5 text-muted-foreground">{hint()}</li>
                    ) : (
                        results.map((product) => (
                            <li
                                key={product.id}
                                role="option"
                                aria-selected={false}
                                className="cursor-pointer rounded px-2 py-1.5 hover:bg-accent"
                                onMouseDown={(event) => event.preventDefault()}
                                onClick={() => choose(product)}
                            >
                                <span className="font-medium">{product.sku}</span> {product.name}
                                <span className="text-muted-foreground">
                                    {" "}
                                    · {product.manufacturer_name}
                                </span>
                            </li>
                        ))
                    )}
                </ul>
            )}
        </div>
    );
}
