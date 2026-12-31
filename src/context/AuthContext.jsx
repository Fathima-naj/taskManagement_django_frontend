import { createContext, useContext, useEffect, useState } from "react";

import api, { getCSRFToken } from "../services/api";

const AuthContext = createContext();


export function AuthProvider({ children }) {

    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let mounted = true;

     const restoreSession = async () => {
    try {
        await getCSRFToken();
        const response = await api.post("token/refresh/");
        if (response.data?.message !== "Token refreshed") {
            throw new Error("The API did not return a refreshed session.");
        }

        if (mounted) {
            setIsAuthenticated(true);
        }
    } catch {
        if (mounted) {
            setIsAuthenticated(false);
        }
    } finally {
        if (mounted) {
            setIsLoading(false);
        }
    }
};

        restoreSession();
        return () => {
            mounted = false;
        };
    }, []);

   const login = async (username, password) => {
    await getCSRFToken();

    const response = await api.post("login/", {
        username,
        password
    });

    if (response.data?.message !== "Login successful") {
        throw new Error("The API did not confirm the login.");
    }

    setIsAuthenticated(true);
};


    const logout = async () => {
        try {
            await api.post("logout/");
        } finally {
            setIsAuthenticated(false);
        }

    };


    return (

        <AuthContext.Provider
            value={{
                isAuthenticated,
                isLoading,
                login,
                logout
            }}
        >

            {children}

        </AuthContext.Provider>

    );

}


export function useAuth() {

    return useContext(AuthContext);

}