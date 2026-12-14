import { createResource } from "./resource";

export const WAREHOUSE_URLS = Object.freeze({
    warehouses: "/warehouse/warehouses/",
    cells: "/warehouse/cells/",
    stock: "/warehouse/stock/",
});

export function createWarehouseApi(http) {
    return {
        warehouses: createResource(http, WAREHOUSE_URLS.warehouses),
        cells: {
            ...createResource(http, WAREHOUSE_URLS.cells),
            generate: (data) =>
                http.post(`${WAREHOUSE_URLS.cells}generate/`, data).then((r) => r.data),
        },
        stock: {
            list: (params) => http.get(WAREHOUSE_URLS.stock, { params }).then((r) => r.data),
        },
    };
}
