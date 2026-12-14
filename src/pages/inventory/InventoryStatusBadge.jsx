import { useTranslation } from "react-i18next";
import { INVENTORY_STATUSES, inventoryStatusLabelKey } from "shared";
import { Badge } from "@/components/ui/badge";

const VARIANTS = {
    [INVENTORY_STATUSES.IN_PROGRESS]: "outline",
    [INVENTORY_STATUSES.COMPLETED]: "default",
    [INVENTORY_STATUSES.CANCELLED]: "secondary",
};

export default function InventoryStatusBadge({ status }) {
    const { t } = useTranslation();
    return <Badge variant={VARIANTS[status]}>{t(inventoryStatusLabelKey(status))}</Badge>;
}
