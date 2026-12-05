import {createContext, useContext, useEffect, useState} from 'react';

const AuthContext = createContext(null);

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

export function AuthProvider({children}) {
    const [user, setUser] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);

    useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch(`${API_URL}/api/auth/me`, {
          method: "GET",
          credentials: "include"
        });

        const data = await response.json();

        if (response.ok && data.success) {
          setUser(data.user);
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("Authentication check failed:", error);
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    };

    checkAuth();
  }, []);

    const login = async(email, password)=> {
        const response = await fetch(`${API_URL}/api/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({email, password})
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Login failed");
        }

        setUser(data.user);

        return data;
    }

    const register = async(name, email, password) => {
        const response = await fetch(`${API_URL}/api/auth/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({name, email, password})
        });
        
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Registration failed");
        }

        setUser(data.user);

        return data;
    }

    const logout = async () => {
        const response = await fetch(`${API_URL}/api/auth/logout`, {
        method: "POST",
        credentials: "include"
        });

        const data = await response.json();

        if (!response.ok) {
        throw new Error(data.message || "Logout failed");
        }

        setUser(null);

        return data;
    }

    return (
        <AuthContext.Provider value={{user, login, logout, register, authLoading}}>
            {children}
        </AuthContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    return useContext(AuthContext);
}