import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { describe, expect, it, vi } from "vitest";
import i18n from "@/i18n";
import { applyServerErrors } from "@/lib/formErrors";
import Form from "./Form";
import FormRootError from "./FormRootError";
import SelectField from "./SelectField";
import TextField from "./TextField";

const schema = z.object({
    name: z.string().trim().min(1, "validation.required"),
    unit: z.string().min(1, "validation.required"),
});

function TestForm({ onSubmit }) {
    const form = useForm({
        resolver: zodResolver(schema),
        defaultValues: { name: "", unit: "" },
    });

    const handleSubmit = async (values) => {
        try {
            await onSubmit(values);
        } catch (error) {
            applyServerErrors(error, form);
        }
    };

    return (
        <Form form={form} onSubmit={handleSubmit}>
            <TextField name="name" label="Name" />
            <SelectField
                name="unit"
                label="Unit"
                placeholder="Choose…"
                options={[
                    { value: "pcs", label: "Pieces" },
                    { value: "l", label: "Litres" },
                ]}
            />
            <FormRootError />
            <button type="submit">Save</button>
        </Form>
    );
}

const apiError = (data) =>
    Object.assign(new Error("Request failed"), { response: { status: 400, data } });

describe("form fields", () => {
    it("shows translated messages and marks invalid fields", async () => {
        const onSubmit = vi.fn();
        render(<TestForm onSubmit={onSubmit} />);

        await userEvent.setup().click(screen.getByRole("button", { name: "Save" }));

        expect(await screen.findAllByText("This field is required.")).toHaveLength(2);
        const name = screen.getByLabelText("Name");
        expect(name).toHaveAttribute("aria-invalid", "true");
        expect(name).toHaveAccessibleDescription("This field is required.");
        expect(onSubmit).not.toHaveBeenCalled();
    });

    it("translates messages into Ukrainian", async () => {
        await i18n.changeLanguage("uk");
        render(<TestForm onSubmit={vi.fn()} />);

        await userEvent.setup().click(screen.getByRole("button", { name: "Save" }));

        expect(await screen.findAllByText("Обов'язкове поле.")).toHaveLength(2);
    });

    it("submits the values when the form is valid", async () => {
        const user = userEvent.setup();
        const onSubmit = vi.fn();
        render(<TestForm onSubmit={onSubmit} />);

        await user.type(screen.getByLabelText("Name"), "  Oil filter ");
        await user.click(screen.getByRole("combobox", { name: "Unit" }));
        await user.click(screen.getByRole("option", { name: "Litres" }));
        await user.click(screen.getByRole("button", { name: "Save" }));

        await waitFor(() =>
            expect(onSubmit).toHaveBeenCalledWith({ name: "Oil filter", unit: "l" }),
        );
    });

    it("shows server errors under the fields and above the form", async () => {
        const user = userEvent.setup();
        const onSubmit = vi.fn().mockRejectedValue(
            apiError({
                name: ["Category with this name already exists."],
                non_field_errors: ["Something is wrong with the whole form."],
            }),
        );
        render(<TestForm onSubmit={onSubmit} />);

        await user.type(screen.getByLabelText("Name"), "Filters");
        await user.click(screen.getByRole("combobox", { name: "Unit" }));
        await user.click(screen.getByRole("option", { name: "Pieces" }));
        await user.click(screen.getByRole("button", { name: "Save" }));

        expect(await screen.findByLabelText("Name")).toHaveAccessibleDescription(
            "Category with this name already exists.",
        );
        expect(screen.getByRole("alert")).toHaveTextContent(
            "Something is wrong with the whole form.",
        );
    });
});
