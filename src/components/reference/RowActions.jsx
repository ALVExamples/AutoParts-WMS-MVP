import { Pencil, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";

export default function RowActions({ item, label, onEdit, onDelete, children }) {
    const { t } = useTranslation();

    return (
        <div className="flex justify-end gap-1">
            {children}
            <Button
                variant="ghost"
                size="icon-sm"
                aria-label={t("references.editRow", { name: label })}
                onClick={() => onEdit(item)}
            >
                <Pencil />
            </Button>
            {onDelete && (
                <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={t("references.deleteRow", { name: label })}
                    onClick={() => onDelete(item)}
                >
                    <Trash2 />
                </Button>
            )}
        </div>
    );
}
