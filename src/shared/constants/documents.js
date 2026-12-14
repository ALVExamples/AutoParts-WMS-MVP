export const DOCUMENT_TYPES = Object.freeze({
    RECEIPT: "receipt",
    ISSUE: "issue",
    TRANSFER: "transfer",
    WRITE_OFF: "write_off",
    RETURN_IN: "return_in",
    RETURN_OUT: "return_out",
});

export const DOCUMENT_TYPE_LIST = Object.freeze(Object.values(DOCUMENT_TYPES));

export const DOCUMENT_STATUSES = Object.freeze({
    DRAFT: "draft",
    POSTED: "posted",
    CANCELLED: "cancelled",
});

export const DOCUMENT_STATUS_LIST = Object.freeze(Object.values(DOCUMENT_STATUSES));

export const PAYMENT_STATUSES = Object.freeze({
    UNPAID: "unpaid",
    PARTIAL: "partial",
    PAID: "paid",
});

export const PAYMENT_STATUS_LIST = Object.freeze(Object.values(PAYMENT_STATUSES));

const { RECEIPT, ISSUE, TRANSFER, RETURN_IN, RETURN_OUT } = DOCUMENT_TYPES;

export const SUPPLIER_DOCUMENT_TYPES = Object.freeze([RECEIPT, RETURN_OUT]);
export const CUSTOMER_DOCUMENT_TYPES = Object.freeze([ISSUE, RETURN_IN]);
export const CUSTOMER_REQUIRED_TYPES = Object.freeze([RETURN_IN]);
export const PAYMENT_DOCUMENT_TYPES = Object.freeze([
    ...SUPPLIER_DOCUMENT_TYPES,
    ...CUSTOMER_DOCUMENT_TYPES,
]);
const SALE_PRICE_TYPES = [ISSUE, RETURN_IN];

export const INCOMING_DOCUMENT_TYPES = Object.freeze([RECEIPT, RETURN_IN]);

export const isTransfer = (type) => type === TRANSFER;
export const isIncoming = (type) => INCOMING_DOCUMENT_TYPES.includes(type);
export const usesCostPrice = (type) => !SALE_PRICE_TYPES.includes(type);
export const hasPayment = (type) => PAYMENT_DOCUMENT_TYPES.includes(type);

export const documentTypeLabelKey = (type) => `documents.types.${type}`;
export const documentStatusLabelKey = (status) => `documents.statuses.${status}`;
export const paymentStatusLabelKey = (status) => `documents.payment.${status}`;
