import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";

export default function StatusBadge({ active }) {
    const { t } = useTranslation();
    return (
        <Badge variant={active ? "default" : "secondary"}>
            {t(active ? "products.status.active" : "products.status.inactive")}
        </Badge>
    );
}
