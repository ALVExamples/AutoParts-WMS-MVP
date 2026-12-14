import { useCallback, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { authApi, tokens } from "@/api";
import { AuthContext, CURRENT_USER_KEY } from "./AuthContext";

async function loadCurrentUser() {
    const [access, refresh] = await Promise.all([tokens.getAccess(), tokens.getRefresh()]);
    if (!access && !refresh) return null;
    try {
        return await authApi.currentUser();
    } catch {
        return null;
    }
}

export default function AuthProvider({ children }) {
    const queryClient = useQueryClient();

    const { data: user = null, isPending } = useQuery({
        queryKey: CURRENT_USER_KEY,
        queryFn: loadCurrentUser,
        staleTime: Infinity,
        retry: false,
        meta: { silent: true },
    });

    const login = useCallback(
        async (username, password) => {
            const data = await authApi.login(username, password);
            await tokens.setTokens(data);
            const currentUser = await authApi.currentUser();
            queryClient.setQueryData(CURRENT_USER_KEY, currentUser);
            return currentUser;
        },
        [queryClient],
    );

    const logout = useCallback(async () => {
        await tokens.clear();
        queryClient.removeQueries({
            predicate: (query) => query.queryKey[0] !== CURRENT_USER_KEY[0],
        });
        queryClient.setQueryData(CURRENT_USER_KEY, null);
    }, [queryClient]);

    const value = useMemo(
        () => ({ user, isLoading: isPending, login, logout }),
        [user, isPending, login, logout],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
