import { storage } from './mmkv';
import { SyncAction } from '../types';

const SYNC_QUEUE_KEY = 'sync_queue';

export const syncQueue = {
  getAll(): SyncAction[] {
    const raw = storage.getString(SYNC_QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  },

  enqueue(action: Omit<SyncAction, 'id' | 'timestamp'>): SyncAction {
    const fullAction: SyncAction = {
      ...action,
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      timestamp: Date.now(),
    };
    const queue = this.getAll();
    queue.push(fullAction);
    storage.set(SYNC_QUEUE_KEY, JSON.stringify(queue));
    return fullAction;
  },

  removeByIds(ids: string[]): void {
    const idSet = new Set(ids);
    const remaining = this.getAll().filter((a) => !idSet.has(a.id));
    storage.set(SYNC_QUEUE_KEY, JSON.stringify(remaining));
  },

  clear(): void {
    storage.delete(SYNC_QUEUE_KEY);
  },

  size(): number {
    return this.getAll().length;
  },
};
