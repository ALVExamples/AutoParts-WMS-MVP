import i18n from "@/i18n";

const LOCALES = { en: "en-US", uk: "uk-UA" };

const currentLocale = () => LOCALES[i18n.resolvedLanguage] ?? LOCALES.en;

export function formatPrice(value, currency = "UAH") {
    return new Intl.NumberFormat(currentLocale(), { style: "currency", currency }).format(
        Number(value),
    );
}

export function formatNumber(value) {
    return new Intl.NumberFormat(currentLocale()).format(Number(value));
}

export function formatDate(value) {
    return new Intl.DateTimeFormat(currentLocale(), { dateStyle: "medium" }).format(
        new Date(value),
    );
}

export function formatFullDate(value) {
    return new Intl.DateTimeFormat(currentLocale(), { dateStyle: "full" }).format(new Date(value));
}
