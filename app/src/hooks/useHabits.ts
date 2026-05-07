import { useQuery, useMutation, useQueryClient, onlineManager } from '@tanstack/react-query';
import { habitsApi, CreateHabitInput } from '../api/habits';
import { cacheStorage } from '../store/mmkv';
import { syncQueue } from '../store/syncQueue';
import { Habit } from '../types';

const HABITS_KEY = ['habits'];

function tempId() {
  return `temp-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function useHabits() {
  const qc = useQueryClient();

  const { data: habits = [], isLoading, isError } = useQuery<Habit[]>({
    queryKey: HABITS_KEY,
    queryFn: async () => {
      const data = await habitsApi.getAll();
      cacheStorage.setHabits(data);
      return data;
    },
    placeholderData: () => cacheStorage.getHabits<Habit>(),
    staleTime: 1000 * 60 * 2,
  });

  const createHabit = useMutation({
    mutationFn: habitsApi.create,
    onMutate: async (input: CreateHabitInput) => {
      await qc.cancelQueries({ queryKey: HABITS_KEY });
      const prev = qc.getQueryData<Habit[]>(HABITS_KEY) ?? [];

      const optimistic: Habit = {
        _id: tempId(),
        userId: '',
        title: input.title,
        description: input.description,
        frequency: 'daily',
        completedDates: [],
        currentStreak: 0,
        longestStreak: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      qc.setQueryData<Habit[]>(HABITS_KEY, [optimistic, ...prev]);

      if (!onlineManager.isOnline()) {
        syncQueue.enqueue({ type: 'CREATE_HABIT', payload: input as Record<string, unknown> });
        return { prev, offline: true };
      }

      return { prev, offline: false };
    },
    onError: (_err, _vars, context) => {
      if (context?.prev) qc.setQueryData(HABITS_KEY, context.prev);
    },
    onSuccess: (newHabit, _vars, context) => {
      if (!context?.offline) {
        qc.setQueryData<Habit[]>(HABITS_KEY, (old = []) =>
          old.map((h) => (h._id.startsWith('temp-') ? newHabit : h))
        );
      }
    },
    onSettled: (_data, _err, _vars, context) => {
      if (!context?.offline) qc.invalidateQueries({ queryKey: HABITS_KEY });
    },
  });

  const updateHabit = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateHabitInput> }) =>
      habitsApi.update(id, data),
    onMutate: async ({ id, data }) => {
      await qc.cancelQueries({ queryKey: HABITS_KEY });
      const prev = qc.getQueryData<Habit[]>(HABITS_KEY) ?? [];

      qc.setQueryData<Habit[]>(HABITS_KEY, (old = []) =>
        old.map((h) => (h._id === id ? { ...h, ...data } : h))
      );

      if (!onlineManager.isOnline()) {
        syncQueue.enqueue({ type: 'UPDATE_HABIT', payload: { id, ...data } as Record<string, unknown> });
        return { prev, offline: true };
      }

      return { prev, offline: false };
    },
    onError: (_err, _vars, context) => {
      if (context?.prev) qc.setQueryData(HABITS_KEY, context.prev);
    },
    onSettled: (_data, _err, _vars, context) => {
      if (!context?.offline) qc.invalidateQueries({ queryKey: HABITS_KEY });
    },
  });

  const deleteHabit = useMutation({
    mutationFn: habitsApi.delete,
    onMutate: async (id: string) => {
      await qc.cancelQueries({ queryKey: HABITS_KEY });
      const prev = qc.getQueryData<Habit[]>(HABITS_KEY) ?? [];

      qc.setQueryData<Habit[]>(HABITS_KEY, (old = []) => old.filter((h) => h._id !== id));

      if (!onlineManager.isOnline()) {
        syncQueue.enqueue({ type: 'DELETE_HABIT', payload: { id } });
        return { prev, offline: true };
      }

      return { prev, offline: false };
    },
    onError: (_err, _vars, context) => {
      if (context?.prev) qc.setQueryData(HABITS_KEY, context.prev);
    },
    onSettled: (_data, _err, _vars, context) => {
      if (!context?.offline) qc.invalidateQueries({ queryKey: HABITS_KEY });
    },
  });

  const completeHabit = useMutation({
    mutationFn: habitsApi.complete,
    onMutate: async (id: string) => {
      await qc.cancelQueries({ queryKey: HABITS_KEY });
      const prev = qc.getQueryData<Habit[]>(HABITS_KEY) ?? [];
      const today = new Date().toISOString().slice(0, 10);

      qc.setQueryData<Habit[]>(HABITS_KEY, (old = []) =>
        old.map((h) => {
          if (h._id !== id) return h;
          const alreadyDone = h.completedDates.includes(today);
          const completedDates = alreadyDone
            ? h.completedDates.filter((d) => d !== today)
            : [...h.completedDates, today];
          const currentStreak = alreadyDone
            ? Math.max(0, h.currentStreak - 1)
            : h.currentStreak + 1;
          return { ...h, completedDates, currentStreak };
        })
      );

      if (!onlineManager.isOnline()) {
        syncQueue.enqueue({ type: 'COMPLETE_HABIT', payload: { id, date: today } });
        return { prev, offline: true };
      }

      return { prev, offline: false };
    },
    onError: (_err, _vars, context) => {
      if (context?.prev) qc.setQueryData(HABITS_KEY, context.prev);
    },
    onSettled: (_data, _err, _vars, context) => {
      if (!context?.offline) qc.invalidateQueries({ queryKey: HABITS_KEY });
    },
  });

  return {
    habits,
    isLoading,
    isError,
    createHabit,
    updateHabit,
    deleteHabit,
    completeHabit,
  };
}
