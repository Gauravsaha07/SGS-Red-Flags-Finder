import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { api, fetchUsageApi } from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const locationRef = useRef(location.pathname);
  locationRef.current = location.pathname;

  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem("docusaathi_token"));
  const [usage, setUsage] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem("docusaathi_token")));

  const logout = useCallback(() => {
    localStorage.removeItem("docusaathi_token");
    setToken(null);
    setUser(null);
    setUsage(null);
  }, []);

  const refreshUsage = useCallback(async () => {
    const stored = localStorage.getItem("docusaathi_token");
    if (!stored) return null;
    try {
      const res = await fetchUsageApi();
      setUsage(res.data);
      return res.data;
    } catch {
      return null;
    }
  }, []);

  const fetchMe = useCallback(async () => {
    const stored = localStorage.getItem("docusaathi_token");
    if (!stored) {
      setLoading(false);
      return;
    }
    try {
      const res = await api.get("/auth/me");
      setUser(res.data.user);
      if (res.data.usage) {
        setUsage(res.data.usage);
      }
    } catch {
      logout();
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  // Global 401 handler: clear stale token, notify user, redirect to /login preserving return path
  useEffect(() => {
    let lastHandled = 0;
    const handleUnauthorized = (event) => {
      const now = Date.now();
      logout();
      if (now - lastHandled > 1200) {
        lastHandled = now;
        toast.error(
          event?.detail?.message ||
            "Analyze karne ke liye pehle login karein."
        );
      }
      const currentPath = locationRef.current;
      if (currentPath !== "/login" && currentPath !== "/register") {
        navigate("/login", { state: { from: currentPath }, replace: true });
      }
    };

    window.addEventListener("docusaathi:unauthorized", handleUnauthorized);
    return () => {
      window.removeEventListener("docusaathi:unauthorized", handleUnauthorized);
    };
  }, [logout, navigate]);

  const login = async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    localStorage.setItem("docusaathi_token", res.data.token);
    setToken(res.data.token);
    setUser(res.data.user);
    await refreshUsage();
    return res.data.user;
  };

  const register = async (name, email, password) => {
    const res = await api.post("/auth/register", { name, email, password });
    localStorage.setItem("docusaathi_token", res.data.token);
    setToken(res.data.token);
    setUser(res.data.user);
    await refreshUsage();
    return res.data.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        usage,
        setUsage,
        refreshUsage,
        loading,
        isAuthenticated: Boolean(user && token),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
