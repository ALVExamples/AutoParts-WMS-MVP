import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";

const ICONS = { asc: ArrowUp, desc: ArrowDown };

export default function SortableHeader({ column, label }) {
    if (!column.getCanSort()) return label;

    const sorted = column.getIsSorted();
    const Icon = ICONS[sorted] ?? ArrowUpDown;

    return (
        <Button
            variant="ghost"
            size="sm"
            className="-ml-2.5"
            onClick={column.getToggleSortingHandler()}
        >
            {label}
            <Icon className={sorted ? "" : "text-muted-foreground"} />
        </Button>
    );
}
