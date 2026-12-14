import { z } from "zod";
import {
    createCategorySchema,
    createCellSchema,
    createCellGenerateSchema,
    createCustomerSchema,
    createDocumentSchema,
    createInventoryLineSchema,
    createInventoryStartSchema,
    createLoginSchema,
    createManufacturerSchema,
    createProductSchema,
    createSupplierSchema,
    createUnitSchema,
    createWarehouseSchema,
} from "shared";

export const categorySchema = createCategorySchema(z);
export const cellSchema = createCellSchema(z);
export const cellGenerateSchema = createCellGenerateSchema(z);
export const customerSchema = createCustomerSchema(z);
export const documentSchema = createDocumentSchema(z);
export const inventoryLineSchema = createInventoryLineSchema(z);
export const inventoryStartSchema = createInventoryStartSchema(z);
export const loginSchema = createLoginSchema(z);
export const manufacturerSchema = createManufacturerSchema(z);
export const productSchema = createProductSchema(z);
export const supplierSchema = createSupplierSchema(z);
export const unitSchema = createUnitSchema(z);
export const warehouseSchema = createWarehouseSchema(z);
