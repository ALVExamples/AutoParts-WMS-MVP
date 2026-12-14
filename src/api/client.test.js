import { beforeEach, describe, expect, it, vi } from "vitest";

const refresh = vi.fn();

vi.mock("shared", async (importOriginal) => ({
    ...(await importOriginal()),
    createAuthApi: () => ({ refresh }),
}));

const unauthorized = (config) =>
    Promise.reject(Object.assign(new Error("401"), { config, response: { status: 401, config } }));

async function setup(handler) {
    vi.resetModules();
    const { api } = await import("./client");
    const { tokens } = await import("./tokenStorage");
    const seen = [];
    api.defaults.adapter = (config) => {
        seen.push({ url: config.url, authorization: config.headers.Authorization });
        return handler(config, seen.length);
    };
    return { api, tokens, seen };
}

const ok = (config, data = {}) =>
    Promise.resolve({ data, status: 200, statusText: "OK", headers: {}, config });

describe("api client", () => {
    beforeEach(() => {
        refresh.mockReset();
        window.history.pushState({}, "", "/login");
    });

    it("sends the access token and the interface language", async () => {
        const { api, tokens } = await setup((config) => ok(config, config.headers));
        await tokens.setTokens({ access: "a1", refresh: "r1" });
        const i18n = (await import("@/i18n")).default;
        await i18n.changeLanguage("uk");

        const { data } = await api.get("/catalog/products/");

        expect(data.Authorization).toBe("Bearer a1");
        expect(data["Accept-Language"]).toBe("uk");
    });

    it("refreshes the token once for parallel 401 responses and repeats the requests", async () => {
        refresh.mockResolvedValue({ access: "a2", refresh: "r2" });
        const { api, tokens, seen } = await setup((config) =>
            config.headers.Authorization === "Bearer a2"
                ? ok(config, config.url)
                : unauthorized(config),
        );
        await tokens.setTokens({ access: "a1", refresh: "r1" });

        const results = await Promise.all([api.get("/one/"), api.get("/two/")]);

        expect(results.map((r) => r.data)).toEqual(["/one/", "/two/"]);
        expect(refresh).toHaveBeenCalledTimes(1);
        expect(refresh).toHaveBeenCalledWith("r1");
        expect(await tokens.getAccess()).toBe("a2");
        expect(await tokens.getRefresh()).toBe("r2");
        expect(seen.filter((r) => r.authorization === "Bearer a2")).toHaveLength(2);
    });

    it("signs out when the token cannot be refreshed", async () => {
        refresh.mockRejectedValue(new Error("expired"));
        const { api, tokens } = await setup(unauthorized);
        await tokens.setTokens({ access: "a1", refresh: "r1" });

        await expect(api.get("/catalog/products/")).rejects.toMatchObject({
            response: { status: 401 },
        });

        expect(await tokens.getAccess()).toBeNull();
        expect(await tokens.getRefresh()).toBeNull();
    });

    it("signs out when a refreshed token is rejected after a password change", async () => {
        refresh.mockResolvedValue({ access: "a2" });
        const { api, tokens, seen } = await setup(unauthorized);
        await tokens.setTokens({ access: "a1", refresh: "r1" });

        await expect(api.get("/catalog/products/")).rejects.toMatchObject({
            response: { status: 401 },
        });

        expect(seen).toHaveLength(2);
        expect(await tokens.getAccess()).toBeNull();
    });

    it("does not refresh without a refresh token or for the login request", async () => {
        const { api, seen } = await setup(unauthorized);

        await expect(api.post("/auth/login/", {})).rejects.toMatchObject({
            response: { status: 401 },
        });
        await expect(api.get("/catalog/products/")).rejects.toMatchObject({
            response: { status: 401 },
        });

        expect(refresh).not.toHaveBeenCalled();
        expect(seen).toHaveLength(2);
    });

    it("uses /api by default and the address from VITE_API_URL when it is set", async () => {
        let client = await setup((config) => ok(config, config.baseURL));
        expect((await client.api.get("/x/")).data).toBe("/api");

        vi.stubEnv("VITE_API_URL", "https://wms.example.com/api");
        client = await setup((config) => ok(config, config.baseURL));
        expect((await client.api.get("/x/")).data).toBe("https://wms.example.com/api");
        vi.unstubAllEnvs();
    });

    it("passes other errors through without retrying", async () => {
        const { api, seen } = await setup((config) =>
            Promise.reject(Object.assign(new Error("500"), { config, response: { status: 500 } })),
        );

        await expect(api.get("/reports/stock/")).rejects.toMatchObject({
            response: { status: 500 },
        });
        expect(seen).toHaveLength(1);
    });
});
