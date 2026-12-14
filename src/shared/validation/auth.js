export function createLoginSchema(z) {
    return z.object({
        username: z.string().trim().min(1, "validation.required"),
        password: z.string().min(1, "validation.required"),
    });
}
