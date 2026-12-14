import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { SERVER_ERROR } from "@/lib/formErrors";

export default function FormRootError() {
    const { t } = useTranslation();
    const {
        formState: { errors },
    } = useFormContext();
    const error = errors.root?.server;
    if (!error?.message) return null;

    return (
        <p role="alert" className="text-sm text-destructive">
            {error.type === SERVER_ERROR ? error.message : t(error.message)}
        </p>
    );
}
