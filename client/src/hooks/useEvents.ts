import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/axios';
import { IEvent, CreateEventPayload, UpdateEventPayload } from '@/types';
import { AxiosError } from 'axios';

const EVENTS_KEY = ['events'] as const;

export const useEvents = () => {
  return useQuery<IEvent[], AxiosError>({
    queryKey: EVENTS_KEY,
    queryFn: async () => {
      const { data } = await api.get<IEvent[]>('/events');
      return data;
    },
  });
};

export const useCreateEvent = () => {
  const queryClient = useQueryClient();
  return useMutation<IEvent, AxiosError, CreateEventPayload>({
    mutationFn: async (payload) => {
      const { data } = await api.post<IEvent>('/events', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EVENTS_KEY });
    },
  });
};

export const useUpdateEvent = () => {
  const queryClient = useQueryClient();
  return useMutation<IEvent, AxiosError, { id: string; payload: UpdateEventPayload }>({
    mutationFn: async ({ id, payload }) => {
      const { data } = await api.put<IEvent>(`/events/${id}`, payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EVENTS_KEY });
    },
  });
};

export const useDeleteEvent = () => {
  const queryClient = useQueryClient();
  return useMutation<{ message: string }, AxiosError, string>({
    mutationFn: async (id) => {
      const { data } = await api.delete<{ message: string }>(`/events/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EVENTS_KEY });
    },
  });
};
