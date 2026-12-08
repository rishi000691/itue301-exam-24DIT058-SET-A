import { createContext, useCallback, useContext, useState } from 'react';

const STORAGE_KEY = 'swiftparcel-auth';
const EMPTY = { customer: null, token: null, role: null };

const AuthContext = createContext(null);

function readStoredAuth() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || EMPTY;
  } catch {
    return EMPTY; // corrupted value -> treat as logged out
  }
}

export function AuthProvider({ children }) {
  // Lazy initial state: localStorage is read once, before the first render,
  // so a page refresh on /book does not flash back to the login page.
  const [auth, setAuth] = useState(readStoredAuth);

  const login = useCallback((customer, token) => {
    const next = { customer, token, role: customer.role };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setAuth(next);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setAuth(EMPTY);
  }, []);

  return <AuthContext.Provider value={{ ...auth, login, logout }}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react/only-export-components
export const useAuth = () => useContext(AuthContext);
