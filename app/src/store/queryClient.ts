import { QueryClient } from '@tanstack/react-query';
import { cacheStorage } from './mmkv';
import { Task, Habit } from '../types';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      gcTime: 1000 * 60 * 30,
      retry: 2,
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 10_000),
    },
    mutations: {
      retry: 0,
    },
  },
});

export function persistTasksToCache(tasks: Task[]): void {
  cacheStorage.setTasks(tasks);
}

export function persistHabitsToCache(habits: Habit[]): void {
  cacheStorage.setHabits(habits);
}
