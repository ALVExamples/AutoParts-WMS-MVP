const ACCESS_KEY = "access";
const REFRESH_KEY = "refresh";

export function createTokenStore(storage) {
    return {
        getAccess: () => storage.getItem(ACCESS_KEY),
        getRefresh: () => storage.getItem(REFRESH_KEY),
        async setTokens({ access, refresh }) {
            if (access) await storage.setItem(ACCESS_KEY, access);
            if (refresh) await storage.setItem(REFRESH_KEY, refresh);
        },
        async clear() {
            await storage.removeItem(ACCESS_KEY);
            await storage.removeItem(REFRESH_KEY);
        },
    };
}
