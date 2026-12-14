import { DOCUMENT_STATUSES, documentStatusLabelKey } from "shared";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";

const VARIANTS = {
    [DOCUMENT_STATUSES.DRAFT]: "outline",
    [DOCUMENT_STATUSES.POSTED]: "default",
    [DOCUMENT_STATUSES.CANCELLED]: "secondary",
};

export default function DocumentStatusBadge({ status }) {
    const { t } = useTranslation();
    return <Badge variant={VARIANTS[status]}>{t(documentStatusLabelKey(status))}</Badge>;
}
