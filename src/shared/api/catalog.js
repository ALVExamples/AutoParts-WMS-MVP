import { createResource } from "./resource";

export const CATALOG_URLS = Object.freeze({
    products: "/catalog/products/",
    manufacturers: "/catalog/manufacturers/",
    categories: "/catalog/categories/",
    units: "/catalog/units/",
});

export function createCatalogApi(http) {
    const productsUrl = CATALOG_URLS.products;

    return {
        products: {
            ...createResource(http, productsUrl),
            uploadImages: (id, files) => {
                const body = new FormData();
                files.forEach((file) => body.append("images", file));
                return http.post(`${productsUrl}${id}/images/`, body).then((r) => r.data);
            },
            deleteImage: (id, imageId) => http.delete(`${productsUrl}${id}/images/${imageId}/`),
        },
        manufacturers: {
            ...createResource(http, CATALOG_URLS.manufacturers),
            countries: () =>
                http.get(`${CATALOG_URLS.manufacturers}countries/`).then((r) => r.data),
        },
        categories: createResource(http, CATALOG_URLS.categories),
        units: createResource(http, CATALOG_URLS.units),
    };
}
