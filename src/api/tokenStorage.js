import { createTokenStore } from "shared";

const webStorage = {
    getItem: async (key) => localStorage.getItem(key),
    setItem: async (key, value) => localStorage.setItem(key, value),
    removeItem: async (key) => localStorage.removeItem(key),
};

export const tokens = createTokenStore(webStorage);
