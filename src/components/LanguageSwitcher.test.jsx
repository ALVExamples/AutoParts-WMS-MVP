import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import LanguageSwitcher from "./LanguageSwitcher";

describe("LanguageSwitcher", () => {
    it("uses English by default", () => {
        render(<LanguageSwitcher />);
        expect(screen.getByRole("button", { name: "En" })).toHaveAttribute("aria-pressed", "true");
        expect(document.documentElement.lang).toBe("en");
    });

    it("switches to Ukrainian and remembers the choice", async () => {
        const user = userEvent.setup();
        render(<LanguageSwitcher />);

        await user.click(screen.getByRole("button", { name: "Uk" }));

        expect(screen.getByRole("button", { name: "Uk" })).toHaveAttribute("aria-pressed", "true");
        expect(screen.getByRole("group", { name: "Мова" })).toBeInTheDocument();
        expect(document.documentElement.lang).toBe("uk");
        expect(localStorage.getItem("language")).toBe("uk");
    });
});
