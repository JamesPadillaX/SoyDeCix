import { useState, useEffect, createContext, useContext, ReactNode, useCallback } from 'react';
import { Usuario } from '../types';

interface AuthContextType {
  user: Usuario | null;
  token: string | null;
  loading: boolean;
  login: (user: Usuario, token: string) => void;
  logout: () => void;
  updateUser: (user: Usuario) => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Usuario | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load persisted session from localStorage
    const savedToken = localStorage.getItem('cix_auth_token');
    const savedUser = localStorage.getItem('cix_auth_user');

    if (savedToken && savedUser) {
      try {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      } catch (err) {
        // Corrupted cache — safely clear
        localStorage.removeItem('cix_auth_token');
        localStorage.removeItem('cix_auth_user');
      }
    }
    setLoading(false);
  }, []);

  const login = (newUser: Usuario, newToken: string) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('cix_auth_token', newToken);
    localStorage.setItem('cix_auth_user', JSON.stringify(newUser));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('cix_auth_token');
    localStorage.removeItem('cix_auth_user');
  };

  const updateUser = (updatedUser: Usuario) => {
    setUser(updatedUser);
    localStorage.setItem('cix_auth_user', JSON.stringify(updatedUser));
  };

  /**
   * Fetches the latest profile from the server and updates the local state.
   * Call this after role changes so the user sees updated permissions
   * without having to re-login.
   */
  const refreshProfile = useCallback(async () => {
    const currentToken = localStorage.getItem('cix_auth_token');
    if (!currentToken) return;

    try {
      const res = await fetch('/api/auth/profile', {
        headers: { Authorization: `Bearer ${currentToken}` }
      });

      if (res.ok) {
        const data = await res.json();
        const freshUser: Usuario = data.user;
        setUser(freshUser);
        localStorage.setItem('cix_auth_user', JSON.stringify(freshUser));
      } else if (res.status === 401) {
        // Token expired — force logout
        logout();
      }
    } catch (err) {
      // Network error — keep local state, don't log out
      console.warn('[Auth] No se pudo refrescar el perfil:', err);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, updateUser, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
