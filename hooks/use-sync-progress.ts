import { useSSE } from './use-sse';

export interface SyncProgress {
  syncId: string;
  status: 'running' | 'completed' | 'failed';
  totalServers: number;
  processedServers: number;
  currentServer?: string;
  createdDatabases: number;
  updatedDatabases: number;
  deactivatedDatabases: number;
  reactivatedDatabases: number;
  errors: string[];
  startedAt: string;
  completedAt?: string;
}

export function useSyncProgress(syncId: string | null) {
  const url = syncId ? `/api/database-sync/progress?syncId=${syncId}` : null;
  return useSSE<SyncProgress>(url);
}
