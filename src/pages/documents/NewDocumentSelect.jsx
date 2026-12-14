import { useNavigate } from "react-router";
import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { DOCUMENT_TYPE_LIST, documentTypeLabelKey } from "shared";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";

export default function NewDocumentSelect() {
    const { t } = useTranslation();
    const navigate = useNavigate();

    return (
        <Select value="" onValueChange={(type) => navigate(`/documents/new/${type}`)}>
            <SelectTrigger
                aria-label={t("documents.new")}
                className="bg-primary text-primary-foreground [&_svg]:text-primary-foreground!"
            >
                <Plus />
                {t("documents.new")}
            </SelectTrigger>
            <SelectContent>
                {DOCUMENT_TYPE_LIST.map((type) => (
                    <SelectItem key={type} value={type}>
                        {t(documentTypeLabelKey(type))}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}
