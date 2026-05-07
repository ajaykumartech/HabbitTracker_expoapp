import { api } from './client';
import { SyncAction, SyncResult } from '../types';

export const syncApi = {
  process: (actions: SyncAction[]) =>
    api.post<{ results: SyncResult[] }>('/sync', { actions }),
};
