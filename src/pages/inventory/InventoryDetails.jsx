import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { formatDate } from "@/lib/format";
import InventoryStatusBadge from "./InventoryStatusBadge";
import ZoneLabel from "./ZoneLabel";

function Detail({ label, children }) {
    return (
        <div className="space-y-1">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="font-medium">{children}</dd>
        </div>
    );
}

function DocumentLink({ id, number }) {
    return (
        <Link to={`/documents/${id}`} className="hover:underline">
            {number}
        </Link>
    );
}

export default function InventoryDetails({ count }) {
    const { t } = useTranslation();

    return (
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Detail label={t("warehouse.fields.warehouse")}>{count.warehouse_name}</Detail>
            <Detail label={t("inventory.fields.area")}>
                <ZoneLabel zone={count.zone} />
            </Detail>
            <Detail label={t("inventory.fields.status")}>
                <InventoryStatusBadge status={count.status} />
            </Detail>
            <Detail label={t("inventory.fields.createdBy")}>
                {count.created_by_name} · {formatDate(count.created_at)}
            </Detail>
            {count.completed_at && (
                <Detail label={t("inventory.fields.completedAt")}>
                    {formatDate(count.completed_at)}
                </Detail>
            )}
            {count.write_off && (
                <Detail label={t("inventory.fields.writeOff")}>
                    <DocumentLink id={count.write_off} number={count.write_off_number} />
                </Detail>
            )}
            {count.receipt && (
                <Detail label={t("inventory.fields.receipt")}>
                    <DocumentLink id={count.receipt} number={count.receipt_number} />
                </Detail>
            )}
            {count.comment && (
                <div className="space-y-1 sm:col-span-2 lg:col-span-4">
                    <dt className="text-sm text-muted-foreground">
                        {t("inventory.fields.comment")}
                    </dt>
                    <dd className="whitespace-pre-line">{count.comment}</dd>
                </div>
            )}
        </dl>
    );
}
