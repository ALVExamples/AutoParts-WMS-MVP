import { BookOpen, Boxes, ClipboardCheck, FileText, LayoutDashboard, Package } from "lucide-react";

export const menuItems = [
    { to: "/", labelKey: "menu.dashboard", icon: LayoutDashboard, end: true },
    { to: "/products", labelKey: "menu.products", icon: Package, permission: "catalog.view" },
    { to: "/references", labelKey: "menu.references", icon: BookOpen, permission: "catalog.view" },
    { to: "/warehouse", labelKey: "menu.warehouse", icon: Boxes, permission: "warehouse.view" },
    { to: "/documents", labelKey: "menu.documents", icon: FileText, permission: "documents.view" },
    {
        to: "/inventory",
        labelKey: "menu.inventory",
        icon: ClipboardCheck,
        permission: "inventory.view",
    },
];
