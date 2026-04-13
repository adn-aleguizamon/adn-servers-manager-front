import { useSSE } from './use-sse';

export interface SyncProgress {
  syncId: string;
  status: 'running' | 'completed' | 'failed';
  totalServers: number;
  processedServers: number;
  totalDatabases: number;
  createdDatabases: number;
  updatedDatabases: number;
  deactivatedDatabases: number;
  reactivatedDatabases: number;
  errors: string[];
  currentServer?: string;
  startedAt: string | Date;
  completedAt?: string | Date;
}

const getApiUrl = () => {
  if (typeof window !== 'undefined') {
    return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
  }
  return 'http://localhost:4000';
};

export function useSyncProgress(syncId: string | null) {
  const url = syncId ? `${getApiUrl()}/api/database-sync/progress?syncId=${syncId}` : null;
  return useSSE<SyncProgress>(url);
}
