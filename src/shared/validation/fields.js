const PHONE = /^[+\d\s()-]*$/;
const EMAIL = /^([^\s@]+@[^\s@]+\.[^\s@]+)?$/;

export const text = (z, max) => z.string().trim().max(max, "validation.tooLong");
export const requiredText = (z, max) => text(z, max).min(1, "validation.required");
export const phone = (z) => text(z, 20).regex(PHONE, "validation.phone");
export const email = (z) => text(z, 254).regex(EMAIL, "validation.email");
