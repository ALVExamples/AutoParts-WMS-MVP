import { createResource } from "./resource";

export const PARTNERS_URLS = Object.freeze({
    suppliers: "/partners/suppliers/",
    customers: "/partners/customers/",
});

export function createPartnersApi(http) {
    return {
        suppliers: createResource(http, PARTNERS_URLS.suppliers),
        customers: createResource(http, PARTNERS_URLS.customers),
    };
}
