'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { login as loginApi, register as registerApi, logout as logoutApi, LoginParams, RegisterParams } from '@/lib/api/auth';
import { useAuthStore } from '@/stores/auth-store';

export function useAuth() {
  const router = useRouter();
  const { setUser, logout: clearAuth } = useAuthStore();

  const loginMutation = useMutation({
    mutationFn: (params: LoginParams) => loginApi(params),
    onSuccess: (data) => {
      setUser(data.user);
      router.push('/files');
    },
  });

  const registerMutation = useMutation({
    mutationFn: (params: RegisterParams) => registerApi(params),
    onSuccess: (data) => {
      setUser(data.user);
      router.push('/files');
    },
  });

  const logout = useCallback(() => {
    logoutApi();
    clearAuth();
    router.push('/login');
  }, [clearAuth, router]);

  return {
    login: loginMutation.mutate,
    register: registerMutation.mutate,
    logout,
    isLoggingIn: loginMutation.isPending,
    isRegistering: registerMutation.isPending,
    loginError: loginMutation.error?.message || null,
    registerError: registerMutation.error?.message || null,
  };
}
