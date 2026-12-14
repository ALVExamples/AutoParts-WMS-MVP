import i18n from "@/i18n";

export function getErrorMessage(error) {
    if (!error?.response) {
        return i18n.t("errors.network");
    }
    const { status, data } = error.response;
    if (typeof data?.detail === "string") return data.detail;
    if (Array.isArray(data?.non_field_errors)) return data.non_field_errors.join(" ");
    if (status === 403) return i18n.t("errors.forbidden");
    if (status === 404) return i18n.t("errors.notFound");
    if (status >= 500) return i18n.t("errors.server");
    return i18n.t("errors.unknown");
}

const isPlainObject = (value) =>
    value !== null && typeof value === "object" && !Array.isArray(value);

function flattenErrors(value, path, result) {
    const list = [].concat(value);
    if (list.some(isPlainObject)) {
        list.forEach((entry, index) => {
            if (!isPlainObject(entry)) return;
            const prefix = Array.isArray(value) ? `${path}.${index}` : path;
            for (const [key, nested] of Object.entries(entry)) {
                flattenErrors(nested, `${prefix}.${key}`, result);
            }
        });
    } else if (list.length > 0) {
        result[path] = list.join(" ");
    }
    return result;
}

export function getFieldErrors(error) {
    const data = error?.response?.data;
    if (error?.response?.status !== 400 || !data || typeof data !== "object") return {};
    const result = {};
    for (const [field, messages] of Object.entries(data)) {
        if (field !== "non_field_errors" && field !== "detail") {
            flattenErrors(messages, field, result);
        }
    }
    return result;
}
