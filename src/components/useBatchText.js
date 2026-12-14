import { useTranslation } from "react-i18next";
import { formatDate } from "@/lib/format";

export function useBatchText() {
    const { t } = useTranslation();
    return (batch) => {
        if (!batch) return "";
        if (batch.dot_code) return t("batches.dotLabel", { code: batch.dot_code });
        return t("batches.until", { date: formatDate(batch.expiry_date) });
    };
}
