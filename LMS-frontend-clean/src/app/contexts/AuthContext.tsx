import { createContext, useContext, useState, useEffect } from "react";
import type { ReactNode } from "react";import { api } from "../services/api";

export type UserRole = "Student" | "Lecturer" | "Admin";

export interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: UserRole;
  avatar?: string;
}

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function normalizeRole(role: string): UserRole {
  if (role === "Admin") return "Admin";
  if (role === "Lecturer") return "Lecturer";
  return "Student";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("lms_user");

    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem("lms_user");
      }
    }

    setIsLoading(false);
  }, []);

  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      setIsLoading(true);

      const data = await api.login(username, password);

      if (!data.user) {
        return false;
      }

      const mappedUser: User = {
        id: data.user.MaSoTaiKhoan,
        username: data.user.TenDangNhap,
        email: data.user.Email,
        fullName: data.user.HoVaTen,
        role: normalizeRole(data.user.VaiTro),
      };

      setUser(mappedUser);
      localStorage.setItem("lms_user", JSON.stringify(mappedUser));

      return true;
    } catch (error) {
      console.error("Login error:", error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("lms_user");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        isAuthenticated: !!user,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}