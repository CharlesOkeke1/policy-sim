import { useEffect, useState, createContext, useContext, useCallback } from "react";
import type { ApiResponse, AuthContextType, LoginRequest, User } from "../dtos/Models";
import { loginUser, logoutUser } from "./ApiService";
import { isUserAuthenticated } from "./AuthContextManager";
import { useNavigate } from "react-router";
import type { ToastData } from "../components/Dashboard";
import { useToast } from "./ToastContext";
import { produrl } from "../utils/FetchWrapper";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | undefined>(undefined);
    const [loading, setLoading] = useState(true);
    const isAuthenticated = user !== undefined;
    const router = useNavigate();

    useEffect(() => {
        if (!isAuthenticated) authenticate();         
    }, []);

    const authenticate = useCallback(async () => {
        try {
            const authenticatedUser = await isUserAuthenticated();
            setUser(authenticatedUser);
        } catch (error) {
            console.error("Provider error:", error);

            setUser(undefined);
            router("/login");
        } finally {
            setLoading(false);
        }
    }, [router]);

    async function login(req: LoginRequest): Promise<ApiResponse<any>> {
        const api = `${produrl}/api/au/users/login`;

        const response = await fetch(api, {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(req)
        });

        const res: ApiResponse<any> = await response.json();

        if (res.code === 200 && res.result) {
            setUser({
                name: res.result.name,
                email: res.result.email,
                id: res.result.id
            });
        }

        return res;
    }

    async function logout(string: string): Promise<ApiResponse<any>> {
        setLoading(true);
        try {
            const res: ApiResponse<string> = await logoutUser(string);
            return res;
        } finally {
            setLoading(false);
        }
    }

    return (
        <AuthContext.Provider value={{
            user,
            setUser,
            loading,
            login,
            logout,
            authenticate,
            isAuthenticated
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used within AuthProvider");
    }

    return context;
}