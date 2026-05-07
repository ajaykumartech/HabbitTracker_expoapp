import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authApi } from '../api/auth';
import { authStorage } from '../store/mmkv';
import { User } from '../types';

export function useAuth() {
  const qc = useQueryClient();

  const { data: user, isLoading } = useQuery<User | null>({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      const token = authStorage.getToken();
      if (!token) return null;
      try {
        return await authApi.getMe();
      } catch {
        authStorage.clear();
        return null;
      }
    },
    staleTime: Infinity,
  });

  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      authStorage.setToken(data.token);
      authStorage.setUser(data.user);
      qc.setQueryData(['auth', 'me'], data.user);
    },
  });

  const signupMutation = useMutation({
    mutationFn: authApi.signup,
  });

  const verifyEmailMutation = useMutation({
    mutationFn: authApi.verifyEmail,
    onSuccess: (data) => {
      authStorage.setToken(data.token);
    },
  });

  const resendVerificationMutation = useMutation({
    mutationFn: authApi.resendVerification,
  });

  const logout = () => {
    authStorage.clear();
    qc.setQueryData(['auth', 'me'], null);
    qc.clear();
  };

  return {
    user: user ?? null,
    isLoading,
    isAuthenticated: !!user,
    login: loginMutation,
    signup: signupMutation,
    verifyEmail: verifyEmailMutation,
    resendVerification: resendVerificationMutation,
    logout,
  };
}
