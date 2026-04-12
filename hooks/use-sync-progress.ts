import { useSSE } from './use-sse';

interface SyncProgress {
  syncId: string;
  status: 'running' | 'completed' | 'failed';
  progress: number;
  currentServer?: string;
  totalServers: number;
  processedServers: number;
  currentDatabase?: string;
  totalDatabases: number;
  processedDatabases: number;
  errors?: string[];
}

export function useSyncProgress(syncId: string | null) {
  const url = syncId ? `/api/sync/progress?syncId=${syncId}` : null;
  return useSSE<SyncProgress>(url);
}
