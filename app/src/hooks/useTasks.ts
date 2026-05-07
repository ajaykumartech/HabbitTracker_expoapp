import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tasksApi, CreateTaskInput, UpdateTaskInput } from '../api/tasks';
import { cacheStorage } from '../store/mmkv';
import { syncQueue } from '../store/syncQueue';
import { Task } from '../types';
import { onlineManager } from '@tanstack/react-query';

const TASKS_KEY = ['tasks'];

function tempId() {
  return `temp-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function useTasks() {
  const qc = useQueryClient();

  const { data: tasks = [], isLoading, isError } = useQuery<Task[]>({
    queryKey: TASKS_KEY,
    queryFn: async () => {
      const data = await tasksApi.getAll();
      cacheStorage.setTasks(data);
      return data;
    },
    placeholderData: () => cacheStorage.getTasks<Task>(),
    staleTime: 1000 * 60 * 2,
  });

  const createTask = useMutation({
    mutationFn: tasksApi.create,
    onMutate: async (input: CreateTaskInput) => {
      await qc.cancelQueries({ queryKey: TASKS_KEY });
      const prev = qc.getQueryData<Task[]>(TASKS_KEY) ?? [];

      const optimistic: Task = {
        _id: tempId(),
        userId: '',
        title: input.title,
        description: input.description,
        dueDate: input.dueDate,
        isCompleted: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      qc.setQueryData<Task[]>(TASKS_KEY, [optimistic, ...prev]);

      if (!onlineManager.isOnline()) {
        syncQueue.enqueue({ type: 'CREATE_TASK', payload: input as Record<string, unknown> });
        return { prev, offline: true };
      }

      return { prev, offline: false };
    },
    onError: (_err, _vars, context) => {
      if (context?.prev) qc.setQueryData(TASKS_KEY, context.prev);
    },
    onSuccess: (newTask, _vars, context) => {
      if (!context?.offline) {
        qc.setQueryData<Task[]>(TASKS_KEY, (old = []) =>
          old.map((t) => (t._id.startsWith('temp-') ? newTask : t))
        );
      }
    },
    onSettled: (_data, _err, _vars, context) => {
      if (!context?.offline) {
        qc.invalidateQueries({ queryKey: TASKS_KEY });
      }
    },
  });

  const updateTask = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTaskInput }) =>
      tasksApi.update(id, data),
    onMutate: async ({ id, data }) => {
      await qc.cancelQueries({ queryKey: TASKS_KEY });
      const prev = qc.getQueryData<Task[]>(TASKS_KEY) ?? [];

      qc.setQueryData<Task[]>(TASKS_KEY, (old = []) =>
        old.map((t) => (t._id === id ? { ...t, ...data } : t))
      );

      if (!onlineManager.isOnline()) {
        syncQueue.enqueue({ type: 'UPDATE_TASK', payload: { id, ...data } as Record<string, unknown> });
        return { prev, offline: true };
      }

      return { prev, offline: false };
    },
    onError: (_err, _vars, context) => {
      if (context?.prev) qc.setQueryData(TASKS_KEY, context.prev);
    },
    onSettled: (_data, _err, _vars, context) => {
      if (!context?.offline) {
        qc.invalidateQueries({ queryKey: TASKS_KEY });
      }
    },
  });

  const deleteTask = useMutation({
    mutationFn: tasksApi.delete,
    onMutate: async (id: string) => {
      await qc.cancelQueries({ queryKey: TASKS_KEY });
      const prev = qc.getQueryData<Task[]>(TASKS_KEY) ?? [];

      qc.setQueryData<Task[]>(TASKS_KEY, (old = []) => old.filter((t) => t._id !== id));

      if (!onlineManager.isOnline()) {
        syncQueue.enqueue({ type: 'DELETE_TASK', payload: { id } });
        return { prev, offline: true };
      }

      return { prev, offline: false };
    },
    onError: (_err, _vars, context) => {
      if (context?.prev) qc.setQueryData(TASKS_KEY, context.prev);
    },
    onSettled: (_data, _err, _vars, context) => {
      if (!context?.offline) {
        qc.invalidateQueries({ queryKey: TASKS_KEY });
      }
    },
  });

  const toggleTask = useMutation({
    mutationFn: tasksApi.toggle,
    onMutate: async (id: string) => {
      await qc.cancelQueries({ queryKey: TASKS_KEY });
      const prev = qc.getQueryData<Task[]>(TASKS_KEY) ?? [];

      qc.setQueryData<Task[]>(TASKS_KEY, (old = []) =>
        old.map((t) =>
          t._id === id ? { ...t, isCompleted: !t.isCompleted } : t
        )
      );

      if (!onlineManager.isOnline()) {
        const task = prev.find((t) => t._id === id);
        syncQueue.enqueue({
          type: 'UPDATE_TASK',
          payload: { id, isCompleted: !task?.isCompleted },
        });
        return { prev, offline: true };
      }

      return { prev, offline: false };
    },
    onError: (_err, _vars, context) => {
      if (context?.prev) qc.setQueryData(TASKS_KEY, context.prev);
    },
    onSettled: (_data, _err, _vars, context) => {
      if (!context?.offline) {
        qc.invalidateQueries({ queryKey: TASKS_KEY });
      }
    },
  });

  return {
    tasks,
    isLoading,
    isError,
    createTask,
    updateTask,
    deleteTask,
    toggleTask,
  };
}
