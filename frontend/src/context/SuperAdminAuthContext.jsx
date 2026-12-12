import { createContext, useContext, useState } from "react";
import { superAdminApi } from "../api/client";
import { ENDPOINTS } from "../api/endpoints";
import { getErrorMessage } from "../lib/errors";

const SuperAdminAuthContext = createContext(null);

export function SuperAdminAuthProvider({ children }) {
  const [superAdmin, setSuperAdmin] = useState(() => {
    const saved = localStorage.getItem("superAdmin");
    return saved ? JSON.parse(saved) : null;
  });

  async function login(email, password) {
    try {
      const { data } = await superAdminApi.post(ENDPOINTS.saLogin, { email, password });
      const { superAdmin: sa, accessToken } = data.data;
      localStorage.setItem("superAdminToken", accessToken);
      localStorage.setItem("superAdmin", JSON.stringify(sa));
      setSuperAdmin(sa);
      return { success: true };
    } catch (err) {
      return { success: false, message: getErrorMessage(err, "Login failed") };
    }
  }

  function logout() {
    localStorage.removeItem("superAdminToken");
    localStorage.removeItem("superAdmin");
    setSuperAdmin(null);
  }

  return (
    <SuperAdminAuthContext.Provider value={{ superAdmin, login, logout }}>
      {children}
    </SuperAdminAuthContext.Provider>
  );
}

export function useSuperAdminAuth() {
  return useContext(SuperAdminAuthContext);
}