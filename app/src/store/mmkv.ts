import { MMKV } from 'react-native-mmkv';

export const storage = new MMKV({ id: 'habit-tracker' });

const AUTH_TOKEN_KEY = 'auth_token';
const USER_KEY = 'user';
const SYNC_QUEUE_KEY = 'sync_queue';
const TASKS_CACHE_KEY = 'tasks_cache';
const HABITS_CACHE_KEY = 'habits_cache';

export const authStorage = {
  getToken: () => storage.getString(AUTH_TOKEN_KEY) ?? null,
  setToken: (token: string) => storage.set(AUTH_TOKEN_KEY, token),
  removeToken: () => storage.delete(AUTH_TOKEN_KEY),

  getUser: () => {
    const raw = storage.getString(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  },
  setUser: (user: object) => storage.set(USER_KEY, JSON.stringify(user)),
  removeUser: () => storage.delete(USER_KEY),

  clear: () => {
    storage.delete(AUTH_TOKEN_KEY);
    storage.delete(USER_KEY);
  },
};

export const cacheStorage = {
  getTasks: <T>(): T[] => {
    const raw = storage.getString(TASKS_CACHE_KEY);
    return raw ? JSON.parse(raw) : [];
  },
  setTasks: (tasks: unknown[]) => storage.set(TASKS_CACHE_KEY, JSON.stringify(tasks)),

  getHabits: <T>(): T[] => {
    const raw = storage.getString(HABITS_CACHE_KEY);
    return raw ? JSON.parse(raw) : [];
  },
  setHabits: (habits: unknown[]) => storage.set(HABITS_CACHE_KEY, JSON.stringify(habits)),
};
