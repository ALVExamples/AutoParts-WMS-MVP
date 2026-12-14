export const AUTH_URLS = Object.freeze({
    login: "/auth/login/",
    refresh: "/auth/refresh/",
    currentUser: "/accounts/current-user/",
});

export function createAuthApi(http) {
    return {
        login: (username, password) =>
            http.post(AUTH_URLS.login, { username, password }).then((r) => r.data),
        refresh: (refresh) => http.post(AUTH_URLS.refresh, { refresh }).then((r) => r.data),
        currentUser: () => http.get(AUTH_URLS.currentUser).then((r) => r.data),
    };
}
