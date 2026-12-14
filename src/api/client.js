import axios from "axios";
import { AUTH_URLS, createAuthApi } from "shared";
import i18n from "@/i18n";
import { tokens } from "./tokenStorage";

const baseURL = import.meta.env.VITE_API_URL || "/api";

export const api = axios.create({ baseURL });

const plainApi = axios.create({ baseURL });
const plainAuthApi = createAuthApi(plainApi);

const NO_REFRESH_URLS = [AUTH_URLS.login, AUTH_URLS.refresh];

let refreshPromise = null;

async function refreshAccessToken() {
    const refresh = await tokens.getRefresh();
    if (!refresh) throw new Error("No refresh token");
    const data = await plainAuthApi.refresh(refresh);
    await tokens.setTokens({ access: data.access, refresh: data.refresh });
    return data.access;
}

function getAccessTokenOnce() {
    if (!refreshPromise) {
        refreshPromise = refreshAccessToken().finally(() => {
            refreshPromise = null;
        });
    }
    return refreshPromise;
}

async function logoutAndRedirect() {
    await tokens.clear();
    if (window.location.pathname !== "/login") {
        window.location.assign("/login");
    }
}

api.interceptors.request.use(async (config) => {
    const access = await tokens.getAccess();
    if (access) config.headers.Authorization = `Bearer ${access}`;
    config.headers["Accept-Language"] = i18n.resolvedLanguage || "en";
    return config;
});

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const original = error.config;
        const status = error.response?.status;
        const skip = !original || original._retry || NO_REFRESH_URLS.includes(original.url);

        if (status === 401 && original?._retry) {
            await logoutAndRedirect();
        }
        if (status !== 401 || skip) {
            return Promise.reject(error);
        }

        original._retry = true;
        try {
            const access = await getAccessTokenOnce();
            original.headers.Authorization = `Bearer ${access}`;
            return api(original);
        } catch {
            await logoutAndRedirect();
            return Promise.reject(error);
        }
    },
);
