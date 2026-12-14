import { createResource } from "./resource";

export const DOCUMENTS_URLS = Object.freeze({
    documents: "/documents/",
    movements: "/documents/movements/",
});

export function createDocumentsApi(http) {
    const url = DOCUMENTS_URLS.documents;
    const action = (name) => (id, data) =>
        http.post(`${url}${id}/${name}/`, data).then((r) => r.data);

    return {
        documents: {
            ...createResource(http, url),
            post: action("post"),
            cancel: action("cancel"),
            setPayment: (id, paymentStatus) =>
                action("payment")(id, { payment_status: paymentStatus }),
        },
        movements: {
            list: (params) => http.get(DOCUMENTS_URLS.movements, { params }).then((r) => r.data),
        },
    };
}
