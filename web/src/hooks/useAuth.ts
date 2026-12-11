import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authApi, userApi } from '../api';
import { useAuthStore } from '../store/authStore';

export const useUserProfile = () => {
  return useQuery({
    queryKey: ['userProfile'],
    queryFn: async () => {
      const res = await userApi.getMe();
      return res.data;
    },
  });
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { name?: string; phone?: string; address?: string }) => {
      const res = await userApi.updateMe(payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
    },
  });
};

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: 'user' | 'factory';
  factory_name?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  categories?: string[];
  phone?: string;
}

export interface VerifyOtpPayload {
  email: string;
  otp: string;
}

export interface ResendOtpPayload {
  email: string;
  purpose?: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  email: string;
  otp: string;
  new_password: string;
}

export function useAuth() {
  const { user, isAuthenticated, isLoading, setAuth, logout: storeLogout } = useAuthStore();

  const loginMutation = useMutation({
    mutationFn: async (payload: LoginPayload) => {
      const response = await authApi.login(payload);
      if (!response.success || !response.data) {
        throw new Error(response.message || 'Login failed. Please check your credentials.');
      }
      return response.data;
    },
    onSuccess: (data: any) => {
      const accessToken = data.tokens?.access_token || data.access_token;
      const refreshToken = data.tokens?.refresh_token || data.refresh_token || '';
      const userData = data.user;
      if (userData && accessToken) {
        setAuth(userData, accessToken, refreshToken);
      }
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (payload: RegisterPayload) => {
      const response = await authApi.register(payload);
      if (!response.success) {
        throw new Error(response.message || 'Registration failed. Please try again.');
      }
      return response;
    },
  });

  const forgotPasswordMutation = useMutation({
    mutationFn: async (payload: ForgotPasswordPayload) => {
      const response = await authApi.forgotPassword(payload);
      if (!response.success) {
        throw new Error(response.message || 'Failed to send password reset code.');
      }
      return response;
    },
  });

  const resetPasswordMutation = useMutation({
    mutationFn: async (payload: ResetPasswordPayload) => {
      const response = await authApi.resetPassword(payload);
      if (!response.success) {
        throw new Error(response.message || 'Failed to update password.');
      }
      return response;
    },
  });

  const verifyOtpMutation = useMutation({
    mutationFn: async (payload: VerifyOtpPayload) => {
      const response = await authApi.verifyOtp(payload);
      if (!response.success || !response.data) {
        throw new Error(response.message || 'OTP verification failed. Please try again.');
      }
      return response.data;
    },
    onSuccess: (data: any) => {
      const accessToken = data.tokens?.access_token || data.access_token;
      const refreshToken = data.tokens?.refresh_token || data.refresh_token || '';
      const userData = data.user;
      if (userData && accessToken) {
        setAuth(userData, accessToken, refreshToken);
      }
    },
  });

  const verifyResetOtpMutation = useMutation({
    mutationFn: async (payload: VerifyOtpPayload) => {
      const response = await authApi.verifyResetOtp(payload);
      if (!response.success) {
        throw new Error(response.message || 'Password reset code verification failed.');
      }
      return response;
    },
  });

  const resendOtpMutation = useMutation({
    mutationFn: async (payload: ResendOtpPayload) => {
      const response = await authApi.resendOtp(payload);
      if (!response.success) {
        throw new Error(response.message || 'Failed to resend verification OTP.');
      }
      return response;
    },
  });

  return {
    user,
    isAuthenticated,
    isLoading,
    login: loginMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    loginError: loginMutation.error,
    register: registerMutation.mutateAsync,
    isRegistering: registerMutation.isPending,
    registerError: registerMutation.error,
    forgotPassword: forgotPasswordMutation.mutateAsync,
    isSendingForgotPassword: forgotPasswordMutation.isPending,
    forgotPasswordError: forgotPasswordMutation.error,
    resetPassword: resetPasswordMutation.mutateAsync,
    isResettingPassword: resetPasswordMutation.isPending,
    resetPasswordError: resetPasswordMutation.error,
    verifyOtp: verifyOtpMutation.mutateAsync,
    isVerifyingOtp: verifyOtpMutation.isPending,
    verifyOtpError: verifyOtpMutation.error,
    verifyResetOtp: verifyResetOtpMutation.mutateAsync,
    isVerifyingResetOtp: verifyResetOtpMutation.isPending,
    verifyResetOtpError: verifyResetOtpMutation.error,
    resendOtp: resendOtpMutation.mutateAsync,
    isResendingOtp: resendOtpMutation.isPending,
    resendOtpError: resendOtpMutation.error,
    logout: storeLogout,
  };
}
