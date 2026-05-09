import { useMemo, useState } from "react";

export type UserRole = "Farmer" | "Agriculture Officer" | "Researcher" | "Admin";

const AUTH_KEY = "agrisense-auth";
const ROLE_KEY = "agrisense-role";
const EMAIL_KEY = "agrisense-email";

function readStored(key: string) {
  return localStorage.getItem(key) ?? sessionStorage.getItem(key);
}

function clearAuthStorage() {
  [localStorage, sessionStorage].forEach((storage) => {
    storage.removeItem(AUTH_KEY);
    storage.removeItem(ROLE_KEY);
    storage.removeItem(EMAIL_KEY);
  });
}

export function useAuth() {
  const [token, setToken] = useState<string | null>(() => readStored(AUTH_KEY));
  const [role, setRole] = useState<UserRole>(() => (readStored(ROLE_KEY) as UserRole) || "Farmer");
  const [email, setEmail] = useState<string>(() => readStored(EMAIL_KEY) || "demo@agrisense.ai");

  const isAuthenticated = useMemo(() => Boolean(token), [token]);

  function login(userEmail: string, selectedRole: UserRole, remember: boolean) {
    const storage = remember ? localStorage : sessionStorage;
    const generatedToken = `mock-${userEmail}-${Date.now()}`;
    clearAuthStorage();
    storage.setItem(AUTH_KEY, generatedToken);
    storage.setItem(ROLE_KEY, selectedRole);
    storage.setItem(EMAIL_KEY, userEmail);
    setToken(generatedToken);
    setRole(selectedRole);
    setEmail(userEmail);
  }

  function logout() {
    clearAuthStorage();
    setToken(null);
    setRole("Farmer");
    setEmail("demo@agrisense.ai");
  }

  return { isAuthenticated, role, email, login, logout };
}
