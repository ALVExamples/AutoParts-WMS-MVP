import { useTranslation } from "react-i18next";
import { formatNumber, formatPrice } from "@/lib/format";

function Total({ label, quantity, amount, className }) {
    return (
        <div className="space-y-1">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className={`text-lg font-semibold ${className}`}>
                {formatNumber(quantity)}
                {amount !== undefined && (
                    <span className="ml-2 text-sm font-normal text-muted-foreground">
                        {formatPrice(amount)}
                    </span>
                )}
            </dd>
        </div>
    );
}

export default function InventorySummary({ count }) {
    const { t } = useTranslation();
    const { summary } = count;

    return (
        <dl className="grid gap-4 sm:grid-cols-2">
            <Total
                label={t("inventory.shortage")}
                quantity={summary.shortage}
                amount={summary.shortage_amount}
                className="text-destructive"
            />
            <Total
                label={t("inventory.surplus")}
                quantity={summary.surplus}
                amount={summary.surplus_amount}
                className="text-emerald-600 dark:text-emerald-400"
            />
        </dl>
    );
}
