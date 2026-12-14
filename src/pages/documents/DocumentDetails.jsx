import { useTranslation } from "react-i18next";
import { formatDate } from "@/lib/format";
import DocumentStatusBadge from "./DocumentStatusBadge";
import DocumentTypeLabel from "./DocumentTypeLabel";
import PaymentControl from "./PaymentControl";

function Detail({ label, children }) {
    return (
        <div className="space-y-1">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="font-medium">{children}</dd>
        </div>
    );
}

export default function DocumentDetails({ document, interactive = true }) {
    const { t } = useTranslation();
    const partner = document.supplier_name ?? document.customer_name;

    return (
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Detail label={t("documents.fields.type")}>
                <DocumentTypeLabel type={document.type} />
            </Detail>
            <Detail label={t("documents.fields.date")}>{formatDate(document.date)}</Detail>
            <Detail label={t("documents.fields.status")}>
                <DocumentStatusBadge status={document.status} />
            </Detail>
            {interactive && (
                <Detail label={t("documents.fields.payment")}>
                    <PaymentControl document={document} />
                </Detail>
            )}
            {partner && (
                <Detail
                    label={t(
                        document.supplier_name
                            ? "documents.fields.supplier"
                            : "documents.fields.customer",
                    )}
                >
                    {partner}
                </Detail>
            )}
            <Detail label={t("documents.fields.createdBy")}>{document.created_by_name}</Detail>
            {document.posted_at && (
                <Detail label={t("documents.fields.postedAt")}>
                    {formatDate(document.posted_at)}
                </Detail>
            )}
            {document.comment && (
                <div className="space-y-1 sm:col-span-2 lg:col-span-4">
                    <dt className="text-sm text-muted-foreground">
                        {t("documents.fields.comment")}
                    </dt>
                    <dd className="whitespace-pre-line">{document.comment}</dd>
                </div>
            )}
        </dl>
    );
}
