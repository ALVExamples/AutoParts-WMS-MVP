import { describe, expect, it } from "vitest";
import en from "./locales/en.json";

const sources = import.meta.glob(["../**/*.{js,jsx}", "!../**/*.test.{js,jsx}"], {
    query: "?raw",
    import: "default",
    eager: true,
});

const KEY = /(?:\bt\(\s*|\b(?:labelKey|titleKey)[:=]\s*\{?)"([\w.]+)"/g;

const exists = (key) =>
    key
        .split(".")
        .reduce((node, part) => (node && typeof node === "object" ? node[part] : undefined), en) !==
    undefined;

describe("translation keys used in code", () => {
    it("exist in en.json", () => {
        const missing = Object.entries(sources).flatMap(([file, text]) =>
            [...text.matchAll(KEY)]
                .map((match) => match[1])
                .filter((key) => !exists(key))
                .map((key) => `${file}: ${key}`),
        );
        expect(missing).toEqual([]);
    });
});
