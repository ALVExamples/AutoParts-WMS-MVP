import { useTranslation } from "react-i18next";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

const ALL = "__all__";

export default function DataTableFilter({ label, value, onChange, options }) {
    const { t } = useTranslation();

    return (
        <Select value={value || ALL} onValueChange={(next) => onChange(next === ALL ? "" : next)}>
            <SelectTrigger aria-label={label}>
                <span className="text-muted-foreground">{label}:</span>
                <SelectValue />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value={ALL}>{t("table.all")}</SelectItem>
                {options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                        {option.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}
