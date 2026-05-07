import { useCallback, useRef } from 'react';
import { syncQueue } from '../store/syncQueue';
import { syncApi } from '../api/sync';
import { queryClient } from '../store/queryClient';

export function useSyncQueue() {
  const isSyncing = useRef(false);

  const flush = useCallback(async () => {
    if (isSyncing.current) return;
    const actions = syncQueue.getAll();
    if (actions.length === 0) return;

    isSyncing.current = true;
    try {
      const { results } = await syncApi.process(actions);
      const successIds = results.filter((r) => r.success).map((r) => r.id);
      syncQueue.removeByIds(successIds);

      if (successIds.length > 0) {
        await queryClient.invalidateQueries({ queryKey: ['tasks'] });
        await queryClient.invalidateQueries({ queryKey: ['habits'] });
      }
    } catch {
      // Network still unavailable — will retry on next online event
    } finally {
      isSyncing.current = false;
    }
  }, []);

  return { flush, pendingCount: syncQueue.size() };
}
