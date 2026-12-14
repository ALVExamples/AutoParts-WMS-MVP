import "@testing-library/jest-dom/vitest";
import { cleanup, configure } from "@testing-library/react";
import { afterEach, beforeEach } from "vitest";
import { api } from "@/api/client";
import i18n from "@/i18n";

configure({ asyncUtilTimeout: 5000 });

Element.prototype.hasPointerCapture ??= () => false;
Element.prototype.releasePointerCapture ??= () => {};
Element.prototype.scrollIntoView ??= () => {};
globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
};

api.defaults.adapter = () => Promise.reject(new Error("Network is disabled in tests"));

beforeEach(async () => {
    localStorage.clear();
    await i18n.changeLanguage("en");
});

afterEach(() => {
    cleanup();
});
