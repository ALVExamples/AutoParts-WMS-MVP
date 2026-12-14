import { NavLink, Outlet } from "react-router";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

export default function SectionLayout({ titleKey, sections }) {
    const { t } = useTranslation();

    return (
        <div className="space-y-4">
            <h1 className="text-2xl font-semibold">{t(titleKey)}</h1>
            <nav aria-label={t(titleKey)} className="flex flex-wrap gap-1 border-b">
                {sections.map(({ path, labelKey }) => (
                    <NavLink
                        key={path}
                        to={path}
                        className={({ isActive }) =>
                            cn(
                                "-mb-px border-b-2 px-3 py-2 text-sm transition-colors",
                                isActive
                                    ? "border-primary font-medium text-foreground"
                                    : "border-transparent text-muted-foreground hover:text-foreground",
                            )
                        }
                    >
                        {t(labelKey)}
                    </NavLink>
                ))}
            </nav>
            <Outlet />
        </div>
    );
}
