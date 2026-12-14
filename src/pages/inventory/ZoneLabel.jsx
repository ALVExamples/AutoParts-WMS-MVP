import { useTranslation } from "react-i18next";

export default function ZoneLabel({ zone }) {
    const { t } = useTranslation();
    return zone ? `${t("warehouse.fields.zone")} ${zone}` : t("inventory.wholeWarehouse");
}
