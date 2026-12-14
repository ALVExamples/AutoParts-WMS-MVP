import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { LANGUAGES } from "@/i18n";

export default function LanguageSwitcher() {
    const { t, i18n } = useTranslation();
    const current = i18n.resolvedLanguage;

    return (
        <div
            className="flex items-center rounded-md border p-0.5"
            role="group"
            aria-label={t("language.label")}
        >
            {LANGUAGES.map((lng) => (
                <Button
                    key={lng}
                    size="sm"
                    variant={current === lng ? "default" : "ghost"}
                    aria-pressed={current === lng}
                    title={t(`language.${lng}`)}
                    onClick={() => i18n.changeLanguage(lng)}
                >
                    {lng === "en" ? "En" : "Uk"}
                </Button>
            ))}
        </div>
    );
}
