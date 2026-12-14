import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ConfirmDialog from "./ConfirmDialog";

const renderDialog = (props = {}) => {
    const handlers = { onOpenChange: vi.fn(), onConfirm: vi.fn() };
    render(
        <ConfirmDialog
            open
            title="Delete product?"
            description="This cannot be undone."
            {...handlers}
            {...props}
        />,
    );
    return handlers;
};

describe("ConfirmDialog", () => {
    it("shows the question and a destructive button", () => {
        renderDialog();
        expect(
            screen.getByRole("alertdialog", { name: "Delete product?" }),
        ).toHaveAccessibleDescription("This cannot be undone.");
        expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
    });

    it("confirms", async () => {
        const { onConfirm } = renderDialog();
        await userEvent.setup().click(screen.getByRole("button", { name: "Delete" }));
        expect(onConfirm).toHaveBeenCalledOnce();
    });

    it("cancels with the button and with Escape", async () => {
        const user = userEvent.setup();
        const { onOpenChange, onConfirm } = renderDialog();

        await user.click(screen.getByRole("button", { name: "Cancel" }));
        await user.keyboard("{Escape}");

        expect(onOpenChange).toHaveBeenNthCalledWith(1, false);
        expect(onOpenChange).toHaveBeenNthCalledWith(2, false);
        expect(onConfirm).not.toHaveBeenCalled();
    });

    it("cannot be closed while the action is running", async () => {
        const user = userEvent.setup();
        const { onOpenChange } = renderDialog({ pending: true });

        expect(screen.getByRole("button", { name: "Delete" })).toBeDisabled();
        await user.keyboard("{Escape}");
        expect(onOpenChange).not.toHaveBeenCalled();
    });
});
