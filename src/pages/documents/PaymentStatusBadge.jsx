import { PAYMENT_STATUSES, paymentStatusLabelKey } from "shared";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";

const VARIANTS = {
    [PAYMENT_STATUSES.UNPAID]: "destructive",
    [PAYMENT_STATUSES.PARTIAL]: "outline",
    [PAYMENT_STATUSES.PAID]: "default",
};

export default function PaymentStatusBadge({ status }) {
    const { t } = useTranslation();
    return <Badge variant={VARIANTS[status]}>{t(paymentStatusLabelKey(status))}</Badge>;
}
