import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { api, getData } from "../api/client";

const AuthContext = createContext(null);

function readUser() {
  try {
    return JSON.parse(sessionStorage.getItem("mini-crm-user") || "null");
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() =>
    sessionStorage.getItem("mini-crm-token"),
  );
  const [user, setUser] = useState(readUser());
  const [checking, setChecking] = useState(Boolean(token));

  const logout = useCallback(() => {
    sessionStorage.removeItem("mini-crm-token");
    sessionStorage.removeItem("mini-crm-user");
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const onExpired = () => logout();
    window.addEventListener("crm:session-expired", onExpired);
    return () => window.removeEventListener("crm:session-expired", onExpired);
  }, [logout]);

  useEffect(() => {
    let alive = true;
    async function validateSession() {
      if (!token) {
        setChecking(false);
        return;
      }
      try {
        const response = await api.get("/auth/me");
        if (!alive) return;
        const current = getData(response);
        setUser(current);
        sessionStorage.setItem("mini-crm-user", JSON.stringify(current));
      } catch {
        if (alive) logout();
      } finally {
        if (alive) setChecking(false);
      }
    }
    validateSession();
    return () => {
      alive = false;
    };
  }, [token, logout]);

  const login = async (email, password) => {
    const response = await api.post("/auth/login", { email, password });
    const result = getData(response);
    const accessToken = result.accessToken || result.token;
    if (!accessToken)
      throw new Error("Login response did not include an access token.");
    const loggedInUser = result.user || result;
    sessionStorage.setItem("mini-crm-token", accessToken);
    sessionStorage.setItem("mini-crm-user", JSON.stringify(loggedInUser));
    setToken(accessToken);
    setUser(loggedInUser);
    return loggedInUser;
  };

  const value = useMemo(
    () => ({
      user,
      token,
      checking,
      login,
      logout,
      isAdmin: user?.role === "admin",
    }),
    [user, token, checking, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
