import { TRACKING_TYPES, usesCostPrice } from "shared";

const today = () => {
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
    return local.toISOString().slice(0, 10);
};

export const emptyLine = () => ({
    product: "",
    product_label: "",
    cell: "",
    target_cell: "",
    quantity: "1",
    price: "",
    tracking: TRACKING_TYPES.NONE,
    expiry_date: "",
    dot_code: "",
});

export const productLabel = (product) => `${product.sku} ${product.name}`;

export const defaultPrice = (type, product) =>
    (usesCostPrice(type) ? product.purchase_price : product.sale_price) ?? "";

const idOrEmpty = (value) => (value ? String(value) : "");

export function toFormValues(type, document) {
    if (!document) {
        return {
            type,
            date: today(),
            supplier: "",
            customer: "",
            comment: "",
            items: [emptyLine()],
        };
    }
    return {
        type: document.type,
        date: document.date,
        supplier: idOrEmpty(document.supplier),
        customer: idOrEmpty(document.customer),
        comment: document.comment,
        items: document.items.map((item) => ({
            product: String(item.product),
            product_label: `${item.product_sku} ${item.product_name}`,
            cell: String(item.cell),
            target_cell: idOrEmpty(item.target_cell),
            quantity: String(item.quantity),
            price: item.price ?? "",
            tracking: item.product_tracking ?? TRACKING_TYPES.NONE,
            expiry_date: item.expiry_date ?? "",
            dot_code: item.dot_code ?? "",
        })),
    };
}
