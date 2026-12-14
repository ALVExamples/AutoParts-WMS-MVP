import { CUSTOMER_TYPES, customerTypeLabelKey } from "shared";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";

export default function CustomerTypeBadge({ type }) {
    const { t } = useTranslation();
    return (
        <Badge variant={type === CUSTOMER_TYPES.SERVICE ? "default" : "secondary"}>
            {t(customerTypeLabelKey(type))}
        </Badge>
    );
}
