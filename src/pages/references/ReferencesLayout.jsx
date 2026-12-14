import SectionLayout from "@/components/SectionLayout";

const SECTIONS = [
    { path: "categories", labelKey: "references.categories.title" },
    { path: "manufacturers", labelKey: "references.manufacturers.title" },
    { path: "units", labelKey: "references.units.title" },
    { path: "suppliers", labelKey: "references.suppliers.title" },
    { path: "customers", labelKey: "references.customers.title" },
];

export default function ReferencesLayout() {
    return <SectionLayout titleKey="menu.references" sections={SECTIONS} />;
}
