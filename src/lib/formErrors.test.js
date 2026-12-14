import { describe, expect, it, vi } from "vitest";
import { applyServerErrors, SERVER_ERROR } from "./formErrors";

const fakeForm = (values) => ({ getValues: () => values, setError: vi.fn() });

const apiError = (status, data) =>
    Object.assign(new Error("Request failed"), { response: { status, data } });

describe("applyServerErrors", () => {
    it("puts field errors under the matching fields", () => {
        const form = fakeForm({ sku: "", name: "" });
        applyServerErrors(apiError(400, { sku: ["Product with this SKU already exists."] }), form);

        expect(form.setError).toHaveBeenCalledOnce();
        expect(form.setError).toHaveBeenCalledWith("sku", {
            type: SERVER_ERROR,
            message: "Product with this SKU already exists.",
        });
    });

    it("shows errors for fields missing from the form above the form", () => {
        const form = fakeForm({ name: "" });
        applyServerErrors(
            apiError(400, { non_field_errors: ["Sale price cannot be lower than purchase price"] }),
            form,
        );

        expect(form.setError).toHaveBeenCalledWith("root.server", {
            type: SERVER_ERROR,
            message: "Sale price cannot be lower than purchase price",
        });
    });

    it("keeps the general error next to field errors", () => {
        const form = fakeForm({ name: "", unit: "" });
        applyServerErrors(
            apiError(400, {
                name: ["Too long."],
                non_field_errors: ["Check the prices."],
                code: ["Bad."],
            }),
            form,
        );

        expect(form.setError).toHaveBeenCalledWith("name", {
            type: SERVER_ERROR,
            message: "Too long.",
        });
        expect(form.setError).toHaveBeenCalledWith("root.server", {
            type: SERVER_ERROR,
            message: "Check the prices. Bad.",
        });
    });

    it("shows a general message for other errors", () => {
        const form = fakeForm({ name: "" });
        applyServerErrors(new Error("Network Error"), form);

        expect(form.setError).toHaveBeenCalledWith("root.server", {
            type: SERVER_ERROR,
            message: expect.stringContaining("No connection to the server"),
        });
    });
    it("puts errors of nested lines under their fields", () => {
        const form = fakeForm({ supplier: "", items: [] });
        applyServerErrors(
            apiError(400, {
                supplier: ["Select a supplier"],
                items: [{}, { target_cell: ["Select a target cell"], quantity: ["Too big."] }],
            }),
            form,
        );

        expect(form.setError.mock.calls).toEqual([
            ["supplier", { type: SERVER_ERROR, message: "Select a supplier" }],
            ["items.1.target_cell", { type: SERVER_ERROR, message: "Select a target cell" }],
            ["items.1.quantity", { type: SERVER_ERROR, message: "Too big." }],
        ]);
    });
});
