export const CUSTOMER_TYPES = Object.freeze({
    PERSON: "person",
    SERVICE: "service",
});

export const CUSTOMER_TYPE_LIST = Object.freeze(Object.values(CUSTOMER_TYPES));

export const CURRENCIES = Object.freeze(["UAH", "USD", "EUR"]);

export const customerTypeLabelKey = (type) => `customerTypes.${type}`;
