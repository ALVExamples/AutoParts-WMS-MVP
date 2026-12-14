import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { DOCUMENT_STATUSES, PAYMENT_STATUS_LIST, hasPayment, paymentStatusLabelKey } from "shared";
import { toast } from "sonner";
import { documentsApi } from "@/api";
import { useCan } from "@/auth/useAuth";
import NotSpecified from "@/components/NotSpecified";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { getErrorMessage } from "@/lib/errors";
import PaymentStatusBadge from "./PaymentStatusBadge";
import { documentKey } from "./useDocument";

export default function PaymentControl({ document }) {
    const { t } = useTranslation();
    const can = useCan();
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: (status) => documentsApi.documents.setPayment(document.id, status),
        onSuccess: (data) => {
            queryClient.setQueryData(documentKey(document.id), data);
            queryClient.invalidateQueries({ queryKey: ["documents", "list"] });
            toast.success(t("documents.paymentSaved"));
        },
        onError: (error) => toast.error(getErrorMessage(error)),
    });

    if (!hasPayment(document.type)) return <NotSpecified />;
    if (!can("documents.payment") || document.status === DOCUMENT_STATUSES.CANCELLED) {
        return <PaymentStatusBadge status={document.payment_status} />;
    }

    return (
        <Select
            value={document.payment_status}
            onValueChange={(status) => mutation.mutate(status)}
            disabled={mutation.isPending}
        >
            <SelectTrigger aria-label={t("documents.fields.payment")} size="sm">
                <SelectValue />
            </SelectTrigger>
            <SelectContent>
                {PAYMENT_STATUS_LIST.map((status) => (
                    <SelectItem key={status} value={status}>
                        {t(paymentStatusLabelKey(status))}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}
