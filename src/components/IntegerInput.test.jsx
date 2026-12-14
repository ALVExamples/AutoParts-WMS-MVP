import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import IntegerInput from "./IntegerInput";

function Example({ initial = "" }) {
    const [value, setValue] = useState(initial);
    return <IntegerInput aria-label="Quantity" value={value} onValueChange={setValue} />;
}

const setup = (initial) => {
    render(<Example initial={initial} />);
    return { user: userEvent.setup(), input: screen.getByRole("textbox", { name: "Quantity" }) };
};

describe("IntegerInput", () => {
    it("accepts typed digits only", async () => {
        const { user, input } = setup();
        await user.type(input, "-1a2e,3.+");
        expect(input).toHaveValue("123");
    });

    it("can be cleared", async () => {
        const { user, input } = setup("12");
        await user.clear(input);
        expect(input).toHaveValue("");
    });

    it.each([
        ["25", "25"],
        [" 1 000\t", "1000"],
        ["1 000", "1000"],
    ])("accepts pasted %j", async (pasted, expected) => {
        const { user, input } = setup();
        await user.click(input);
        await user.paste(pasted);
        expect(input).toHaveValue(expected);
    });

    it.each(["-3", "10,5", "10.5", "1e3", "12 шт"])("ignores pasted %j", async (pasted) => {
        const { user, input } = setup("7");
        await user.click(input);
        await user.paste(pasted);
        expect(input).toHaveValue("7");
    });
});
