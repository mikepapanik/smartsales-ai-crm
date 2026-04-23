/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useMemo, useState } from "react";

const AuthContext = createContext(null);

const TOKEN_KEY = "token";
const USER_KEY = "user";

const normalizeUser = (authResponse) => ({
    id: authResponse?.id ?? null,
    fullName: authResponse?.fullName ?? "",
    email: authResponse?.email ?? "",
    phone: authResponse?.phone ?? "",
    companyName: authResponse?.companyName ?? "",
    jobTitle: authResponse?.jobTitle ?? "",
    active: authResponse?.active ?? true,
    roles: Array.isArray(authResponse?.roles) ? authResponse.roles : [],
});

const getStoredUser = () => {
    try {
        const storedUser = localStorage.getItem(USER_KEY);
        return storedUser ? JSON.parse(storedUser) : null;
    } catch {
        localStorage.removeItem(USER_KEY);
        return null;
    }
};

export function AuthProvider({ children }) {
    const [user, setUser] = useState(getStoredUser);

    const login = (authResponse) => {
        const normalizedUser = normalizeUser(authResponse);

        if (authResponse?.token) {
            localStorage.setItem(TOKEN_KEY, authResponse.token);
        }

        localStorage.setItem(USER_KEY, JSON.stringify(normalizedUser));
        setUser(normalizedUser);
    };

    const logout = () => {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        setUser(null);
    };

    const updateUser = (partialUserData) => {
        setUser((prevUser) => {
            const updatedUser = {
                ...prevUser,
                ...partialUserData,
            };

            localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
            return updatedUser;
        });
    };

    const value = useMemo(
        () => ({
            user,
            isAuthenticated: !!user,
            login,
            logout,
            updateUser,
        }),
        [user]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }

    return context;
}