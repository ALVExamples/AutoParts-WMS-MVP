import { getErrorMessage, getFieldErrors } from "./errors";

export const SERVER_ERROR = "server";

export function applyServerErrors(error, form) {
    const fields = Object.keys(form.getValues());
    const fieldErrors = getFieldErrors(error);
    const data = error?.response?.data;
    const general = [].concat(data?.non_field_errors ?? []);

    for (const [field, message] of Object.entries(fieldErrors)) {
        if (fields.includes(field.split(".")[0])) {
            form.setError(field, { type: SERVER_ERROR, message });
        } else {
            general.push(message);
        }
    }

    if (general.length === 0 && Object.keys(fieldErrors).length === 0) {
        general.push(getErrorMessage(error));
    }

    if (general.length > 0) {
        form.setError("root.server", { type: SERVER_ERROR, message: general.join(" ") });
    }
}
