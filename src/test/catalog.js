import { vi } from "vitest";

export const page = (results, count = results.length) => ({ count, results });

export const references = {
    manufacturers: [
        { id: 1, name: "Bosch" },
        { id: 2, name: "Mann" },
    ],
    categories: [
        { id: 1, name: "Filters" },
        { id: 2, name: "Brakes" },
    ],
    units: [
        { id: 1, name: "pcs" },
        { id: 2, name: "l" },
    ],
};

export const productFixture = {
    id: 7,
    sku: "0986494104",
    name: "Brake pads",
    manufacturer: 1,
    manufacturer_name: "Bosch",
    category: 2,
    category_name: "Brakes",
    unit: 1,
    unit_name: "pcs",
    purchase_price: "820.00",
    sale_price: "1190.00",
    min_stock: 4,
    barcode: "4047024",
    description: "Front axle",
    images: [{ id: 11, image: "/media/products/pads.png", position: 0 }],
    is_active: true,
    characteristics: { Side: "Front", "Thickness, mm": "17.5" },
    total_stock: 12,
    total_reserved: 2,
    total_available: 10,
};

export const resourceMock = (rows = []) => ({
    list: vi.fn(async () => page(rows)),
    get: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
});

export function createCatalogApiMock() {
    return {
        products: {
            ...resourceMock(),
            uploadImages: vi.fn(),
            deleteImage: vi.fn(),
        },
        manufacturers: {
            ...resourceMock(references.manufacturers),
            countries: vi.fn(async () => ["DE", "PL"]),
        },
        categories: resourceMock(references.categories),
        units: resourceMock(references.units),
    };
}

export function createPartnersApiMock() {
    return {
        suppliers: resourceMock(partners.suppliers),
        customers: resourceMock(partners.customers),
    };
}

export const warehouses = [
    { id: 1, name: "Main", address: "", cells_count: 52 },
    { id: 2, name: "Second", address: "", cells_count: 0 },
];

export const stockRows = [
    {
        id: 1,
        product: 7,
        product_sku: "0986494104",
        product_name: "Brake pads",
        manufacturer_name: "Bosch",
        unit_name: "pcs",
        warehouse: 1,
        warehouse_name: "Main",
        cell: 3,
        cell_code: "A-01-1-03",
        quantity: 8,
        reserved: 2,
        available: 6,
    },
    {
        id: 2,
        product: 7,
        product_sku: "0986494104",
        product_name: "Brake pads",
        manufacturer_name: "Bosch",
        unit_name: "pcs",
        warehouse: 1,
        warehouse_name: "Main",
        cell: 9,
        cell_code: "B-02-1-01",
        quantity: 4,
        reserved: 0,
        available: 4,
    },
];

export function createWarehouseApiMock() {
    return {
        warehouses: resourceMock(warehouses),
        cells: { ...resourceMock(cellRows), generate: vi.fn() },
        stock: { list: vi.fn(async () => page(stockRows)) },
    };
}

export const partners = {
    suppliers: [{ id: 4, name: "Autotechnix", currency: "UAH" }],
    customers: [{ id: 5, name: "AutoFix", discount_percentage: "10.00", orders_count: 2 }],
};

export const cellRows = [
    { id: 3, code: "A-01-1-03", warehouse_name: "Main" },
    { id: 9, code: "B-02-1-01", warehouse_name: "Main" },
];

export const documentFixture = {
    id: 15,
    type: "receipt",
    number: "ПР-000015",
    date: "2026-12-06",
    status: "draft",
    payment_status: "unpaid",
    supplier: 4,
    supplier_name: "Autotechnix",
    customer: null,
    customer_name: null,
    comment: "Weekly delivery",
    created_by_name: "manager1",
    created_at: "2026-12-06T08:00:00Z",
    posted_at: null,
    items_count: 1,
    total_quantity: 3,
    total_amount: "2460.00",
    items: [
        {
            id: 31,
            product: 7,
            product_sku: "0986494104",
            product_name: "Brake pads",
            unit_name: "pcs",
            cell: 3,
            cell_code: "A-01-1-03",
            warehouse_name: "Main",
            target_cell: null,
            target_cell_code: null,
            target_warehouse_name: null,
            quantity: 3,
            price: "820.00",
            amount: "2460.00",
        },
    ],
};

export const movementRows = [
    {
        id: 1,
        created_at: "2026-12-06T08:30:00Z",
        document: 15,
        document_number: "ПР-000015",
        document_type: "receipt",
        product: 7,
        product_sku: "0986494104",
        product_name: "Brake pads",
        cell: 3,
        cell_code: "A-01-1-03",
        warehouse_name: "Main",
        delta: 3,
        balance_after: 11,
    },
];

export function createDocumentsApiMock() {
    return {
        documents: {
            ...resourceMock([documentFixture]),
            post: vi.fn(),
            cancel: vi.fn(),
            setPayment: vi.fn(),
        },
        movements: { list: vi.fn(async () => page(movementRows)) },
    };
}

const inventoryLine = (id, cell, cellCode, expected, actual) => ({
    id,
    product: 7,
    product_sku: "0986494104",
    product_name: "Brake pads",
    unit_name: "pcs",
    cell,
    cell_code: cellCode,
    expected,
    actual,
    difference: actual === null ? null : actual - expected,
});

export const inventoryFixture = {
    id: 31,
    number: "ІН-000031",
    warehouse: 1,
    warehouse_name: "Main",
    zone: "A",
    status: "in_progress",
    comment: "",
    created_by_name: "manager1",
    created_at: "2026-12-08T10:00:00Z",
    completed_at: null,
    write_off: null,
    write_off_number: null,
    receipt: null,
    receipt_number: null,
    lines_count: 2,
    counted_count: 1,
    summary: { shortage: 2, surplus: 0, shortage_amount: "1600.00", surplus_amount: "0.00" },
    lines: [inventoryLine(61, 3, "A-01-1-03", 8, 6), inventoryLine(62, 9, "A-02-1-01", 4, null)],
};

export function createInventoryApiMock() {
    return {
        inventory: {
            list: vi.fn(async () => page([inventoryFixture])),
            get: vi.fn(async () => inventoryFixture),
            start: vi.fn(),
            complete: vi.fn(),
            cancel: vi.fn(),
            addLine: vi.fn(),
            setActual: vi.fn(),
        },
    };
}
