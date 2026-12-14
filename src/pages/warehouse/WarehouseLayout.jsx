import SectionLayout from "@/components/SectionLayout";

const SECTIONS = ["stock", "cells", "warehouses"].map((section) => ({
    path: section,
    labelKey: `warehouse.${section}.title`,
}));

export default function WarehouseLayout() {
    return <SectionLayout titleKey="menu.warehouse" sections={SECTIONS} />;
}
