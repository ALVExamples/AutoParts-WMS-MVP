import { describe, expect, it } from "vitest";
import en from "./locales/en.json";
import uk from "./locales/uk.json";

const flatKeys = (object, prefix = "") =>
    Object.entries(object).flatMap(([key, value]) =>
        typeof value === "object" ? flatKeys(value, `${prefix}${key}.`) : [`${prefix}${key}`],
    );

describe("locales", () => {
    it("en and uk have the same keys", () => {
        expect(flatKeys(uk).sort()).toEqual(flatKeys(en).sort());
    });

    it("has no empty translations", () => {
        const empty = [en, uk].flatMap((locale) =>
            flatKeys(locale).filter((key) => {
                const value = key.split(".").reduce((node, part) => node[part], locale);
                return !String(value).trim();
            }),
        );
        expect(empty).toEqual([]);
    });
});
