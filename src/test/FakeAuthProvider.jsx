import { useMemo, useState } from "react";
import { AuthContext } from "@/auth/AuthContext";

export default function FakeAuthProvider({ initialUser, isLoading, login, logout, children }) {
    const [user, setUser] = useState(initialUser);

    const value = useMemo(
        () => ({
            user,
            isLoading,
            login: async (...args) => {
                const loggedIn = await login(...args);
                setUser(loggedIn);
                return loggedIn;
            },
            logout: async () => {
                await logout();
                setUser(null);
            },
        }),
        [user, isLoading, login, logout],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
