import { createContext, useContext, useState } from "react";
import api from "../api/client";
import { clearProductCache } from "../lib/offlineDb";
import { ENDPOINTS } from "../api/endpoints";
import { getErrorMessage } from "../lib/errors";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });
  const [business, setBusiness] = useState(() => {
    const saved = localStorage.getItem("business");
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(false);

  async function login(email, password) {
    setLoading(true);
    try {
      const { data } = await api.post(ENDPOINTS.login, { email, password });
      const { user: u, business: b, accessToken } = data.data;
      localStorage.setItem("accessToken", accessToken);
      localStorage.setItem("user", JSON.stringify(u));
      localStorage.setItem("business", JSON.stringify(b));
      setUser(u);
      setBusiness(b);
      return { success: true };
    } catch (err) {
    return { success: false, message: getErrorMessage(err, "Login failed") };
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    try { await api.post(ENDPOINTS.logout); } catch (e) {}
    await clearProductCache();
    localStorage.removeItem("accessToken");
    localStorage.removeItem("user");
    localStorage.removeItem("business");
    setUser(null);
    setBusiness(null);
  }

  function can(permission) {
    if (!user) return false;
    if (user.role === "owner") return true;
    return (user.permissions || []).includes(permission);
  }

  return (
    <AuthContext.Provider value={{ user, business, loading, login, logout, can, setBusiness }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}