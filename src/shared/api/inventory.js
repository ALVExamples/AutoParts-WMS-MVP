export const INVENTORY_URLS = Object.freeze({
    inventory: "/inventory/",
});

export function createInventoryApi(http) {
    const url = INVENTORY_URLS.inventory;
    const action = (name) => (id) => http.post(`${url}${id}/${name}/`).then((r) => r.data);

    return {
        inventory: {
            list: (params) => http.get(url, { params }).then((r) => r.data),
            get: (id) => http.get(`${url}${id}/`).then((r) => r.data),
            start: (data) => http.post(url, data).then((r) => r.data),
            complete: action("complete"),
            cancel: action("cancel"),
            addLine: (id, data) => http.post(`${url}${id}/lines/`, data).then((r) => r.data),
            setActual: (id, lineId, actual) =>
                http.patch(`${url}${id}/lines/${lineId}/`, { actual }).then((r) => r.data),
        },
    };
}
