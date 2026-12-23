import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import api, { getStoredToken, setStoredToken } from '../api/axios';

const AuthContext = createContext(null);

function applyThemeClass(theme) {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  localStorage.setItem('expenseflow_theme', theme);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState(
    () => localStorage.getItem('expenseflow_theme') || 'light'
  );

  useEffect(() => {
    applyThemeClass(theme);
  }, [theme]);

  const hydrateUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      if (data.user?.theme) {
        setTheme(data.user.theme);
      }
    } catch {
      setStoredToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    hydrateUser();
  }, [hydrateUser]);

  useEffect(() => {
    const handleUnauthorized = () => {
      setStoredToken(null);
      setUser(null);
    };
    window.addEventListener('expenseflow:unauthorized', handleUnauthorized);
    return () =>
      window.removeEventListener('expenseflow:unauthorized', handleUnauthorized);
  }, []);

  const login = async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    setStoredToken(data.accessToken);
    setUser(data.user);
    if (data.user?.theme) {
      setTheme(data.user.theme);
    }
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    setStoredToken(data.accessToken);
    setUser(data.user);
    if (data.user?.theme) {
      setTheme(data.user.theme);
    }
    return data.user;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignore network errors during logout cleanup
    } finally {
      setStoredToken(null);
      setUser(null);
    }
  };

  const updateProfile = async (updates) => {
    const { data } = await api.put('/auth/profile', updates);
    setUser(data.user);
    if (data.user?.theme) {
      setTheme(data.user.theme);
    }
    return data.user;
  };

  const toggleTheme = async () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    if (user) {
      try {
        const { data } = await api.put('/auth/profile', { theme: nextTheme });
        setUser(data.user);
      } catch {
        // Keep local preference even if profile sync fails
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        theme,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        updateProfile,
        toggleTheme,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
