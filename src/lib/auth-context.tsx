'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api/client';
import { UserProfile } from './api/types';

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  isLoggedIn: boolean;
  isPlatformAdmin: boolean;
  isStaff: boolean;
  isDeptAdmin: (deptIdOrSlug?: string) => boolean;
  isMentor: (deptIdOrSlug?: string) => boolean;
  isModerator: (deptIdOrSlug?: string) => boolean;
  login: (data: { email: string; password: string }) => Promise<void>;
  register: (data: { email: string; name: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = async () => {
    try {
      const profile = await api.getMe();
      setUser(profile);
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (data: { email: string; password: string }) => {
    const res = await api.login(data);
    setUser(res.user);
  };

  const register = async (data: { email: string; name: string; password: string }) => {
    const res = await api.register(data);
    setUser(res.user);
  };

  const logout = async () => {
    try {
      await api.logout();
    } finally {
      setUser(null);
    }
  };

  const isPlatformAdmin = user?.globalRole === 'PLATFORM_ADMIN';
  const hasAnyMembership = Boolean(user?.memberships && user.memberships.length > 0);
  const isStaff = isPlatformAdmin || hasAnyMembership;

  const isDeptAdmin = (deptIdOrSlug?: string) => {
    if (isPlatformAdmin) return true;
    if (!user) return false;
    return user.memberships.some((m) => {
      const matchDept = !deptIdOrSlug || m.departmentId === deptIdOrSlug || m.departmentSlug === deptIdOrSlug;
      return matchDept && m.role === 'DEPARTMENT_ADMIN';
    });
  };

  const isMentor = (deptIdOrSlug?: string) => {
    if (isPlatformAdmin) return true;
    if (!user) return false;
    return user.memberships.some((m) => {
      const matchDept = !deptIdOrSlug || m.departmentId === deptIdOrSlug || m.departmentSlug === deptIdOrSlug;
      return matchDept && m.role === 'MENTOR';
    });
  };

  const isModerator = (deptIdOrSlug?: string) => {
    if (isPlatformAdmin) return true;
    if (!user) return false;
    return user.memberships.some((m) => {
      const matchDept = !deptIdOrSlug || m.departmentId === deptIdOrSlug || m.departmentSlug === deptIdOrSlug;
      return matchDept && m.role === 'MODERATOR';
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isLoggedIn: Boolean(user),
        isPlatformAdmin,
        isStaff,
        isDeptAdmin,
        isMentor,
        isModerator,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
