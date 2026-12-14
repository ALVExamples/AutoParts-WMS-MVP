import { Moon, Sun } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/theme/useTheme";

export default function ThemeToggle() {
    const { t } = useTranslation();
    const { theme, toggleTheme } = useTheme();
    const label = theme === "dark" ? t("theme.toLight") : t("theme.toDark");

    return (
        <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label={label} title={label}>
            {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
        </Button>
    );
}
