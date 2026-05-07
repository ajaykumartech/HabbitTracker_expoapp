import { api } from './client';
import { Task } from '../types';

export interface CreateTaskInput {
  title: string;
  description?: string;
  dueDate?: string;
}

export interface UpdateTaskInput extends Partial<CreateTaskInput> {
  isCompleted?: boolean;
}

export const tasksApi = {
  getAll: () => api.get<Task[]>('/tasks'),
  getById: (id: string) => api.get<Task>(`/tasks/${id}`),
  create: (data: CreateTaskInput) => api.post<Task>('/tasks', data),
  update: (id: string, data: UpdateTaskInput) => api.put<Task>(`/tasks/${id}`, data),
  delete: (id: string) => api.delete<{ message: string }>(`/tasks/${id}`),
  toggle: (id: string) => api.patch<Task>(`/tasks/${id}/toggle`),
};
