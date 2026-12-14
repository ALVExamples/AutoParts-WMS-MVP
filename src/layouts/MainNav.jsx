import { NavLink } from "react-router";
import { useTranslation } from "react-i18next";
import { useCan } from "@/auth/useAuth";
import { cn } from "@/lib/utils";
import { menuItems } from "./menu";

export default function MainNav({ onNavigate }) {
    const { t } = useTranslation();
    const can = useCan();
    const visibleItems = menuItems.filter((item) => !item.permission || can(item.permission));

    return (
        <nav aria-label={t("layout.navigation")} className="flex-1 space-y-1 overflow-y-auto p-2">
            {visibleItems.map(({ to, labelKey, icon: Icon, end }) => (
                <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                        cn(
                            "flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors",
                            isActive
                                ? "bg-primary text-primary-foreground"
                                : "text-muted-foreground hover:bg-muted hover:text-foreground",
                        )
                    }
                >
                    <Icon className="size-4" />
                    {t(labelKey)}
                </NavLink>
            ))}
        </nav>
    );
}
