import { documentTypeLabelKey } from "shared";
import { useTranslation } from "react-i18next";

export default function DocumentTypeLabel({ type }) {
    const { t } = useTranslation();
    return t(documentTypeLabelKey(type));
}
