import { TRACKING_TYPES, characteristicsToRows } from "shared";

export const emptyCharacteristic = () => ({ name: "", value: "" });

export function toFormValues(product) {
    return {
        sku: product?.sku ?? "",
        name: product?.name ?? "",
        manufacturer: product ? String(product.manufacturer) : "",
        category: product ? String(product.category) : "",
        unit: product ? String(product.unit) : "",
        purchase_price: product?.purchase_price ?? "",
        sale_price: product?.sale_price ?? "",
        min_stock: String(product?.min_stock ?? 0),
        tracking: product?.tracking ?? TRACKING_TYPES.NONE,
        shelf_life_days: product?.shelf_life_days ? String(product.shelf_life_days) : "",
        barcode: product?.barcode ?? "",
        description: product?.description ?? "",
        is_active: product?.is_active ?? true,
        characteristics: characteristicsToRows(product?.characteristics),
    };
}
