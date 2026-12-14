import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";
import uk from "./locales/uk.json";

export const LANGUAGES = ["en", "uk"];

i18n.use(LanguageDetector)
    .use(initReactI18next)
    .init({
        resources: {
            en: { translation: en },
            uk: { translation: uk },
        },
        supportedLngs: LANGUAGES,
        fallbackLng: "en",
        detection: {
            order: ["localStorage"],
            lookupLocalStorage: "language",
            caches: ["localStorage"],
        },
        interpolation: {
            escapeValue: false,
        },
    });

const syncHtmlLang = (lng) => {
    document.documentElement.lang = lng;
};

syncHtmlLang(i18n.resolvedLanguage || "en");
i18n.on("languageChanged", syncHtmlLang);

export default i18n;
