import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import api, {
  ApiError,
  TOKEN_STORAGE_KEY,
  UNAUTHORIZED_EVENT,
  getStoredToken,
} from '../services/api';

interface AdminContextValue {
  isAuthenticated: boolean;
  /** Resolves to an error message, or null on success */
  login: (password: string) => Promise<string | null>;
  logout: () => void;
}

const AdminContext = createContext<AdminContextValue | undefined>(undefined);

// eslint-disable-next-line react-refresh/only-export-components
export function useAdmin(): AdminContextValue {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used inside <AdminProvider>');
  }
  return context;
}

function storeToken(token: string | null) {
  try {
    if (token) sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    else sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Storage blocked: the session lasts until the page reloads
  }
}

export function AdminProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => getStoredToken() !== null);

  const logout = useCallback(() => {
    storeToken(null);
    setIsAuthenticated(false);
  }, []);

  // The API rejected the token (expired, or the server restarted)
  useEffect(() => {
    window.addEventListener(UNAUTHORIZED_EVENT, logout);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, logout);
  }, [logout]);

  const login = async (password: string): Promise<string | null> => {
    try {
      const { token } = await api.login(password);
      storeToken(token);
      setIsAuthenticated(true);
      return null;
    } catch (error) {
      return error instanceof ApiError ? error.message : 'Login failed. Please try again.';
    }
  };

  return (
    <AdminContext.Provider value={{ isAuthenticated, login, logout }}>
      {children}
    </AdminContext.Provider>
  );
}
