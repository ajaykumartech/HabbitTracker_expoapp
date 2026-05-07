import { api } from './client';
import { Habit } from '../types';

export interface CreateHabitInput {
  title: string;
  description?: string;
}

export const habitsApi = {
  getAll: () => api.get<Habit[]>('/habits'),
  getById: (id: string) => api.get<Habit>(`/habits/${id}`),
  create: (data: CreateHabitInput) => api.post<Habit>('/habits', data),
  update: (id: string, data: Partial<CreateHabitInput>) =>
    api.put<Habit>(`/habits/${id}`, data),
  delete: (id: string) => api.delete<{ message: string }>(`/habits/${id}`),
  complete: (id: string) => api.patch<Habit>(`/habits/${id}/complete`),
};
