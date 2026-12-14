import { useCallback, useContext } from "react";
import { can } from "shared";
import { AuthContext } from "./AuthContext";

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth must be used inside AuthProvider");
    return context;
}

export function useCan() {
    const { user } = useAuth();
    return useCallback((action) => can(user, action), [user]);
}
