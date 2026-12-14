import { useTranslation } from "react-i18next";
import { SERVER_ERROR } from "@/lib/formErrors";

export default function FieldError({ id, error }) {
    const { t } = useTranslation();
    if (!error?.message) return null;

    return (
        <p id={id} className="text-sm text-destructive">
            {error.type === SERVER_ERROR ? error.message : t(error.message)}
        </p>
    );
}
