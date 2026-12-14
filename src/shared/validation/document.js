import {
    CUSTOMER_DOCUMENT_TYPES,
    CUSTOMER_REQUIRED_TYPES,
    DOCUMENT_TYPES,
    DOCUMENT_TYPE_LIST,
    SUPPLIER_DOCUMENT_TYPES,
    isIncoming,
    isTransfer,
} from "../constants/documents";
import { TRACKING_TYPES, dotErrorKey } from "../constants/batches";

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const PRICE = /^\d{1,8}(\.\d{1,2})?$/;
const QUANTITY = /^\d{1,7}$/;

const toId = (value) => (value ? Number(value) : null);

const localToday = () => {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
};

function batchFields(type, line) {
    if (!isIncoming(type)) return {};
    if (line.tracking === TRACKING_TYPES.EXPIRY) return { expiry_date: line.expiry_date };
    if (line.tracking === TRACKING_TYPES.DOT) return { dot_code: line.dot_code };
    return {};
}

export function createDocumentSchema(z, today = localToday) {
    const item = z.object({
        product: z.string().min(1, "validation.required"),
        cell: z.string().min(1, "validation.required"),
        target_cell: z.string(),
        quantity: z
            .string()
            .trim()
            .regex(QUANTITY, "validation.wholeNumber")
            .refine((value) => Number(value) >= 1, "validation.atLeastOne"),
        price: z
            .string()
            .trim()
            .refine((value) => value === "" || PRICE.test(value), "validation.price"),
        tracking: z.string().prefault(TRACKING_TYPES.NONE),
        expiry_date: z.string().prefault(""),
        dot_code: z.string().trim().prefault(""),
    });

    return z
        .object({
            type: z.enum(DOCUMENT_TYPE_LIST),
            date: z.string().regex(DATE, "validation.required"),
            supplier: z.string(),
            customer: z.string(),
            comment: z.string().trim(),
            items: z.array(item).min(1, "documents.validation.noLines"),
        })
        .superRefine((document, context) => {
            const require = (path, message) => context.addIssue({ code: "custom", path, message });

            if (SUPPLIER_DOCUMENT_TYPES.includes(document.type) && !document.supplier) {
                require(["supplier"], "documents.validation.supplier");
            }
            if (CUSTOMER_REQUIRED_TYPES.includes(document.type) && !document.customer) {
                require(["customer"], "documents.validation.customer");
            }
            if (isIncoming(document.type)) {
                document.items.forEach((line, index) => {
                    if (line.tracking === TRACKING_TYPES.EXPIRY) {
                        if (!DATE.test(line.expiry_date)) {
                            require(["items", index, "expiry_date"], "batches.validation.expiry");
                        } else if (
                            document.type === DOCUMENT_TYPES.RECEIPT &&
                            line.expiry_date < today()
                        ) {
                            require(["items", index, "expiry_date"], "batches.validation.expired");
                        }
                    }
                    if (line.tracking === TRACKING_TYPES.DOT) {
                        const error = line.dot_code
                            ? dotErrorKey(line.dot_code, today())
                            : "batches.validation.dot";
                        if (error) require(["items", index, "dot_code"], error);
                    }
                });
            }
            if (!isTransfer(document.type)) return;
            document.items.forEach((line, index) => {
                if (!line.target_cell) {
                    require(["items", index, "target_cell"], "documents.validation.targetCell");
                } else if (line.target_cell === line.cell) {
                    require(["items", index, "target_cell"], "documents.validation.sameCell");
                }
            });
        })
        .transform((document) => ({
            type: document.type,
            date: document.date,
            supplier: SUPPLIER_DOCUMENT_TYPES.includes(document.type)
                ? toId(document.supplier)
                : null,
            customer: CUSTOMER_DOCUMENT_TYPES.includes(document.type)
                ? toId(document.customer)
                : null,
            comment: document.comment,
            items: document.items.map((line) => ({
                product: Number(line.product),
                cell: Number(line.cell),
                target_cell: isTransfer(document.type) ? toId(line.target_cell) : null,
                quantity: Number(line.quantity),
                ...(line.price !== "" && { price: line.price }),
                ...batchFields(document.type, line),
            })),
        }));
}
