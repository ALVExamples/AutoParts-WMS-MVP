export function createResource(http, url) {
    return {
        list: (params) => http.get(url, { params }).then((r) => r.data),
        get: (id) => http.get(`${url}${id}/`).then((r) => r.data),
        create: (data) => http.post(url, data).then((r) => r.data),
        update: (id, data) => http.patch(`${url}${id}/`, data).then((r) => r.data),
        remove: (id) => http.delete(`${url}${id}/`),
    };
}
