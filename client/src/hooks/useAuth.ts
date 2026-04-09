import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import api from '@/lib/axios';
import { AuthResponse, LoginPayload } from '@/types';

export const useLogin = () => {
  return useMutation<AuthResponse, AxiosError, LoginPayload>({
    mutationFn: async (payload) => {
      const { data } = await api.post<AuthResponse>('/auth/login', payload);
      return data;
    },
    onSuccess: (data) => {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
    },
  });
};

export const useLogout = () => {
  return useMutation<{ message: string }, AxiosError, void>({
    mutationFn: async () => {
      const { data } = await api.post<{ message: string }>('/auth/logout');
      return data;
    },
    onSuccess: () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    },
    onError: () => {
      // Clear token even on error (e.g. expired token)
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    },
  });
};
