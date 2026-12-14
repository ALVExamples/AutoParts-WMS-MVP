import { Link } from "react-router";
import { Eye } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";

export default function ViewLink({ to, name }) {
    const { t } = useTranslation();
    const label = t("table.viewRow", { name });

    return (
        <Button variant="ghost" size="icon-sm" asChild>
            <Link to={to} aria-label={label} title={label}>
                <Eye />
            </Link>
        </Button>
    );
}
