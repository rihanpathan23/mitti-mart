import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import {
  api,
  clearStoredToken,
  getStoredToken,
  setStoredToken,
  User,
  UserRole,
} from '../lib/api';
import { changeAppLanguage, SUPPORTED_LANGUAGES, SupportedLangCode } from '../i18n';

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role?: Extract<UserRole, 'CUSTOMER' | 'SUPPLIER'>;
  preferredLang?: SupportedLangCode;
  address?: string;
  latitude?: number;
  longitude?: number;
}

export interface UpdateProfilePayload {
  name?: string;
  phone?: string;
  preferredLang?: SupportedLangCode;
  address?: string;
  latitude?: number | null;
  longitude?: number | null;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: RegisterPayload) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  updateProfile: (payload: UpdateProfilePayload) => Promise<User>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const syncUserLanguage = (lang?: string | null) => {
  if (lang && SUPPORTED_LANGUAGES.some((item) => item.code === lang)) {
    changeAppLanguage(lang as SupportedLangCode);
  }
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const res = await api.get<{ user: User }>('/auth/me');
      setUser(res.data.user);
    } catch {
      clearStoredToken();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const login = useCallback(async (email: string, password: string): Promise<User> => {
    const res = await api.post<{ token: string; user: User }>('/auth/login', {
      email,
      password,
    });
    setStoredToken(res.data.token);
    setUser(res.data.user);
    syncUserLanguage(res.data.user.preferredLang);
    return res.data.user;
  }, []);

  const register = useCallback(async (payload: RegisterPayload): Promise<User> => {
    const res = await api.post<{ token: string; user: User }>('/auth/register', payload);
    setStoredToken(res.data.token);
    setUser(res.data.user);
    if (payload.preferredLang) {
      syncUserLanguage(payload.preferredLang);
    }
    return res.data.user;
  }, []);

  const logout = useCallback(() => {
    clearStoredToken();
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (payload: UpdateProfilePayload): Promise<User> => {
    const res = await api.patch<{ user: User }>('/auth/profile', payload);
    setUser(res.data.user);
    if (payload.preferredLang) {
      syncUserLanguage(payload.preferredLang);
    }
    return res.data.user;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        refreshUser,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}