import {
    createAuthApi,
    createCatalogApi,
    createDocumentsApi,
    createInventoryApi,
    createPartnersApi,
    createWarehouseApi,
} from "shared";
import { api } from "./client";

export { tokens } from "./tokenStorage";
export const authApi = createAuthApi(api);
export const catalogApi = createCatalogApi(api);
export const partnersApi = createPartnersApi(api);
export const warehouseApi = createWarehouseApi(api);
export const documentsApi = createDocumentsApi(api);
export const inventoryApi = createInventoryApi(api);
