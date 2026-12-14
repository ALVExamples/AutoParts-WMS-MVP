import { useTranslation } from "react-i18next";

export default function NotSpecified() {
    const { t } = useTranslation();
    return t("common.notSpecified");
}
